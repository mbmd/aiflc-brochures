/*
  AIFLC page view: full width on screen by default, the page width one click away.

  The reader's choice is the attribute data-width="page" on the root element; the stylesheet does the rest, and
  print always uses the page width, so this script never touches print. The choice is kept in this browser's local
  storage under "aiflc-view"; where storage is blocked, the page shows the default and the choice lasts for this page.

  The switch is placed in the element the script tag names in data-host (a CSS selector), or, where the page has no
  such element, in a small box fixed at the top right. Loaded in the head, not deferred, so a saved choice applies
  before the page is drawn.

  The same file serves the AIFLC Catalogue and the brochures, one copy in each folder, byte for byte.
*/
(function () {
  'use strict';
  var KEY = 'aiflc-view';
  var root = document.documentElement;
  var tag = document.currentScript;
  var host = (tag && tag.getAttribute('data-host')) || '';

  function read() { try { return window.localStorage.getItem(KEY); } catch (e) { return null; } }
  function write(v) { try { window.localStorage.setItem(KEY, v); } catch (e) { /* blocked: this page only */ } }
  function apply(v) {
    if (v === 'page') { root.setAttribute('data-width', 'page'); } else { root.removeAttribute('data-width'); }
  }

  apply(read());

  function build() {
    if (document.querySelector('.view-switch')) { return; }
    var box = document.createElement('div');
    box.className = 'view-switch';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'Width of the page');
    var options = [['full', 'Full width'], ['page', 'Page width']];
    var buttons = [];
    function sync() {
      var page = root.getAttribute('data-width') === 'page';
      buttons[0].setAttribute('aria-pressed', page ? 'false' : 'true');
      buttons[1].setAttribute('aria-pressed', page ? 'true' : 'false');
    }
    function choose() {
      var v = this.getAttribute('data-view');
      apply(v);
      write(v);
      sync();
    }
    for (var i = 0; i < options.length; i++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = options[i][1];
      b.setAttribute('data-view', options[i][0]);
      b.addEventListener('click', choose);
      buttons.push(b);
      box.appendChild(b);
    }
    sync();
    var target = host ? document.querySelector(host) : null;
    if (target) {
      target.appendChild(box);
    } else {
      box.className += ' floating';
      document.body.appendChild(box);
    }
  }

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', build); } else { build(); }
})();
