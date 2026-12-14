let rotX, rotY, rotZ;

function setup() {
  createCanvas(500, 500, WEBGL);
  pixelDensity(1); // required for correct pixel access
  noLoop();
}

function draw() {
  background(220);

  // Basic lighting
  ambientLight(120);
  directionalLight(255, 255, 255, 0.5, 1, -0.5);

  for (let x=50; x <= width-50; x+= 50) {
    for (let y=50; y <= width-50; y+= 50) {
          
      rotX = random(-TWO_PI / 16, TWO_PI / 16);
      rotY = random(-TWO_PI / 16, TWO_PI / 16);
      rotZ = random(-TWO_PI / 16, TWO_PI / 16);
      // Draw 3D box at random orientation
      push();
      translate(width / 2 - x, height / 2 - y, random(-50, 50))
      rotateX(rotX);
      rotateY(rotY);
      rotateZ(rotZ);
      noStroke(); 
      stroke(0)
      fill(random(255));
      box(40);
      pop();
    }
  }


  // Apply dithering after rendering
  applyOrderedDither();
}

function applyOrderedDither() {
  // 4x4 Bayer matrix
  const bayer4 = [
     0,  8,  2, 10,
    12,  4, 14,  6,
     3, 11,  1,  9,
    15,  7, 13,  5
  ];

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

      pixels[i]     = v;
      pixels[i + 1] = v;
      pixels[i + 2] = v;
      pixels[i + 3] = 255;
    }
  }

  updatePixels();
}
