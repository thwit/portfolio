const COLS = 250;
const ROWS = 250;

const DEFAULT_NOISE_SCALE = 0.006;
const DEFAULT_WARP_SCALE = 0.05;
const DEFAULT_WARP_STRENGTH = 80;
const DEFAULT_DETAIL_SCALE = 0.005;
const DEFAULT_DETAIL_WEIGHT = 0.25;

// 0 = always use the default, 1 = allow up to +/-100% deviation from it
const NOISE_CHAOS = 2.5;
const WARP_CHAOS = 2.5;
const DETAIL_CHAOS = 2.5;

// how slowly the chaos amount itself drifts across the canvas
const CHAOS_SCALE = 0.008;

function localVaried(base, chaos, chaosField) {
  return base * (1 + map(chaosField, 0, 1, -chaos, chaos));
}

const marginLeft = 20;
const marginRight = 20;
const marginTop = 20;
const marginBottom = 20;

const CIRCLES_PER_FRAME = 333;

const redColor = [200, 30, 30];
const blueColor = [30, 30, 200];
const greenColor = [30, 200, 30];
let colors = [redColor, redColor, redColor];
const blackColor = [0, 0, 0];

let points = [];
let lowIndex = 0;
let highIndex = 0;

function setup() {
  createCanvas(400, 400);
  noFill();
  stroke(20);
  background(255, 244, 230);

  const innerWidth = width - marginLeft - marginRight;
  const innerHeight = height - marginTop - marginBottom;
  const colStep = innerWidth / (COLS + 1);
  const rowStep = innerHeight / (ROWS + 1);

  points = [];
  for (let i = 1; i <= COLS; i++) {
    const x = marginLeft + colStep * i;
    for (let j = 1; j <= ROWS; j++) {
      const y = marginTop + rowStep * j;

      const warpChaosField = noise(x * CHAOS_SCALE, y * CHAOS_SCALE, 100);
      const noiseChaosField = noise(x * CHAOS_SCALE, y * CHAOS_SCALE, 200);
      const detailChaosField = noise(x * CHAOS_SCALE, y * CHAOS_SCALE, 300);

      const warpScale = localVaried(DEFAULT_WARP_SCALE, WARP_CHAOS, warpChaosField);
      const warpStrength = localVaried(DEFAULT_WARP_STRENGTH, WARP_CHAOS, warpChaosField);
      const noiseScale = localVaried(DEFAULT_NOISE_SCALE, NOISE_CHAOS, noiseChaosField);
      const detailScale = localVaried(DEFAULT_DETAIL_SCALE, DETAIL_CHAOS, detailChaosField);
      const detailWeight = localVaried(DEFAULT_DETAIL_WEIGHT, DETAIL_CHAOS, detailChaosField);

      const warpX = x + (noise(x * warpScale, y * warpScale, 10) - 0.5) * warpStrength;
      const warpY = y + (noise(x * warpScale, y * warpScale, 20) - 0.5) * warpStrength;

      const largeNoise = noise(warpX * noiseScale, warpY * noiseScale);
      const detailNoise = noise(x * detailScale, y * detailScale);
      const rawNoiseValue = largeNoise * (1 - detailWeight) + detailNoise * detailWeight;
      let noiseValue = map(rawNoiseValue, 0.33, 0.66, 0.1, 0.9, true);
      if (int(noiseValue*20) == 10) {
        points.push({ x, y, noiseValue, color: random(colors)});

        continue;
      }
      points.push({ x, y, noiseValue, color: blackColor });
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

  opacity = 255 / 5 * noiseValue
  stroke(...color, opacity)
  pen_circle(x + random(-.15, .15), y + random(-.15, .15), .15, {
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
