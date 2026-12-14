// pen_circle(x, y, r, options)
// Draws a circle that looks hand-drawn with a pen: a slightly wobbly,
// irregular line built from many short segments, with occasional gaps
// where the "ink" skips — instead of one perfectly smooth ellipse().
//
// options (all optional):
//   jitter   - px of radial wobble (default: max(1.5, r * 0.03))
//   weight   - [min, max] stroke weight range per segment (default: [0.75, 1.5])
//   gap      - probability a given segment is skipped, 0-1 (default: 0.05)
//   passes   - how many overlapping strokes to draw (default: 1)
//   segments - number of points around the circle (default: based on circumference)
function pen_circle(x, y, r, options = {}) {
  const jitter = options.jitter ?? max(1.5, r * 0.03);
  const weight = options.weight ?? [0.75, 1.5];
  const gap = options.gap ?? 0.05;
  const passes = options.passes ?? 1;
  const segments = options.segments ?? max(24, floor((TWO_PI * r) / 6));

  for (let p = 0; p < passes; p++) {
    // per-pass random offset so noise() wobble differs between passes
    const seed = random(1000);
    let prev = null;

    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * TWO_PI;
      // smooth wobble via noise (avoids a spiky/noisy outline),
      // plus a touch of per-point random grain
      const n = noise(cos(theta) * 1.5 + seed, sin(theta) * 1.5 + seed);
      const rr = r + map(n, 0, 1, -jitter, jitter) + random(-jitter * 0.3, jitter * 0.3);
      const px = x + cos(theta) * rr;
      const py = y + sin(theta) * rr;
      const point = { x: px, y: py };

      if (prev && random() > gap) {
        strokeWeight(random(weight[0], weight[1]));
        line(prev.x, prev.y, point.x, point.y);
      }
      prev = point;
    }
  }
}
