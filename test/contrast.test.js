const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../contrast.js');
const r2 = (a, b) => Math.round(C.ratio(C.parse(a), C.parse(b)) * 100) / 100;

test('parse formats', () => {
  assert.deepEqual(C.parse('#abc'), { r: 170, g: 187, b: 204, a: 1 });
  assert.equal(C.parse('#00000080').a.toFixed(2), '0.50');
  assert.deepEqual(C.parse('rgb(30 159 230)'), { r: 30, g: 159, b: 230, a: 1 });
  assert.equal(C.hex(C.parse('hsl(120, 100%, 25%)')), '#008000');
  assert.equal(C.hex(C.parse('navy')), '#000080');
  assert.equal(C.parse('nope'), null);
});

test('known WCAG ratios', () => {
  assert.equal(r2('#000', '#fff'), 21);
  assert.equal(r2('#777', '#fff'), 4.48);
  assert.equal(r2('#767676', '#fff'), 4.54);
  assert.deepEqual(C.grade(4.54), { aaNormal: true, aaLarge: true, aaaNormal: false, aaaLarge: true, nonText: true });
  // translucent black over white = mid grey
  assert.equal(C.hex(C.over(C.parse('#00000080'), C.parse('#fff'))), '#7f7f7f');
});

test('suggest passes target and stays close', () => {
  for (const [fg, bg] of [['#1e9fe6', '#ffffff'], ['#74d3f4', '#ffffff'], ['#999999', '#0b1f33'], ['#0b1f33', '#123456']]) {
    const s = C.suggest(C.parse(fg), C.parse(bg), 4.5);
    assert.ok(s, fg + ' on ' + bg); assert.ok(C.ratio(C.parse(s.color), C.parse(bg)) >= 4.5, s.color);
  }
});

test('cvd simulation', () => {
  assert.equal(C.hex(C.simulate(C.parse('#fff'), 'protanopia')), '#ffffff');
  const g = C.simulate(C.parse('#ff0000'), 'achromatopsia'); assert.ok(g.r === g.g && g.g === g.b);
  const p = C.simulate(C.parse('#ff0000'), 'deuteranopia'); assert.notEqual(C.hex(p), '#ff0000');
});
