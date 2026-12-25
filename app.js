(function () {
  'use strict';
  var C = window.Contrast, $ = function (id) { return document.getElementById(id); };
  var q = new URLSearchParams(location.search); if (q.get('fg')) $('fg').value = '#' + q.get('fg').replace('#', ''); if (q.get('bg')) $('bg').value = '#' + q.get('bg').replace('#', '');
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function render() {
    var fg = C.parse($('fg').value), bg = C.parse($('bg').value);
    $('err').hidden = !!(fg && bg); if (!fg || !bg) { $('err').textContent = 'Use a colour like #1e9fe6, rgb(30,159,230), hsl(201,80%,51%) or a name.'; return; }
    if (bg.a < 1) bg = C.over(bg, { r: 255, g: 255, b: 255 });
    var fgSolid = fg.a < 1 ? C.over(fg, bg) : fg;
    $('fgPick').value = C.hex(fgSolid); $('bgPick').value = C.hex(bg);
    $('sample').style.color = C.hex(fgSolid); $('sample').style.background = C.hex(bg);
    var r = C.ratio(fg, bg), g = C.grade(r);
    $('ratio').textContent = (Math.floor(r * 100) / 100).toFixed(2) + ' : 1';
    var gb = $('grades'); gb.textContent = '';
    [['AA normal text', g.aaNormal], ['AA large text', g.aaLarge], ['AAA normal text', g.aaaNormal], ['AAA large text', g.aaaLarge], ['Icons & UI (3:1)', g.nonText]].forEach(function (x) { gb.appendChild(el('div', x[1] ? 'pass' : 'fail', (x[1] ? '✔ ' : '✘ ') + x[0])); });
    var sug = $('sug'); sug.textContent = '';
    if (!g.aaNormal) {
      var s = C.suggest(fgSolid, bg, 4.5), s7 = C.suggest(fgSolid, bg, 7);
      if (s) {
        sug.appendChild(document.createTextNode('Closest text colour that passes AA: '));
        var b = el('button', null, s.color + ' (' + s.ratio.toFixed(2) + ':1)'); b.type = 'button'; b.onclick = function () { $('fg').value = s.color; render(); }; sug.appendChild(b);
        if (s7) { sug.appendChild(document.createTextNode(' AAA: ')); var b7 = el('button', null, s7.color); b7.type = 'button'; b7.onclick = function () { $('fg').value = s7.color; render(); }; sug.appendChild(b7); }
      } else sug.textContent = 'No shade of this hue passes on this background; try a darker or lighter background.';
    }
    var sim = $('sim'); sim.textContent = '';
    [['Normal vision', null], ['Protanopia (red-blind)', 'protanopia'], ['Deuteranopia (green-blind)', 'deuteranopia'], ['Tritanopia (blue-blind)', 'tritanopia'], ['Achromatopsia (no colour)', 'achromatopsia']].forEach(function (x) {
      var f = x[1] ? C.simulate(fgSolid, x[1]) : fgSolid, b2 = x[1] ? C.simulate(bg, x[1]) : bg, d = el('div', null, x[0] + ' · ' + C.ratio(f, b2).toFixed(2) + ':1');
      d.style.color = C.hex(f); d.style.background = C.hex(b2); sim.appendChild(d);
    });
    try { history.replaceState(null, '', '?fg=' + C.hex(fgSolid).slice(1) + '&bg=' + C.hex(bg).slice(1)); } catch (e) {}
  }
  function matrix() {
    var cols = $('palette').value.split(/[\n,;]+/).map(function (s) { return s.trim(); }).filter(Boolean).map(function (s) { return { s: s, c: C.parse(s) }; }).filter(function (x) { return x.c; }).slice(0, 12);
    var t = $('matrix'); t.textContent = '';
    var hr = el('tr'); hr.appendChild(el('th', null, 'text ↓ / bg →')); cols.forEach(function (x) { var th = el('th', null, C.hex(x.c)); th.style.background = C.hex(x.c); th.style.color = C.lum(x.c) > 0.4 ? '#000' : '#fff'; hr.appendChild(th); }); t.appendChild(hr);
    cols.forEach(function (a) {
      var tr = el('tr'); tr.appendChild(el('th', null, C.hex(a.c)));
      cols.forEach(function (b) {
        var r = C.ratio(a.c, b.c), td = el('td', null, a === b ? '—' : r.toFixed(1) + (r >= 7 ? ' AAA' : r >= 4.5 ? ' AA' : r >= 3 ? ' AA+' : ''));
        td.style.color = C.hex(a.c); td.style.background = C.hex(b.c); td.title = 'Text ' + C.hex(a.c) + ' on ' + C.hex(b.c);
        td.onclick = function () { $('fg').value = C.hex(a.c); $('bg').value = C.hex(b.c); render(); window.scrollTo(0, 0); };
        tr.appendChild(td);
      });
      t.appendChild(tr);
    });
  }
  ['fg', 'bg'].forEach(function (k) { $(k).addEventListener('input', render); $(k + 'Pick').addEventListener('input', function () { $(k).value = $(k + 'Pick').value; render(); }); });
  $('swap').onclick = function () { var t = $('fg').value; $('fg').value = $('bg').value; $('bg').value = t; render(); };
  $('palette').addEventListener('input', matrix);
  render(); matrix();
})();
