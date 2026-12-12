/*
  Screen navigation of the English brochures (2026-12-10). It is loaded after view.js (the shared width switch, left unchanged)
  and does two small things:
  1. in a window too narrow for the whole row of brochures, it scrolls the row so the open brochure is in view;
  2. the arrow keys go to the neighbouring brochure, in reading order: right = next, left = previous.
  It only reads the page; nothing is stored, and print is untouched. The Persian copy has its own file, fa/assets/view-fa.js,
  which does the same with the keys mirrored.
*/
(function () {
  'use strict';

  function showOpenBrochure() {
    var row = document.querySelector('.nav .nav-views');
    var cur = row && row.querySelector('a[aria-current="page"]');
    if (!cur || row.scrollWidth <= row.clientWidth + 1) { return; }
    // scroll the row only: a page-level scroll would move the sheet under the bar
    var rowBox = row.getBoundingClientRect();
    var curBox = cur.getBoundingClientRect();
    row.scrollLeft += (curBox.left + curBox.width / 2) - (rowBox.left + rowBox.width / 2);
  }

  function onKey(e) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) { return; }
    var t = e.target;
    if (t && (/^(input|textarea|select)$/i.test(t.tagName) || t.isContentEditable)) { return; }
    var rel = e.key === 'ArrowRight' ? 'next' : (e.key === 'ArrowLeft' ? 'prev' : '');
    if (!rel) { return; }
    // where the page itself scrolls sideways (the A4 width in a narrow window), the arrows keep that job
    if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) { return; }
    var link = document.querySelector('.nav-step a[rel="' + rel + '"]');
    if (link) { window.location.href = link.href; }
  }

  function start() {
    showOpenBrochure();
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(showOpenBrochure); }
    window.addEventListener('resize', showOpenBrochure);
    document.addEventListener('keydown', onKey);
  }

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', start); } else { start(); }
})();
