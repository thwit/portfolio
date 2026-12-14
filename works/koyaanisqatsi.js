let grid = [];
let spacings = [7, 9, 13, 15];
let m = 50;

let colors = [
  "#ff0000",  // Alarm Red (danger, urgency)
  "#0d0d0d",  // Deep Black (emptiness, void)
  "#3c3c3c",  // Industrial Gray (concrete, smog)
  "#7a2f06",  // Rust Brown (corrosion, decay)
  "#9e1a1a",  // Blood Red (human cost, suffering)
  "#470303",  // Dark Crimson (suppressed violence)
  "#ff5500",  // Burnt Orange (polluted sunset, fire)
  "#242424"   // Dark Asphalt (megalopolis oppression)
];

function setup() {
  createCanvas(600, 750);
  noLoop();
  noSmooth();
  generateGrid(m, m, width - m * 2, height - m * 2, int(random(2, 4)));
}

function draw() {
  background("#1a1a1a"); // Dark polluted haze

  noStroke();
  for (let cell of grid) {
    let col = random(colors);
    fill(col);
    rect(cell.x, cell.y, cell.w, cell.h);
  }

  // Glitchy surveillance grid effect
  strokeWeight(1);
  for (let x = m; x <= width - m; x += random(4, 10)) {
    stroke(255, random(50, 120)); // Faint white noise
    line(x, m, x, height - m);
  }
  for (let y = m; y <= height - m; y += random(4, 10)) {
    stroke(255, random(50, 120));
    line(m, y, width - m, y);
  }

  // Add chaotic cracks/breaks
  for (let cell of grid) {
    if (random() <= 10.8) {
      continue;
    }
    let distortion = random(30, 100);
    let col = random(colors);
    strokeWeight(2);
    stroke(col);
    line(
      cell.x + random(-distortion, distortion),
      cell.y + random(-distortion, distortion),
      cell.x + cell.w + random(-distortion, distortion),
      cell.y + cell.h + random(-distortion, distortion)
    );
  }

  addNoiseTexture();
  drawScanLines();
}

function generateGrid(x, y, w, h, depth) {
  w = Math.floor(w);
  h = Math.floor(h);

  if (depth <= 0 || (w < 20 && h < 20)) {
    grid.push({ x, y, w, h });
    return;
  }

  let splitVertical = random() > 0.5;
  let rawSplitPos = splitVertical
    ? Math.floor(random(0.3, 0.7) * w)
    : Math.floor(random(0.3, 0.7) * h);

  let splitPos = Math.round(rawSplitPos / 5) * 5;

  if (splitPos <= 0 || splitPos >= (splitVertical ? w : h)) {
    grid.push({ x, y, w, h });
    return;
  }

  if (splitVertical) {
    generateGrid(x, y, splitPos, h, depth - 1);
    generateGrid(x + splitPos, y, w - splitPos, h, depth - 1);
  } else {
    generateGrid(x, y, w, splitPos, depth - 1);
    generateGrid(x, y + splitPos, w, h - splitPos, depth - 1);
  }
}

// Adds a grainy noise texture for a decayed look
function addNoiseTexture() {
  loadPixels();
  for (let i = 0; i < pixels.length; i += 4) {
    let noiseVal = random(-30, 30);
    pixels[i] += noiseVal;     // R
    pixels[i + 1] += noiseVal; // G
    pixels[i + 2] += noiseVal; // B
  }
  updatePixels();
}

// Simulates CRT scanlines or digital corruption
function drawScanLines() {
  strokeWeight(1);
  for (let y = 0; y < height; y += 4) {
    stroke(0, 100); // Dark fading lines
    line(0, y, width, y);
  }
}
