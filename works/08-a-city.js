let rows = 27;        // N
let cols = 27;        // M
let boxSize = 40;     // even width & length
let maxHeight = 200;  // maximum random height

function setup() {
  createCanvas(800, 600, WEBGL);
  angleMode(DEGREES);
  noStroke();
  noLoop();
  pixelDensity(1)
}

function draw() {
  background(220);

  // Basic 3D lighting
  ambientLight(175);
  directionalLight(255, 255, 255, -1, -1, -1);

  // Rotate scene for better visibility
  rotateX(60);
  rotateZ(130);

  // Offset to center the grid
  let xOffset = (cols - 1) * boxSize / 2;
  let yOffset = (rows - 1) * boxSize / 2;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (random() < 0.1) continue;

      let h = sqrt(((cols - c + 1) * (r + 1))) * 20

      push();
      translate(
        c * boxSize - xOffset,
        r * boxSize - yOffset,
        h / 2 + random(-10, 10)
      );

      fill(random(50, 175));
      stroke(10)
      strokeWeight(2)
      box(boxSize - 10, boxSize - 10, h);
      pop();
    }
  }
  applyOrderedDither()
}



function applyOrderedDither() {
  // 4x4 Bayer matrix
  let bayer4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  bayer4 = shuffle(bayer4)

  loadPixels();

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {

      const i = 4 * (y * width + x);

      const r = pixels[i];
      const g = pixels[i + 1];
      const b = pixels[i + 2];

      // Luminance
      const gray = 0.299 * r + 0.587 * g + 0.114 * b;

      // Bayer threshold
      const bx = x & 3;
      const by = y & 3;
      const threshold = (bayer4[by * 4 + bx] + 0.5) * (255 / 16);

      const v = gray > threshold ? 255 : 0;

      pixels[i] = v;
      pixels[i + 1] = v;
      pixels[i + 2] = v;
      pixels[i + 3] = 255;
    }
  }

  updatePixels();
}
