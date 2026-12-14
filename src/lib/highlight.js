// Tiny JS syntax highlighter for the Studio editor. Returns HTML.
const INK = '#111', COM = '#8a8a8a', KEY = 'oklch(0.48 0.16 265)', STR = 'oklch(0.48 0.16 150)', NUM = 'oklch(0.5 0.16 40)', APIC = 'oklch(0.48 0.16 320)';
const KW = new Set('const let var for while do if else return function new of in true false null undefined break continue switch case default typeof class this async await'.split(' '));
// Common p5.js names.
const API = new Set(`setup draw preload createCanvas resizeCanvas background clear fill noFill stroke noStroke strokeWeight
strokeCap strokeJoin colorMode color lerpColor red green blue alpha hue saturation brightness
point line rect square ellipse circle arc triangle quad bezier curve vertex beginShape endShape curveVertex bezierVertex
push pop translate rotate scale shearX shearY rotateX rotateY rotateZ applyMatrix resetMatrix
random randomSeed randomGaussian noise noiseSeed noiseDetail map constrain lerp dist mag norm sq sqrt pow abs floor ceil round
min max sin cos tan atan atan2 radians degrees createVector frameCount frameRate width height noLoop loop redraw
millis text textSize textFont textAlign image loadImage loadFont createGraphics pixelDensity loadPixels updatePixels pixels
blendMode rectMode ellipseMode angleMode imageMode mouseX mouseY windowWidth windowHeight
PI TWO_PI HALF_PI QUARTER_PI TAU WEBGL HSB RGB CENTER CORNER CLOSE pen_circle Math`.split(/\s+/));
const RE = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)/g;

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function tokenize(src) {
  const out = []; let last = 0, m;
  const push = (t, c, i) => { if (!t) return; const p = out[out.length - 1]; if (p && p.c === c && p.i === i) p.t += t; else out.push({ t, c, i }); };
  RE.lastIndex = 0;
  while ((m = RE.exec(src))) {
    push(src.slice(last, m.index), INK, false);
    if (m[1]) push(m[1], COM, true);
    else if (m[2]) push(m[2], STR, false);
    else if (m[3]) push(m[3], NUM, false);
    else push(m[4], KW.has(m[4]) ? KEY : API.has(m[4]) ? APIC : INK, false);
    last = RE.lastIndex;
  }
  // Trailing newline + space keeps the last (possibly empty) line the same height as the textarea's.
  push(src.slice(last) + '\n ', INK, false);
  return out;
}

export function highlight(src) {
  return tokenize(src).map(t => t.c === INK && !t.i ? esc(t.t)
    : `<span style="color:${t.c}${t.i ? ';font-style:italic' : ''}">${esc(t.t)}</span>`).join('');
}
