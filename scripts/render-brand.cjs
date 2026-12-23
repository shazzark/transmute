// Render the same vector artwork for React Native and Android launchers.
// Run with @resvg/resvg-js 2.6.2 on NODE_PATH.
const { Resvg } = require('@resvg/resvg-js');
const fs = require('node:fs');
const paths = {
  home: 'M3 10L12 3L21 10V21H15V14H9V21H3Z',
  convert: 'M21 9A9 9 0 0 0 5 6L3 9M3 4V9H8M3 15A9 9 0 0 0 19 18L21 15M21 20V15H16',
  queue: 'M2 5H16M2 10H13M2 15H9M14 12L22 17L14 22Z',
  results: 'M5 3H19Q21 3 21 5V19Q21 21 19 21H5Q3 21 3 19V5Q3 3 5 3M7 12L11 16L17 9',
  settings:
    'M10 2H14L15 5L17 6L20 5L22 9L20 11V13L22 15L20 19L17 18L15 19L14 22H10L9 19L7 18L4 19L2 15L4 13V11L2 9L4 5L7 6L9 5ZM16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
  bell: 'M4 18Q2 18 5 14L6 8A6 6 0 0 1 18 8L19 14Q22 18 20 18ZM10 21Q12 23 14 21',
  video: 'M4 5H14Q16 5 16 7V17Q16 19 14 19H4Q2 19 2 17V7Q2 5 4 5M16 10L22 6V18L16 14',
  audio: 'M9 17V5L21 2V15M9 17A3 3 0 1 1 3 17A3 3 0 1 1 9 17M21 15A3 3 0 1 1 15 15A3 3 0 1 1 21 15',
  gif: 'M5 3H19Q22 3 22 6V18Q22 21 19 21H5Q2 21 2 18V6Q2 3 5 3M3 18L9 12L14 17L17 14L21 18M10 8A1.5 1.5 0 1 1 7 8A1.5 1.5 0 1 1 10 8',
  subtitles:
    'M5 4H19Q23 4 23 8V16Q23 20 19 20H5Q1 20 1 16V8Q1 4 5 4M10 10A3 3 0 1 0 10 14M19 10A3 3 0 1 0 19 14',
  folder: 'M2 6Q2 4 4 4H9L12 7H20Q22 7 22 9V18Q22 20 20 20H4Q2 20 2 18Z',
  info: 'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 11V17M12 7V7.5',
  privacy: 'M12 2L21 5V11Q21 18 12 22Q3 18 3 11V5ZM8 12L11 15L16 9',
  code: 'M7 6L1 12L7 18M17 6L23 12L17 18M14 3L10 21',
  mail: 'M2 5H22V19H2ZM2 5L12 13L22 5',
};
fs.mkdirSync('assets/ui', { recursive: true });
function render(name, size, body) {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24">' +
    body +
    '</svg>';
  fs.writeFileSync('assets/' + name + '.png', new Resvg(svg).render().asPng());
}
for (const [name, d] of Object.entries(paths))
  render(
    'ui/' + name,
    96,
    '<path fill="none" stroke="white" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="' +
      d +
      '"/>',
  );
const mark =
  '<path fill="#42F1CE" d="M1 6Q1 4 3 5L14 11Q16 12 14 13L3 19Q1 20 1 18Z"/><path fill="#FFB331" d="M7 4Q14 -2 21 5L23 3V10L16 8L19 7Q15 2 10 6ZM23 13Q22 23 13 22V24L9 19L15 17L14 19Q20 19 23 13Z"/>';
const bg = '<rect width="24" height="24" fill="#080F15"/>';
const center = (s) => '<g transform="translate(12 12) scale(' + s + ') translate(-12 -12)">' + mark + '</g>';
render('brand-mark', 384, mark);
render('icon', 1024, bg + center(0.72));
render('android-icon-background', 1024, bg);
render('android-icon-foreground', 1024, center(0.61));
render('android-icon-monochrome', 1024, center(0.61).replace(/#[A-F0-9]{6}/g, '#FFFFFF'));
render('splash', 1024, center(0.75));
