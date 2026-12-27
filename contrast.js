/* WCAG 2.x contrast maths. Browser: window.Contrast. Node: require('./contrast.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Contrast = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var NAMED = { white: '#ffffff', black: '#000000', red: '#ff0000', green: '#008000', blue: '#0000ff', yellow: '#ffff00', orange: '#ffa500', gray: '#808080', grey: '#808080', navy: '#000080', teal: '#008080', purple: '#800080', silver: '#c0c0c0', maroon: '#800000' };
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  /** -> {r,g,b,a} 0-255 / 0-1, or null */
  function parse(input) {
    var s = String(input || '').trim().toLowerCase(), m;
    if (NAMED[s]) s = NAMED[s];
    if ((m = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(s))) {
      var h = m[1]; if (h.length <= 4) h = h.split('').map(function (c) { return c + c; }).join('');
      return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1 };
    }
    if ((m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?\s*\)$/.exec(s))) {
      var a = m[4] == null ? 1 : /%$/.test(m[4]) ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
      return { r: clamp(Math.round(+m[1]), 0, 255), g: clamp(Math.round(+m[2]), 0, 255), b: clamp(Math.round(+m[3]), 0, 255), a: clamp(a, 0, 1) };
    }
    if ((m = /^hsla?\(\s*([\d.]+)(?:deg)?[,\s]+([\d.]+)%[,\s]+([\d.]+)%(?:[,\s/]+([\d.]+%?))?\s*\)$/.exec(s))) {
      var rgb = hslToRgb(+m[1], +m[2], +m[3]); rgb.a = m[4] == null ? 1 : /%$/.test(m[4]) ? parseFloat(m[4]) / 100 : parseFloat(m[4]); return rgb;
    }
    return null;
  }
  function hex(c) { return '#' + [c.r, c.g, c.b].map(function (v) { return Math.round(v).toString(16).padStart(2, '0'); }).join(''); }
  function hslToRgb(h, s, l) {
    h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
    var k = function (n) { return (n + h / 30) % 12; }, a = s * Math.min(l, 1 - l), f = function (n) { return l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); };
    return { r: Math.round(f(0) * 255), g: Math.round(f(8) * 255), b: Math.round(f(4) * 255), a: 1 };
  }
  function rgbToHsl(c) {
    var r = c.r / 255, g = c.g / 255, b = c.b / 255, max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, h = 0, s = 0, d = max - min;
    if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
    return { h: h, s: s * 100, l: l * 100 };
  }
  /** composite a translucent colour over an opaque background */
  function over(fg, bg) { var a = fg.a == null ? 1 : fg.a; return { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a), a: 1 }; }
  function lum(c) { var f = function (v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); }
  function ratio(fg, bg) { var b = bg.a < 1 ? over(bg, { r: 255, g: 255, b: 255 }) : bg, f = fg.a < 1 ? over(fg, b) : fg, l1 = lum(f), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }
  function grade(r) { return { aaNormal: r >= 4.5, aaLarge: r >= 3, aaaNormal: r >= 7, aaaLarge: r >= 4.5, nonText: r >= 3 }; }
  /** nearest colour (by lightness, same hue/saturation) reaching `target` against bg */
  function suggest(fg, bg, target) {
    var hsl = rgbToHsl(fg), best = null;
    [-1, 1].forEach(function (dir) {
      var lo = hsl.l, hi = dir > 0 ? 100 : 0, cand = hslToRgb(hsl.h, hsl.s, hi);
      if (ratio(cand, bg) < target) return;
      for (var i = 0; i < 30; i++) { var mid = (lo + hi) / 2, c = hslToRgb(hsl.h, hsl.s, mid); if (ratio(c, bg) >= target) hi = mid; else lo = mid; }
      var res = hslToRgb(hsl.h, hsl.s, hi);
      // rounding can drop us just under: nudge
      var step = 0; while (ratio(res, bg) < target && step++ < 20) { hi += dir * 0.5; res = hslToRgb(hsl.h, hsl.s, clamp(hi, 0, 100)); }
      var dist = Math.abs(hi - hsl.l);
      if (!best || dist < best.dist) best = { color: hex(res), dist: dist, ratio: ratio(res, bg) };
    });
    return best;
  }
  // colour-vision deficiency simulation (Machado et al. 2009, severity 1.0), applied in linear RGB
  var CVD = {
    protanopia: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
    deuteranopia: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
    tritanopia: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]]
  };
  function simulate(c, type) {
    var lin = function (v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    var gam = function (v) { v = clamp(v, 0, 1); return Math.round((v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055) * 255); };
    var r = lin(c.r), g = lin(c.g), b = lin(c.b);
    if (type === 'achromatopsia') { var y = 0.2126 * r + 0.7152 * g + 0.0722 * b; return { r: gam(y), g: gam(y), b: gam(y), a: 1 }; }
    var M = CVD[type]; if (!M) return c;
    return { r: gam(M[0][0] * r + M[0][1] * g + M[0][2] * b), g: gam(M[1][0] * r + M[1][1] * g + M[1][2] * b), b: gam(M[2][0] * r + M[2][1] * g + M[2][2] * b), a: 1 };
  }

  /** APCA (the contrast method drafted for WCAG 3), version 0.0.98G-4g. Returns Lc: about 75+ for body text, 60+ for large text, 45+ for big headings. */
  function apca(text, back) {
    var t = text.a < 1 ? over(text, back) : text;
    function y(c) { var f = function (v) { return Math.pow(v / 255, 2.4); }; return 0.2126729 * f(c.r) + 0.7151522 * f(c.g) + 0.0721750 * f(c.b); }
    function clampY(v) { return v > 0.022 ? v : v + Math.pow(0.022 - v, 1.414); }
    var yt = clampY(y(t)), yb = clampY(y(back)), sapc, out;
    if (Math.abs(yb - yt) < 0.0005) return 0;
    if (yb > yt) { sapc = (Math.pow(yb, 0.56) - Math.pow(yt, 0.57)) * 1.14; out = sapc < 0.1 ? 0 : sapc - 0.027; }
    else { sapc = (Math.pow(yb, 0.65) - Math.pow(yt, 0.62)) * 1.14; out = sapc > -0.1 ? 0 : sapc + 0.027; }
    return Math.round(out * 1000) / 10;
  }
  function apcaLevel(lc) { var a = Math.abs(lc); return a >= 90 ? 'Best for body text' : a >= 75 ? 'Good for body text' : a >= 60 ? 'Large or bold text only' : a >= 45 ? 'Headings and large text only' : a >= 30 ? 'Placeholder text and icons only' : 'Too low for text'; }
  /** Tints and shades 50–900 of a colour, each with its ratio on white and on black. */
  function scale(c) {
    var hsl = rgbToHsl(c), steps = { 50: 96, 100: 90, 200: 80, 300: 70, 400: 60, 500: 50, 600: 42, 700: 34, 800: 26, 900: 18 }, W = { r: 255, g: 255, b: 255, a: 1 }, B = { r: 0, g: 0, b: 0, a: 1 };
    return Object.keys(steps).map(function (k) { var col = hslToRgb(hsl.h, hsl.s, steps[k]); return { step: Number(k), color: hex(col), onWhite: Math.round(ratio(col, W) * 100) / 100, onBlack: Math.round(ratio(col, B) * 100) / 100 }; });
  }
  /** Every text/background pair in a palette that reaches the target ratio, best first. */
  function passingPairs(list, target) {
    var out = [];
    list.forEach(function (a) { list.forEach(function (b) { if (a === b) return; var r = ratio(a, b); if (r >= target) out.push({ text: hex(a), background: hex(b), ratio: Math.round(r * 100) / 100 }); }); });
    return out.sort(function (x, y) { return y.ratio - x.ratio; });
  }
  /** WCAG "large text": at least 24px, or 18.66px (14pt) when bold. */
  function isLarge(px, bold) { return px >= 24 || (bold && px >= 18.66); }

  return { apca: apca, apcaLevel: apcaLevel, scale: scale, passingPairs: passingPairs, isLarge: isLarge, parse: parse, hex: hex, hslToRgb: hslToRgb, rgbToHsl: rgbToHsl, over: over, lum: lum, ratio: ratio, grade: grade, suggest: suggest, simulate: simulate };
});
