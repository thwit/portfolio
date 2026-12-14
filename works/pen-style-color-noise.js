const DEFAULT_NOISE_SCALE_X = 0.006 / 4;
const DEFAULT_NOISE_SCALE_Y = DEFAULT_NOISE_SCALE_X / 4;
const DEFAULT_WARP_SCALE = 0.05 / .1;
const DEFAULT_WARP_STRENGTH = 80 / .1;
const DEFAULT_DETAIL_SCALE = 0.005 / 1;
const DEFAULT_DETAIL_WEIGHT = 0.25 / 1;

// 0 = always use the default, 1 = allow up to +/-100% deviation from it
const NOISE_CHAOS = 2.5;
const WARP_CHAOS = 2.5;
const DETAIL_CHAOS = 2.5;

// how slowly the chaos amount itself drifts across the canvas
const CHAOS_SCALE = 0.008;

function localVaried(base, chaos, chaosField) {
  return base * (1 + map(chaosField, 0, 1, -chaos, chaos));
}

// seedOffset shifts which region of the noise field is sampled, so two
// rectangles can share the same on-canvas x/y and still get unrelated noise
function computeNoiseValue(x, y, seedOffset = 0) {
  const nx = x + seedOffset;
  const ny = y + seedOffset;

  const warpChaosField = noise(nx * CHAOS_SCALE, ny * CHAOS_SCALE, 100);
  const noiseChaosField = noise(nx * CHAOS_SCALE, ny * CHAOS_SCALE, 200);
  const detailChaosField = noise(nx * CHAOS_SCALE, ny * CHAOS_SCALE, 300);

  const warpScale = localVaried(DEFAULT_WARP_SCALE, WARP_CHAOS, warpChaosField);
  const warpStrength = localVaried(DEFAULT_WARP_STRENGTH, WARP_CHAOS, warpChaosField);
  const noiseScaleX = localVaried(DEFAULT_NOISE_SCALE_X, NOISE_CHAOS, noiseChaosField);
  const noiseScaleY = localVaried(DEFAULT_NOISE_SCALE_Y, NOISE_CHAOS, noiseChaosField);
  const detailScale = localVaried(DEFAULT_DETAIL_SCALE, DETAIL_CHAOS, detailChaosField);
  const detailWeight = localVaried(DEFAULT_DETAIL_WEIGHT, DETAIL_CHAOS, detailChaosField);

  const warpX = nx + (noise(nx * warpScale, ny * warpScale, 10) - 0.5) * warpStrength;
  const warpY = ny + (noise(nx * warpScale, ny * warpScale, 20) - 0.5) * warpStrength;

  const largeNoise = noise(warpX * noiseScaleX, warpY * noiseScaleY);
  const detailNoise = noise(nx * detailScale, ny * detailScale);
  const rawNoiseValue = largeNoise * (1 - detailWeight) + detailNoise * detailWeight;
  return map(rawNoiseValue, 0.3, 0.7, 0.1, 0.9, true);
}

const marginLeft = 20;
const marginRight = 20;
const marginTop = 20;
const marginBottom = 20;

const CIRCLES_PER_FRAME = 333;

const lightOceanBlue = [50, 120, 150];
const oceanBlue = [31, 84, 133];
const lightRed = [190, 92, 87];
const red = [150, 45, 48];
const lightGreen = [100, 150, 110];
const green = [45, 110, 74];

function lerpColorArray(c1, c2, t) {
  return [
    lerp(c1[0], c2[0], t),
    lerp(c1[1], c2[1], t),
    lerp(c1[2], c2[2], t),
  ];
}

const GRID_CELL_SIZE = 7; // spacing between grid lines, in pixels

function drawRotatedGrid() {
  const angle = random(TWO_PI);
  const cx = width / 2;
  const cy = height / 2;
  // half-diagonal of the canvas: long enough that lines still cover every
  // corner once the grid is rotated to any angle
  const reach = dist(0, 0, width, height);

  push();
  stroke(0, 30);
  strokeWeight(0.5);
  translate(cx, cy);
  rotate(angle);
  for (let x = -reach; x <= reach; x += GRID_CELL_SIZE) {
    line(x, -reach, x, reach);
  }
  for (let y = -reach; y <= reach; y += GRID_CELL_SIZE) {
    line(-reach, y, reach, y);
  }
  pop();
}

const CANVAS_WIDTH = 900;
const CANVAS_HEIGHT = 600;

// each rectangle keeps roughly this many pixels between sample points,
// so density stays consistent regardless of how big the rectangle turns out
const POINT_SPACING = 1.5;

const RECT_MIN_WIDTH = 300;
const RECT_MAX_WIDTH = 650;
const RECT_MIN_HEIGHT = 300;
const RECT_MAX_HEIGHT = 550;

const RECT_COLOR_PAIRS = [
  { colorLight: lightRed, colorDark: red },
  { colorLight: lightGreen, colorDark: green },
  { colorLight: lightOceanBlue, colorDark: oceanBlue },
];

let points = [];
let lowIndex = 0;
let highIndex = 0;

function setup() {
  createCanvas(CANVAS_WIDTH, CANVAS_HEIGHT);
  noFill();
  stroke(20);
  background(255, 244, 230);
  drawRotatedGrid();

  points = [];
  for (let r = 0; r < RECT_COLOR_PAIRS.length; r++) {
    const rect = RECT_COLOR_PAIRS[r];
    const seedOffset = random(100000);

    const w = random(RECT_MIN_WIDTH, RECT_MAX_WIDTH);
    const h = random(RECT_MIN_HEIGHT, RECT_MAX_HEIGHT);
    const rectX0 = random(0, CANVAS_WIDTH - w);
    const rectY0 = random(0, CANVAS_HEIGHT - h);

    const innerWidth = w - marginLeft - marginRight;
    const innerHeight = h - marginTop - marginBottom;
    const cols = Math.max(1, Math.floor(innerWidth / POINT_SPACING));
    const rows = Math.max(1, Math.floor(innerHeight / POINT_SPACING));
    const colStep = innerWidth / (cols + 1);
    const rowStep = innerHeight / (rows + 1);

    for (let i = 1; i <= cols; i++) {
      const x = rectX0 + marginLeft + colStep * i;
      for (let j = 1; j <= rows; j++) {
        const y = rectY0 + marginTop + rowStep * j;

        const noiseValue = computeNoiseValue(x, y, seedOffset);
        const color = lerpColorArray(rect.colorLight, rect.colorDark, noiseValue);
        points.push({ x, y, noiseValue, color });
      }
    }
  }

  points.sort((a, b) => a.noiseValue - b.noiseValue);
  lowIndex = 0;
  highIndex = points.length - 1;
  frameRate(1000)
}

function drawPoint(point) {
  const { x, y, noiseValue, color } = point;
  passes = 1

  opacity = 255 / 3 * noiseValue
  stroke(...color, opacity)
  pen_circle(x + random(-.15*3, .15*3), y + random(-.15*3, .15*3), .15*3, {
    jitter: 1,
    gap: 0.5,
    passes: passes,
  });
}

function draw() {
  stroke(0)

  let drawn = 0;
  while (drawn < CIRCLES_PER_FRAME && lowIndex <= highIndex) {
    drawPoint(points[lowIndex]);
    lowIndex++;
    drawn++;

    if (lowIndex > highIndex || drawn >= CIRCLES_PER_FRAME) break;

    drawPoint(points[highIndex]);
    highIndex--;
    drawn++;
  }

  if (lowIndex > highIndex) {
    noLoop();
  }
}
