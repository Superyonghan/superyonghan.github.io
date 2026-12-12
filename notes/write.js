'use strict'
;(() => {
  const $ = id => document.getElementById(id)
  const english = new URLSearchParams(location.search).get('lang') === 'en'
  const t = (cn, en) => english ? en : cn
  const labels = {
    idea: t('研究想法','Idea'), progress: t('工作进度','Progress'),
    book: t('管用的书','Useful book'), paper: t('经典文章','Classic paper'),
    review: t('乐评','Album review')
  }
  const hints = {
    review: t('写下听这张专辑的感受。','Write about the record.'),
    idea: t('想解决什么问题？\n\n为什么值得试？\n\n最小的验证步骤是什么？','What is the question?\n\nWhy is it worth testing?\n\nWhat is the simplest test?'),
    progress: t('今天做了什么？\n\n结果与预期有什么差别？\n\n下一步要验证什么？','What changed?\n\nWhat did the results show?\n\nWhat comes next?'),
    book: t('什么问题可以翻这本书？\n\n值得重读的章节和页码','When would this book help?\n\nChapters and pages to revisit'),
    paper: t('这篇文章解决了什么问题？\n\n关键方法和假设\n\n哪些地方值得复现？','What problem does this paper solve?\n\nMethod and assumptions\n\nWhat is worth reproducing?')
  }
  const date = () => {
    const d = new Date()
    return new Date(+d - d.getTimezoneOffset() * 60000).toISOString().slice(0,10)
  }
  const uid = () => crypto.randomUUID().replaceAll('-','').slice(0,16)
  const fields = ['title','kind','day','byline','reference','body','subject']
  const catalog = window.readingCatalog || {}
  function subjects(kind) {
    const options = $('subject')
    const records = catalog[kind] || []
    $('association').hidden = !records.length
    $('associated-label').textContent = kind==='review' ? t('专辑','Album') : t('关联条目（选填）','Reading list entry (optional)')
    if(options.dataset.kind===kind)return
    options.dataset.kind=kind
    const prompt=kind==='review'?t('选择一张专辑','Choose an album'):t('新增条目','New entry')
    options.replaceChildren(new Option(prompt,''))
    for (const item of records) {
      const label = item.title || t(item.artist+' · '+item.zh, item.artist_en+' · '+item.en)
      options.append(new Option(label,item.id))
    }
  }
  const isReading = kind => ['book','paper'].includes(kind)
  const prefix = 'xin.draft.v1.'
  const selection = 'xin.open.v1'
  const drafts = new Map()
  let current, unsaved = false
  const msg = text => { $('error').textContent = text; $('error').hidden = !text }
  const status = text => { $('saved').textContent = text }
  if (english) {
    document.documentElement.lang = 'en'
    document.title = 'My drafts · Yonghan Xin'
    for (const el of document.querySelectorAll('[data-en]')) el.textContent = el.dataset.en
    $('back').href = 'index.html'
    $('lang').href = '?lang=zh-CN'
    $('search').placeholder = 'Search drafts'
    for (const [id,name] of Object.entries({body:'Body',title:'Title',byline:'Bibliographic details',reference:'Reference URL',search:'Search drafts',filter:'Filter by category',source:'Markdown for publication'})) {
      $(id).setAttribute('aria-label', name)
    }
  }
  for (const [k,v] of Object.entries(labels)) {
    for (const id of ['kind','filter']) $(id).append(new Option(v,k))
  }
  const markdown = window.markdownit({html:false, linkify:false})
  markdown.renderer.rules.image = (tokens,i) => markdown.utils.escapeHtml(tokens[i].content)
  function preview(on) {
    $('body').hidden = on
    $('rendered').hidden = !on
    $('edit').setAttribute('aria-pressed',String(!on))
    $('preview').setAttribute('aria-pressed',String(on))
    if (!on) return
    $('rendered').innerHTML = markdown.render($('body').value)
    for (const a of $('rendered').querySelectorAll('a')) {
      a.target='_blank'
      a.rel='noopener noreferrer'
      if (!/^https?:/i.test(a.getAttribute('href'))) a.removeAttribute('href')
    }
    if (!$('body').value.trim()) $('rendered').textContent = t('正文为空','No text yet')
  }
  function updateHints() {
    const k = $('kind').value
    subjects(k)
    $('citation').hidden = !isReading(k) || !!$('subject').value
    $('title').placeholder = $('subject').value ? t('文章标题','Post title') : ({review:t('乐评标题','Review title'),book:t('书名','Book title'),paper:t('文章标题','Paper title')})[k] || t('笔记标题','Note title')
    $('body').placeholder = hints[k] + '\n\n' + t('支持 Markdown','Markdown supported')
    $('byline').placeholder = k === 'book' ? t('作者、出版社、版本（选填）','Author, publisher, edition (optional)') : t('作者、期刊、年份（选填）','Authors, journal, year (optional)')
    $('reference').placeholder = k === 'paper' ? t('DOI 或 https:// 链接（选填）','DOI or https:// URL (optional)') : t('https:// 链接（选填）','https:// URL (optional)')
  }
  function renderList() {
    const q = $('search').value.trim().toLowerCase()
    const filter = $('filter').value
    const list = $('drafts')
    list.replaceChildren()
    for (const d of [...drafts.values()].sort((a,b)=>b.updated-a.updated)) {
      if ((filter && d.kind!==filter) || ![d.title,d.body,d.byline,d.reference].join(' ').toLowerCase().includes(q)) continue
      const li=document.createElement('li'), b=document.createElement('button')
      const name=document.createElement('span'), meta=document.createElement('small')
      name.textContent = d.title || t('未命名','Untitled')
      meta.textContent = labels[d.kind]+' · '+d.day
      if (d.id === current.id) b.setAttribute('aria-current','true')
      b.append(name,meta)
      b.onclick = () => { if (canLeave()) openNote(d) }
      li.append(b)
      list.append(li)
    }
    if (!list.children.length) {
      const empty=document.createElement('li')
      empty.className='quiet'
      empty.textContent=drafts.size?t('没有匹配的草稿','No matching drafts'):t('还没有草稿。输入后自动保存。','Your first note will save as you type.')
      list.append(empty)
    }
    $('remove').hidden = !drafts.has(current.id)
  }
  function openNote(d, initialKind) {
    current = d || {id:uid(),kind:initialKind||$('filter').value||'idea',subject:'',day:date(),title:'',body:'',byline:'',reference:'',updated:0}
    subjects(current.kind)
    for(const key of fields) $(key).value=current[key]
    try { sessionStorage.setItem(selection,current.id) } catch {}
    unsaved=false
    preview(false)
    updateHints()
    renderList()
    if (!unsaved) msg('')
    status(d ? t('已保存在本机','Saved locally') : t('本地草稿','Local draft'))
  }
  function read(k) {
    const v=JSON.parse(localStorage.getItem(k))
    if(!v || !Object.hasOwn(labels,v.kind) || prefix+v.id!==k || !/^[a-f0-9]{16}$/.test(v.id) || !fields.every(f=>typeof v[f]==='string')) return null
    return v
  }
  function save() {
    updateHints()
    const d = {...current,updated:Date.now()}
    for(const f of fields) d[f] = $(f).value
    if(!drafts.has(d.id) && !d.title && !d.body && !d.byline && !d.reference && !d.subject) {
      current=d
      return
    }
    try {
      const existing = read(prefix+d.id)
      if (existing && existing.updated!==current.updated) {
        drafts.set(existing.id,existing)
        d.id=uid()
        msg(t('另一标签页改过此稿，当前内容已另存为副本。','Another tab edited this note. Your edits are in a copy.'))
      }
      localStorage.setItem(prefix+d.id,JSON.stringify(d))
      unsaved=false
      current=d
      drafts.set(d.id,d)
      try { sessionStorage.setItem(selection,d.id) } catch {}
      renderList()
      status(t('已保存在本机','Saved locally'))
    } catch {
      current=d
      unsaved=true
      status(t('未保存','Not saved'))
      msg(t('无法保存到此浏览器。请立即导出本篇 Markdown。','Storage unavailable. Export this note as Markdown now.'))
    }
  }
  function canLeave() { return !unsaved || confirm(t('当前编辑未保存，离开会丢失内容。仍要继续吗？','Unsaved edits will be lost. Continue?')) }
  window.addEventListener('beforeunload',e=>{if(unsaved){e.preventDefault();e.returnValue=true}})
  window.addEventListener('storage',e=>{
    if (!e.key || !e.key.startsWith(prefix)) return
    const id=e.key.slice(prefix.length)
    const d=read(e.key)
    if (d) drafts.set(id,d)
    else drafts.delete(id)
    if (current.id===id) status(t('其他标签页已修改','Changed in another tab'))
    renderList()
  })
  const resetFilter=()=>{ $('filter').value=''; $('search').value='' }
  function download(content,name,type) {
    const url=URL.createObjectURL(new Blob([content],{type}))
    const a=document.createElement('a')
    a.href=url
    a.download=name
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(()=>URL.revokeObjectURL(url),30000)
  }
  function reference(d) {
    const ref=d.reference.trim()
    return /^10\.\d{4,9}\//.test(ref) ? 'https://doi.org/'+ref : ref
  }
  function noteFile(d) { return 'entry-'+d.id+'.md' }
  function serialize(d) {
    const meta={layout:'note',title:d.title.trim()||t('未命名','Untitled'),kind:d.kind,recorded:d.day||date(),lang:/[\u3400-\u9fff]/.test(d.body+d.title)?'zh-CN':'en'}
    if (d.subject) meta.subject=d.subject
    if (isReading(d.kind) && !d.subject) {
      if (d.byline) meta.byline=d.byline
      if (d.reference) meta.reference=reference(d)
    }
    return '---\n'+Object.entries(meta).map(([k,v])=>k+': '+JSON.stringify(v)).join('\n')+'\n---\n\n'+d.body+'\n'
  }
  $('new').onclick=()=>{ if(canLeave()){ $('search').value='';openNote(null,$('filter').value || current.kind);$('title').focus() } }
  $('search').oninput=renderList
  $('filter').onchange=renderList
  fields.forEach(key=>$(key).addEventListener('input', save))
  $('preview').onclick=()=>preview(true)
  $('edit').onclick=()=>{preview(false);$('body').focus()}
  $('remove').onclick=()=>{
    if(!confirm(t('删除这份本地草稿？已公开的文章不受影响。','Delete this local draft? Published posts will stay online.')))return
    try {localStorage.removeItem(prefix+current.id)} catch {return msg(t('删除失败','Could not delete'))}
    drafts.delete(current.id)
    openNote()
  }
  $('export').onclick=()=>download(serialize(current),noteFile(current),'text/markdown;charset=utf-8')
  $('backup').onclick=()=>{
    if(!drafts.size) return status(t('还没有可备份的草稿','No saved drafts yet'))
    download(JSON.stringify({format:'xin-notes-v1',notes:[...drafts.values()]},null,2),'notes-backup-'+date()+'.json','application/json')
  }
  function parseMD(text) {
    const block=text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
    const d={title:'',subject:'',kind:'idea',day:date(),reference:'',byline:'',body:text}
    if (block) {
      const attrs={}
      for (const line of block[1].split(/\r?\n/)){
        const m=line.match(/^(title|recorded|kind|reference|byline|subject): (".*")$/)
        if(m)attrs[m[1]]=JSON.parse(m[2])
      }
      if(attrs.kind && attrs.title){
        Object.assign(d,{kind:attrs.kind,subject:attrs.subject||'',title:attrs.title,day:attrs.recorded||date(),byline:attrs.byline||'',reference:attrs.reference||''})
        d.body=text.slice(block[0].length).replace(/^\r?\n/,'').replace(/\r?\n$/,'')
      }
    }
    return d
  }
  $('restore').onclick=()=>{if(canLeave())$('file').click()}
  $('file').onchange=async()=>{
    const file=$('file').files[0]
    if(!file)return
    $('file').value=''
    let count=0, latest
    try {
      if(file.size>15*1024*1024)throw Error()
      const text=await file.text()
      const data=/\.md$/i.test(file.name)?{format:'xin-notes-v1',notes:[parseMD(text)]}:JSON.parse(text)
      if(Array.isArray(data.notes)) {
        for(const d of data.notes) {
          if (d.subject===undefined) d.subject=''
          if (d.subject && !catalog[d.kind]?.some(item=>item.id===d.subject)) throw Error()
        }
      }
      if(data.format!=='xin-notes-v1'||!Array.isArray(data.notes)||!data.notes.every(d=>d&&fields.every(f=>typeof d[f]==='string')&&Object.hasOwn(labels,d.kind)))throw Error()
      for(const item of data.notes){
        const d=Object.fromEntries(fields.map(f=>[f,item[f]]))
        if([...drafts.values()].some(old=>fields.every(f=>old[f]===d[f])))continue
        d.id=/^[a-f0-9]{16}$/.test(item.id)&&!drafts.has(item.id)?item.id:uid()
        d.updated=Date.now()
        localStorage.setItem(prefix+d.id,JSON.stringify(d))
        drafts.set(d.id,d)
        count++
        latest=d
      }
      resetFilter()
      if(latest)openNote(latest)
      msg('')
      status(t('新增草稿 ','Imported drafts: ')+count)
    }catch{
      renderList()
      msg(t('导入未完成，请检查备份格式与可用空间。已导入 ','Check file format and storage. Imported so far: ')+count)
    }
  }
  $('publish').onclick=()=>{
    if(current.kind==='review' && !current.subject) {
      $('subject').focus()
      return status(t('请先选择专辑','Choose an album'))
    }
    if(!current.title.trim())return $('title').focus()
    if(!current.body.trim()&&(!isReading(current.kind)||current.subject))return $('body').focus()
    if(isReading(current.kind)&&!current.subject&&reference(current)&&!/^https:\/\/[^\s]+$/.test(reference(current))) {
      $('reference').focus()
      return status(t('请使用 https:// 或 DOI','Use https:// or a DOI'))
    }
    const file=noteFile(current)
    const repo='https://github.com/Superyonghan/superyonghan.github.io'
    $('source').value=serialize(current)
    $('filename').textContent='_notes/'+file
    $('create').href=repo+'/new/main/_notes?filename='+file
    $('update').href=repo+'/edit/main/_notes/'+file
    $('copy').textContent=t('复制 Markdown','Copy Markdown')
    $('confirm').showModal()
  }
  $('cancel').onclick=()=>$('confirm').close()
  $('copy').onclick=async()=>{
    try{
      await navigator.clipboard.writeText($('source').value)
      $('copy').textContent=t('已复制','Copied')
    }catch{
      $('source').focus()
      $('source').select()
      $('copy').textContent=t('请按 ⌘C 或 Ctrl+C','Press ⌘C or Ctrl+C')
    }
  }
  let selected, storageUnavailable = false
  try {
    for (let i=0;i<localStorage.length;i++) {
      const k=localStorage.key(i)
      if(k.startsWith(prefix)){ const d=read(k); if(d)drafts.set(d.id,d) }
    }
    selected=drafts.get(sessionStorage.getItem(selection))
  } catch {storageUnavailable=true}
  if (new URLSearchParams(location.search).get('kind')==='review') {
    if (english) {
      $('back').textContent='← Albums'
      $('back').href='../albums/'
    } else {
      $('back').textContent='← 专辑'
      $('back').href='../albums/zh.html'
    }
    openNote(selected?.kind==='review' ? selected : null,'review')
  } else openNote(selected)
  if (storageUnavailable) msg(t('浏览器存储不可用或草稿损坏，请先导出备份。','Storage unavailable or unreadable. Back up your drafts.'))
})()
