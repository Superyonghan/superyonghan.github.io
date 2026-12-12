# Yonghan Xin · 辛永涵

[Academic homepage](https://superyonghan.github.io/) · [中文主页](https://superyonghan.github.io/zh.html)

GitHub Pages builds this site from `main` with Jekyll. The two academic homepages are plain HTML. The notes, reading lists, album pages and editor catalogue use Liquid and Jekyll data files.

- Edit `index.html` and `zh.html` for the biography, papers and code. Each paper links to its DOI. Keep the inline BibTeX and `publications.bib` in sync.
- `mixing.html` and `mixing-zh.html` show the original plots for cases 4.1–4.4 in [Diffusion-control-code](https://github.com/Superyonghan/Diffusion-control-code/tree/24521d1d473e4f4b64f3ef83124b0e743e57e070/2Dropletcoalsence). The two droplet illustrations come from the [water–ethanol validation case](https://github.com/Superyonghan/Diffusion-control-code/tree/main/1Validation/1MS-Hack/HackA).
- The airfoil figure shows the [SU2 mesh](https://github.com/Superyonghan/SU2-NACA0012-Four-Cases/blob/b5073fba9bc6bcb0ad80f2f93ba48f53730f5248/mesh_NACA0012_common.su2). The portrait is from my [research group profile](https://www.rgcombustion.org/member).

The layout takes inspiration from the academic homepages of [Jon Barron](https://jonbarron.info/) and [Jun-Yan Zhu](https://www.cs.cmu.edu/~junyanz/).

The [CV](Yonghan-Xin-CV.pdf) is the public version. The journal list and BibTeX file contain published work. Manuscripts under review have a separate section in each language.

## 笔记和乐评

[写笔记](https://superyonghan.github.io/notes/write.html?lang=zh-CN) · [笔记与书单](https://superyonghan.github.io/notes/zh.html) · [专辑](https://superyonghan.github.io/albums/zh.html)

- 编辑器把草稿存在当前浏览器的 localStorage 中。共享电脑的同一浏览器用户可以读到这些内容。换设备或清除网站数据前，点击「备份全部」，在新设备上用「导入」恢复。JSON 备份包含所有本机草稿，请保存在私人位置。
- 下载单篇时使用「导出 Markdown」。编辑器使用本地托管的 [markdown-it](https://github.com/markdown-it/markdown-it) 预览，发布后由 Kramdown 排版。建议使用常见的 Markdown 语法。
- 写读书笔记时可以选择已有的书或文章。写乐评时先选择专辑，文章发布后会自动列在对应封面下。
- 公开一篇时点击「通过 GitHub 发布」，检查全文和文件名，点击「复制 Markdown」和「新建文件」，用有写入权限的账号粘贴内容并点击 Commit changes。也可将单篇导出的 Markdown 文件上传到 [`_notes/`](https://github.com/Superyonghan/superyonghan.github.io/tree/main/_notes)。修改已发布文章时用「更新原文件」。
- 仓库和提交历史都是公开的。删除本地草稿只影响当前浏览器。

## 公开目录

- `_data/book.json` 和 `_data/paper.json` 保存书目与文章出处。请保留已有条目的 `id`，让文章的 `subject` 能匹配对应条目。
- `_data/albums.json` 记录专辑名、艺人、年份和 Apple Music 来源链接。专辑封面缩略图来自各自链接的 Apple Music 专辑页，版权归原权利人所有。图片路径为 `images/albums/<id>.jpg`。
- `_notes/` 只放准备公开的 Markdown。类别为 `idea`、`progress`、`book`、`paper` 或 `review`。已提交的文章由 GitHub Pages 自动生成页面。
