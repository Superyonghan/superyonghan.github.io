---
layout: null
---
window.readingCatalog = {
  review: {{ site.data.albums | jsonify }},
  book: {{ site.data.book | jsonify }},
  paper: {{ site.data.paper | jsonify }}
}
