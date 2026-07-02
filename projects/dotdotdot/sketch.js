let ballpointColor;
let margin = 33;
let grid;
let bgColor;

function setup() {
  createCanvas(300 * 3, 400 * 3);
  bgColor = color(255, 247, 248)
  background(bgColor);

  ballpointColor = color(6, 93, 171);
  stroke(ballpointColor);

  // Create a grid with one entry per pixel
  grid = new Array(width);
  for (let x = 0; x < width; x++) {
    grid[x] = new Array(height);
    for (let y = 0; y < height; y++) {
      grid[x][y] = 0; // initial value (change as needed)
    }
  }
}

function coolNoise(x, y) {
  let scale = 0.01;
  let z = 0; // change this over time if you want animation

  // Base coordinates
  let nx = x * scale;
  let ny = y * scale;

  // --- Domain warp ---
  let warpStrength = 2.0;
  nx += warpStrength * noise(nx, ny, z + 10);
  ny += warpStrength * noise(nx, ny, z + 20);

  // --- fBm ---
  let value = 0;
  let amplitude = 0.5;
  let frequency = 1.0;

  for (let i = 0; i < 5; i++) {
    value += amplitude * noise(
      nx * frequency,
      ny * frequency,
      z + 30 + i * 5
    );
    frequency *= 2.0;
    amplitude *= 0.5;
  }

  // --- Ridged shaping (adds cool veins/structure) ---
  value = 1.0 - Math.abs(value * 2.0 - 1.0);
  value = value * value;

  return value; // 0..1
}

function draw() {

  for (i = 0; i < 500; i++) {
    let x = int(random(margin, width - margin))
    let y = int(random(margin, height - margin))

    let r = coolNoise(x, y)
    r = map(r, 0, 1, 0.25, .75, true);
    strokeWeight(r * 4.5 + .33 + random(.1))

    if ((r + random(-.15, .15) < random()) && !hasNonBackgroundNeighbor(x, y) || random() < random()) {
      grid[x][y] = true
      //point(x, y)
      noStroke()
      strokeWeight(2.5)
      // circle(x, y, r*4.25+.33 + random(.1))
      stroke(0,0,255,255-255*(1-r))
      point(x, y)

      noFill()
      stroke(255,0,0,255-255*(r))
      strokeWeight(2.5)
      point(x + 1.5 * 1.5, y + 2 * 1.5)
      noFill()
      stroke(0,255,0,255-255*(r))
      strokeWeight(2.5)
      point(x - 1.5 * 1.5, y - 2 * 1.5)
    }
  }
}



// Check if any 8-neighbour pixel differs from background
function hasNonBackgroundNeighbor(x, y) {
  let d = pixelDensity();
  let w = width * d;
  let h = height * d;

  let br = red(bgColor);
  let bg = green(bgColor);
  let bb = blue(bgColor);

  // Loop through 8 neighbors
  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      if (dx === 0 && dy === 0) continue;

      let nx = x + dx;
      let ny = y + dy;

      // Bounds check
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;

      if (grid[nx][ny]) {
        return true
      }
    }
  }
  return false;
}