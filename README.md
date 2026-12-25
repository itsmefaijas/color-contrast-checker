# Colour Contrast Checker

Check whether text stays readable on its background, using the WCAG 2 contrast formula. Get the closest colour that passes, test a whole brand palette at once, and preview how people with colour blindness see it.

**Live demo:** https://itsmefaijas.github.io/color-contrast-checker/

## Features

- Accepts `#rgb`, `#rrggbb`, `#rrggbbaa`, `rgb()`, `hsl()` and common names; translucent colours are blended first
- Ratio with AA / AAA for normal and large text, plus the 3:1 rule for icons and UI parts
- One-click suggestion: the nearest lightness of the same hue that reaches AA or AAA
- Live sample with English, Arabic and Malayalam text
- Colour-blindness preview (protanopia, deuteranopia, tritanopia, achromatopsia) with the ratio each would see
- Palette matrix: every text/background pair of up to 12 colours, click a cell to inspect it
- Shareable link `?fg=1e9fe6&bg=ffffff`

## Use it in code

```js
const C = require('./contrast.js');
C.ratio(C.parse('#767676'), C.parse('#fff'));   // 4.54
C.suggest(C.parse('#1e9fe6'), C.parse('#fff'), 4.5).color;
```

## Run locally

Open `index.html`. Tests: `node --test`.

## License

MIT © Faijas Thacharakkal
