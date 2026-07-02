function setup() {
  createCanvas(400, 400);
  noLoop();
}

function draw() {
  // ---- CONFIG ----
  const margin = 40; // Off-white outer margin
  let frameThickness = 30; // Pine frame thickness

  // ---- OFF-WHITE MARGIN ----
  background(245, 242, 235); // Warm off-white

  noStroke();

  // ---- INNER CANVAS (PAINTING AREA) ----
  const innerX = margin + frameThickness;
  const innerY = margin + frameThickness;
  const innerW = width - 2 * (margin + frameThickness);
  const innerH = height - 2 * (margin + frameThickness);

  // Painting background
  fill(255);
  rect(innerX, innerY, innerW, innerH);

  // ---- PAINTING CONTENT ----
  drawPainting(innerX - 15, innerY - 15, innerW + 30, innerH + 30);

  // ---- PINE FRAME ----

  for (let i = 0; i < 2; i++) {
    frameThickness = 35 - 5 * i;
    if (i == 0) {
      fill(110, 80, 50);
    } else {
      fill(245, 242, 235);
    }
    noStroke();
    rectMode(CORNER);

    // Top frame
    rect(margin, margin, width - 2 * margin, frameThickness);

    // Bottom frame
    rect(
      margin,
      height - margin - frameThickness,
      width - 2 * margin,
      frameThickness
    );

    // Left frame
    rect(
      margin,
      margin + frameThickness,
      frameThickness,
      height - 2 * (margin + frameThickness)
    );

    // Right frame
    rect(
      width - margin - frameThickness,
      margin + frameThickness,
      frameThickness,
      height - 2 * (margin + frameThickness)
    );
  }

  // ---- CANVAS TEXTURE ----
  //addCanvasTexture();
}

// ---- Your painting code goes here ----
function drawPainting(_x, _y, width, height) {
  push();
  translate(_x, _y);
  // do not alter above

  // Example placeholder painting (remove or replace)
  for (let i = 0; i < 25000; i++) {
    let x = random(width);
    let y = random(height);
    //let ox = noise(x * 0.09, y * 0.01) * 16;
    let ox = random(-1,1) * 16;

    n = noise(x * 0.01, y * 0.002, sin(y*0.1));

    if (n < 0.35) {
      stroke(251 + random(-20,20), 243 + random(-20,20), 209 + random(-20,20), 20);
      line(x, y, x + 2 + ox, y + 10);
      stroke(222 + random(-20,20), 222 + random(-20,20), 209 + random(-20,20), 20);
      line(x + 2, y + 2, x + 2 + ox, y + 12);
    } else if (n >= 0.35 && n <= 0.375) {
      stroke(182/2 + random(-20,20), 174/2 + random(-20,20), 159/2 + random(-20,20), 20);
      line(x, y, x + 2 + ox, y + 10);
      stroke(197/2 + random(-20,20), 199/2 + random(-20,20), 188/2 + random(-20,20), 20);
      line(x + 2, y + 2, x + 2 + ox, y + 12);
    } else {
      stroke(182 + random(-20,20), 174 + random(-20,20), 159 + random(-20,20), 20);
      line(x, y, x + 2 + ox, y + 10);
      stroke(197 + random(-20,20), 199 + random(-20,20), 188 + random(-20,20), 20);
      line(x + 2, y + 2, x + 2 + ox, y + 12);
    }
  }
  // do not remove below
  pop();
}

// ---- Adds a fibrous canvas texture ----
function addCanvasTexture() {
  // Optional: add soft random dust/grain over it
  loadPixels();
  for (let i = 0; i < pixels.length; i += 4) {
    const n = random(-25, 25);
    pixels[i] = constrain(pixels[i] + n, 0, 255);
    pixels[i + 1] = constrain(pixels[i + 1] + n, 0, 255);
    pixels[i + 2] = constrain(pixels[i + 2] + n, 0, 255);
  }
  updatePixels();
}
