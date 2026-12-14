const COLS = 200;
const ROWS = 400;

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

function computeNoiseValue(x, y) {
  const warpChaosField = noise(x * CHAOS_SCALE, y * CHAOS_SCALE, 100);
  const noiseChaosField = noise(x * CHAOS_SCALE, y * CHAOS_SCALE, 200);
  const detailChaosField = noise(x * CHAOS_SCALE, y * CHAOS_SCALE, 300);

  const warpScale = localVaried(DEFAULT_WARP_SCALE, WARP_CHAOS, warpChaosField);
  const warpStrength = localVaried(DEFAULT_WARP_STRENGTH, WARP_CHAOS, warpChaosField);
  const noiseScaleX = localVaried(DEFAULT_NOISE_SCALE_X, NOISE_CHAOS, noiseChaosField);
  const noiseScaleY = localVaried(DEFAULT_NOISE_SCALE_Y, NOISE_CHAOS, noiseChaosField);
  const detailScale = localVaried(DEFAULT_DETAIL_SCALE, DETAIL_CHAOS, detailChaosField);
  const detailWeight = localVaried(DEFAULT_DETAIL_WEIGHT, DETAIL_CHAOS, detailChaosField);

  const warpX = x + (noise(x * warpScale, y * warpScale, 10) - 0.5) * warpStrength;
  const warpY = y + (noise(x * warpScale, y * warpScale, 20) - 0.5) * warpStrength;

  const largeNoise = noise(warpX * noiseScaleX, warpY * noiseScaleY);
  const detailNoise = noise(x * detailScale, y * detailScale);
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
const lightGunmetal = [110, 114, 118];
const gunmetal = [58, 62, 68];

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

const PANEL_WIDTH = 300;
const PANEL_HEIGHT = 600;

const PANELS = [
  { colorLight: lightRed, colorDark: red },
  { colorLight: lightGreen, colorDark: green },
  { colorLight: lightOceanBlue, colorDark: oceanBlue },
];

let points = [];
let lowIndex = 0;
let highIndex = 0;

function setup() {
  createCanvas(PANEL_WIDTH * PANELS.length, PANEL_HEIGHT);
  noFill();
  stroke(20);
  background(255, 244, 230);
  drawRotatedGrid();

  const innerHeight = PANEL_HEIGHT - marginTop - marginBottom;
  const rowStep = innerHeight / (ROWS + 1);

  points = [];
  for (let p = 0; p < PANELS.length; p++) {
    const panel = PANELS[p];
    const panelX0 = p * PANEL_WIDTH;

    // only the outer edges of the whole canvas get the full margin;
    // seams between panels split it so the gap matches the outer margin
    const leftMargin = p === 0 ? marginLeft : marginLeft / 2;
    const rightMargin = p === PANELS.length - 1 ? marginRight : marginRight / 2;
    const innerWidth = PANEL_WIDTH - leftMargin - rightMargin;
    const colStep = innerWidth / (COLS + 1);

    for (let i = 1; i <= COLS; i++) {
      const localX = leftMargin + colStep * i;
      const x = panelX0 + localX;
      for (let j = 1; j <= ROWS; j++) {
        const y = marginTop + rowStep * j;

        const noiseValue = computeNoiseValue(x, y);
        const color = lerpColorArray(panel.colorLight, panel.colorDark, noiseValue);
        points.push({ x, y, noiseValue, color });
      }
    }
  }

  const totalWidth = PANEL_WIDTH * PANELS.length;
  const marginColSpacing = PANEL_WIDTH / COLS;
  const marginRowSpacing = PANEL_HEIGHT / ROWS;

  function addGrayPoint(x, y) {
    return
    const noiseValue = computeNoiseValue(x, y);
    const color = lerpColorArray(lightGunmetal, gunmetal, noiseValue);
    points.push({ x, y, noiseValue, color });
  }

  // top / bottom strips, spanning the whole canvas width
  for (let x = 0; x <= totalWidth; x += marginColSpacing) {
    for (let y = 0; y < marginTop; y += marginRowSpacing) {
      addGrayPoint(x, y);
    }
    for (let y = PANEL_HEIGHT - marginBottom; y <= PANEL_HEIGHT; y += marginRowSpacing) {
      addGrayPoint(x, y);
    }
  }

  // left / right outer edges, and the seams between panels
  const xRanges = [
    [0, marginLeft],
    ...PANELS.slice(1).map((_, p) => {
      const seamX = (p + 1) * PANEL_WIDTH;
      return [seamX - marginLeft / 2, seamX + marginRight / 2];
    }),
    [totalWidth - marginRight, totalWidth],
  ];
  for (const [xStart, xEnd] of xRanges) {
    for (let x = xStart; x <= xEnd; x += marginColSpacing) {
      for (let y = marginTop; y <= PANEL_HEIGHT - marginBottom; y += marginRowSpacing) {
        addGrayPoint(x, y);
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
