// GrowMinder pages: small enhancements only. Every page works without this file.
(function () {
  'use strict';

  // Spring timings in days from the last frost, from the app's "no cover" schedule
  // (src/data/plantingDatesFromExcel.json). [first day, last day] of each window.
  var CROPS = {
    Tomatoes: { indoors: [-49, -42], transplant: [21, 28] },
    Peppers: { indoors: [-49, -42], transplant: [21, 28] },
    Basil: { indoors: [-42, -28], transplant: [14, 28] },
    Lettuce: { indoors: [-56, -49], transplant: [-28, -21] },
    Broccoli: { indoors: [-56, -42], transplant: [-21, -14] },
    Kale: { indoors: [-70, -63], transplant: [-28, -14] },
    Onions: { indoors: [-70, -56], transplant: [-28, -21] },
    Peas: { sow: [-28, -21] },
    Carrots: { sow: [-28, -14] },
    Beans: { sow: [7, 21] },
    Cucumber: { sow: [7, 14] }
  };
  var LABELS = { indoors: 'Start indoors', transplant: 'Transplant', sow: 'Direct sow' };
  var MIN = -84, MAX = 42; // 12 weeks before to 6 weeks after the frost
  var DAY = 86400000;

  function fmt(d) { return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' }); }
  function pct(day) { return ((day - MIN) / (MAX - MIN)) * 100; }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  function renderPlanner(root) {
    var input = root.querySelector('#frost-date');
    var picks = root.querySelectorAll('.crop-picks input');
    var out = root.querySelector('.timeline');
    var axis = root.querySelector('.tl-scale');
    var frost = new Date(input.value + 'T00:00:00Z');
    out.textContent = '';
    axis.textContent = '';
    if (!input.value || isNaN(frost)) {
      out.appendChild(el('p', 'muted', 'Enter a last frost date to see the schedule.'));
      return;
    }

    [-70, -42, -14, 0, 28].forEach(function (d) {
      var s = el('span', null, d === 0 ? 'Last frost' : fmt(new Date(frost.getTime() + d * DAY)));
      s.style.left = pct(d) + '%';
      axis.appendChild(s);
    });

    Array.prototype.forEach.call(picks, function (box) {
      if (!box.checked) return;
      var crop = CROPS[box.value];
      var row = el('div', 'tl-row');
      row.appendChild(el('div', 'tl-name', box.value));
      var track = el('div', 'tl-track');
      var frostLine = el('div', 'tl-frost');
      frostLine.style.left = pct(0) + '%';
      track.appendChild(frostLine);
      var words = [];
      Object.keys(LABELS).forEach(function (kind) {
        var w = crop[kind];
        if (!w) return;
        var bar = el('div', 'tl-bar ' + kind);
        bar.style.left = pct(w[0]) + '%';
        bar.style.width = Math.max(pct(w[1]) - pct(w[0]), 1) + '%';
        var a = fmt(new Date(frost.getTime() + w[0] * DAY));
        var b = fmt(new Date(frost.getTime() + w[1] * DAY));
        bar.title = LABELS[kind] + ': ' + a + ' – ' + b;
        track.appendChild(bar);
        words.push(LABELS[kind] + ' ' + a + ' – ' + b);
      });
      track.setAttribute('aria-hidden', 'true'); // the dates line below says the same in words
      row.appendChild(track);
      row.appendChild(el('p', 'tl-dates', words.join(' · ')));
      out.appendChild(row);
    });
    if (!out.children.length) out.appendChild(el('p', 'muted', 'Pick a crop to see its dates.'));
  }

  function setUpPlanner() {
    var root = document.querySelector('.planner');
    if (!root) return;
    root.hidden = false;
    var fallback = document.querySelector('.planner-fallback');
    if (fallback) fallback.hidden = true;
    var redraw = function () { renderPlanner(root); };
    root.addEventListener('input', redraw);
    redraw();
  }

  function setUpFaqSearch() {
    var search = document.querySelector('.search');
    if (!search) return;
    search.hidden = false;
    var items = document.querySelectorAll('details.faq');
    var none = document.querySelector('.no-results');
    search.addEventListener('input', function () {
      var q = search.value.trim().toLowerCase();
      var shown = 0;
      Array.prototype.forEach.call(items, function (d) {
        var hit = !q || d.textContent.toLowerCase().indexOf(q) !== -1;
        d.hidden = !hit;
        if (hit) shown++;
        if (q && hit && !d.open) { d.open = true; d.dataset.autoOpened = '1'; }
        if (!q && d.dataset.autoOpened) { d.open = false; delete d.dataset.autoOpened; }
      });
      none.style.display = shown ? 'none' : 'block';
    });
  }

  function setUpPlatform() {
    var ios = document.getElementById('p-ios');
    var android = document.getElementById('p-android');
    if (!ios || !android) return;
    var saved = null;
    try { saved = localStorage.getItem('gm-platform'); } catch (e) { /* storage blocked */ }
    var ua = navigator.userAgent;
    if (saved === 'android' || (!saved && /Android/i.test(ua))) android.checked = true;
    else if (saved === 'ios' || /iPhone|iPad|iPod/i.test(ua)) ios.checked = true;
    [ios, android].forEach(function (r) {
      r.addEventListener('change', function () {
        try { localStorage.setItem('gm-platform', r.value); } catch (e) { /* storage blocked */ }
      });
    });
  }

  function setUpCopy() {
    var btn = document.querySelector('[data-copy]');
    if (!btn || !navigator.clipboard) return;
    btn.hidden = false;
    var status = document.querySelector('.copy-status');
    btn.addEventListener('click', function () {
      navigator.clipboard.writeText(btn.getAttribute('data-copy')).then(function () {
        status.textContent = 'Email address copied.';
        setTimeout(function () { status.textContent = ''; }, 2500);
      }, function () {
        status.textContent = "Couldn't copy. The address is growminder.support@gmail.com.";
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    setUpPlanner();
    setUpFaqSearch();
    setUpPlatform();
    setUpCopy();
  });
})();
