/*
  AIFLC brochures: a text-size control for the screen (2026-12-12).
  Three buttons in the dark bar, beside the width switch: smaller, the current size, larger. The sizes are 100, 125, 150, 175 and
  200 per cent; a brochure opens at 125 per cent, and the middle button goes back to 100. The choice is kept in this browser's
  local storage under "aiflc-zoom"; where storage is blocked, the page shows the default and the choice lasts for this page.

  The reader's choice is the attribute data-zoom on the root element; the stylesheet (assets/brochure.css, "Text size on screen")
  does the rest, for screen only, so print and the PDFs are never touched. Loaded in the head, not deferred, so a saved choice
  applies before the page is drawn. It is loaded after view.js, whose switch it sits beside; view.js is left unchanged, and
  where the page has no width switch the control goes at the end of the bar.

  A limit, measured in headless Chrome on 2026-12-12: at "Full width" a zoomed sheet is laid out in the window's width divided by
  the zoom, and the dense pages cut text off below about 680 px of layout. So at "Full width"
  the larger button stops at the largest size that keeps the layout at least 680 px wide (a 1366 px window: all five sizes; a
  1100 px window: up to 150 per cent). The cap is only applied, never saved: the reader's own choice stays as it was, and returns
  when the window is wider. "Page width" shows each sheet as the A4 page it prints as and scales it whole, so it has no cap.

  The same file serves the English brochures and the Persian copy. It carries English text only: the Persian copy's spoken labels
  are in its own file, brochures/fa/assets/zoom-fa.js, which sets window.AIFLC_ZOOM_TEXT before this file loads (the visible text
  stays "A−", the per cent and "A+", which read the same in both, Latin digits being the clear form for a figure such as 100),
  so that no Persian text travels in the English set. On a phone (a window under 561 px) the control is hidden and no zoom applies: the phone's own pinch does it.
*/
(function () {
  'use strict';
  var KEY = 'aiflc-zoom';
  var STEPS = [100, 125, 150, 175, 200];
  var DEFAULT = 125;
  var MIN_LAYOUT = 680; // CSS px: the narrowest layout the dense pages hold at "Full width"
  var root = document.documentElement;
  // the spoken labels: English here; a copy in another language defines window.AIFLC_ZOOM_TEXT in its own file, loaded just before this one
  var TEXT = window.AIFLC_ZOOM_TEXT || { group: 'Text size', smaller: 'Smaller text', larger: 'Larger text', reset: 'Back to 100%',
        capped: ' (this window is too narrow for more at Full width; Page width goes further)', sep: ', ' };

  function read() {
    var v;
    try { v = parseInt(window.localStorage.getItem(KEY), 10); } catch (e) { v = NaN; }
    return STEPS.indexOf(v) >= 0 ? v : DEFAULT;
  }
  function write(v) { try { window.localStorage.setItem(KEY, String(v)); } catch (e) { /* blocked: this page only */ } }

  var chosen = read();

  // the largest size this window can show now: no cap at "Page width"; at "Full width" the layout stays at least MIN_LAYOUT px wide
  function cap() {
    if (root.getAttribute('data-width') === 'page') { return STEPS[STEPS.length - 1]; }
    var best = STEPS[0];
    for (var i = 0; i < STEPS.length; i++) {
      if (window.innerWidth / (STEPS[i] / 100) >= MIN_LAYOUT) { best = STEPS[i]; }
    }
    return best;
  }
  function applied() { return Math.min(chosen, cap()); }

  root.setAttribute('data-zoom', String(applied()));

  function build() {
    if (document.querySelector('.zoom-switch')) { return; }
    var box = document.createElement('div');
    box.className = 'zoom-switch';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', TEXT.group);

    function make(label, name, text) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = text;
      b.setAttribute('aria-label', label);
      b.title = label;
      b.setAttribute('data-zoom-act', name);
      box.appendChild(b);
      return b;
    }
    var smaller = make(TEXT.smaller, 'smaller', 'A−');
    var level = make(TEXT.reset, 'reset', '');
    var larger = make(TEXT.larger, 'larger', 'A+');
    // the figures keep their left-to-right order inside a right-to-left page
    box.setAttribute('dir', 'ltr');

    function show() {
      var a = applied();
      var c = cap();
      root.setAttribute('data-zoom', String(a));
      level.textContent = a + '%';
      // the spoken name starts with the visible text (WCAG 2.5.3, label in name): the size, then what a press does; at 100 a press changes nothing
      var spoken = a === STEPS[0] ? a + '%' : a + '%' + (TEXT.sep || ', ') + TEXT.reset;
      level.setAttribute('aria-label', spoken);
      level.title = spoken;
      smaller.disabled = a <= STEPS[0];
      larger.disabled = a >= STEPS[STEPS.length - 1] || a >= c;
      var why = (a >= c && a < STEPS[STEPS.length - 1]) ? TEXT.capped : '';
      larger.title = TEXT.larger + why;
      larger.setAttribute('aria-label', TEXT.larger + why);
    }
    function go(next) {
      chosen = next;
      write(chosen);
      show();
    }
    smaller.addEventListener('click', function () {
      var i = STEPS.indexOf(applied());
      if (i > 0) { go(STEPS[i - 1]); }
    });
    larger.addEventListener('click', function () {
      var i = STEPS.indexOf(applied());
      if (i < STEPS.length - 1 && STEPS[i + 1] <= cap()) { go(STEPS[i + 1]); }
    });
    level.addEventListener('click', function () { go(STEPS[0]); });
    show();

    // the cap follows the window and the width switch
    window.addEventListener('resize', show);
    if (window.MutationObserver) {
      new MutationObserver(show).observe(root, { attributes: true, attributeFilter: ['data-width'] });
    }

    var sw = document.querySelector('.view-switch');
    var bar = document.querySelector('.nav');
    if (sw && sw.parentNode) {
      sw.parentNode.insertBefore(box, sw.nextSibling);
    } else if (bar) {
      bar.appendChild(box);
    } else {
      box.className += ' floating';
      document.body.appendChild(box);
    }
  }

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', build); } else { build(); }
})();
