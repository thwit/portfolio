let rectangles = [];
let waves = [];
let glitch = false;
let noiseOverlay;

function setup() {
  createCanvas(windowWidth, windowHeight);
  noStroke();

  // Initialize rectangles (urban chaos)
  for (let i = 0; i < 50; i++) {
    rectangles.push(new MovingRect());
  }

  // Initialize waves (organic motion)
  for (let i = 0; i < 3; i++) {
    waves.push(new Wave(random(TWO_PI)));
  }

  // Noise texture overlay
  noiseOverlay = createGraphics(width, height);
  noiseOverlay.loadPixels();
  for (let i = 0; i < noiseOverlay.pixels.length; i += 4) {
    let val = random(0, 100);
    noiseOverlay.pixels[i] = val; // Red
    noiseOverlay.pixels[i + 1] = val; // Green
    noiseOverlay.pixels[i + 2] = val; // Blue
    noiseOverlay.pixels[i + 3] = random(50, 100); // Alpha
  }
  noiseOverlay.updatePixels();
}

function draw() {
  // Flickering background (dystopian instability)
  background(random(0, 30) * (glitch ? 2 : 1));

  // Draw rectangles (glitchy motion)
  for (let rect of rectangles) {
    rect.update();
    rect.display();
  }

  // Draw smooth waves (organic flow)
  for (let wave of waves) {
    wave.display();
  }

  // Random chaos trigger
  if (random() < 0.02) {
    glitch = !glitch;
  }

  // Overlay digital noise
  blendMode(OVERLAY);
  image(noiseOverlay, 0, 0);
  blendMode(BLEND);
}

// Moving rectangles (city motion)
class MovingRect {
  constructor() {
    this.x = random(width);
    this.y = random(height);
    this.w = random(30, 100);
    this.h = random(10, 50);
    this.speed = random(2, 8);
    this.col = color(255, 0, 0, 200); // Dystopian red
  }

  update() {
    this.x += this.speed * (glitch ? random(-3, 3) : 1);
    if (this.x > width) this.x = -this.w;
  }

  display() {
    fill(this.col);
    rect(this.x, this.y, this.w, this.h);
  }
}

// Organic wave motion (nature's contrast)
class Wave {
  constructor(phase) {
    this.phase = phase;
    this.amplitude = random(50, 150);
    this.speed = random(0.02, 0.05);
  }

  display() {
    noFill();
    stroke(lerpColor(color(255, 0, 0), color(0, 0, 0), sin(this.phase)));
    strokeWeight(2);
    beginShape();
    for (let x = 0; x < width; x += 10) {
      let y = height / 2 + sin(this.phase + x * 0.02) * this.amplitude;
      vertex(x, y);
    }
    endShape();
    this.phase += this.speed;
  }
}
