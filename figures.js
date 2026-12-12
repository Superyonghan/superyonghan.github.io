(() => {
  const viewer = document.getElementById('viewer')
  if (!viewer.showModal) return
  const links = Array.from(document.querySelectorAll('.abstract'))
  const image = viewer.querySelector('img')
  let current = 0
  function display(i) {
    current = (i + links.length) % links.length
    const anchor = links[current]
    image.src = anchor.href
    image.alt = anchor.querySelector('img').alt
    viewer.querySelector('a').href = anchor.href
    viewer.querySelector('#caption').textContent = image.alt
  }
  links.forEach((anchor, i) => anchor.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    display(i)
    viewer.showModal()
  }))
  viewer.querySelectorAll('[data-step]').forEach(b => {
    b.addEventListener('click', () => display(current + Number(b.dataset.step)))
  })
  viewer.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') display(current - 1)
    if (e.key === 'ArrowRight') display(current + 1)
  })
  viewer.addEventListener('click', e => {
    if (e.target === viewer) viewer.close()
  })
})()
