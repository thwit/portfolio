// p5.js sketch (WEBGL) with ordered dithering

// ---------- PARAMETERS ----------

// Box dimensions
const BOX_W = 50*2;
const BOX_H = 5*2;
const BOX_D = 20*2;

// Number of boxes
const NUM_BOXES = 25;

// Distance between boxes (gap)
const K = 4;


let colors = [
  "#FF0000", // Pure Red
  "#0057A8", // Mondrian-style Deep Blue
  "#FFD700", // Vivid Yellow
  "#585757ff", // Black (structural lines)
  "#137e33ff", // White (negative space)
  "#F2F2F2", // Light Gray (subtle variation in neutrals)
  "#C7A252", // Muted Gold (adds warmth without deviating from style)
  "#f1960eff"  // Near-Black (soft contrast alternative)
];

// 4x4 Bayer matrix (normalized later)
const BAYER_4 = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5
];

// ---------- SETUP ----------

async function setup() {
  createCanvas(300*2, 400*2);
  pg = createGraphics(300*2, 400*2, WEBGL);
 // pg.pixelDensity(1)
  pg.smooth(2)
  customFont = await loadFont("sketches/17_wallpaper_group/ConsolaMono-Book.ttf");
  textFont(customFont);
  angleMode(RADIANS);
  noLoop();
}

// ---------- DRAW ----------

function draw() {
  pg.background("#fcf6ece4");

  pg.ambientLight(115);
  pg.directionalLight(255, 255, 255, -0.5, -1, -0.5);


  // Camera parameters
  let camDistance = 500;
  let camAzimuth = PI / 4 * 0.7;
  let camElevation = -PI / 6;

  const camX = camDistance * cos(camElevation) * cos(camAzimuth);
  const camY = camDistance * sin(camElevation);
  const camZ = camDistance * cos(camElevation) * sin(camAzimuth);

  pg.camera(camX, camY, camZ, 0, 0, 0, 0, 1, 0);

  pg.noStroke();
  pg.fill(180);

  for (let i = 0; i < NUM_BOXES; i++) {
    pg.stroke(50)
    pg.fill(80/NUM_BOXES * (NUM_BOXES-i+3))
    pg.fill(random(colors))
    pg.push();

    const y =
      -((NUM_BOXES - 1) * (BOX_H + K)) / 2 +
      i * (BOX_H + K)+33;

    pg.translate(0, y, 0);
    pg.rotateY(HALF_PI * 1.8 + 0.03 * i);
    pg.box(BOX_W, BOX_H, BOX_D);

    pg.pop();
  }

  // Apply dithering AFTER rendering
  image(pg, 0, 0);
  stampSignature()
  //addNoise()
  addRandomOffsetToPixels()
}



function addRandomOffsetToPixels(offsetRange = 15) {
  loadPixels();

  // Each pixel uses 4 array entries: R, G, B, A
  for (let i = 0; i < pixels.length; i += 4) {
    offset = randomGaussian(0, offsetRange);
    // Apply random offset to R, G, B channels
    pixels[i]     = constrain(pixels[i]     + offset, 0, 255); // R
    pixels[i + 1] = constrain(pixels[i + 1] + offset, 0, 255); // G
    pixels[i + 2] = constrain(pixels[i + 2] + offset, 0, 255); // B
    // Alpha (pixels[i+3]) left unchanged
  }

  updatePixels();
}


function addNoise() {
  for (let i=0; i<100000; i++) {
    stroke(0,2)
    noFill()
    strokeWeight(.5)
    circle(random(-width, width*2), random(-height, height*2), random(250,700))
  }
}

function stampSignature() {
  let initials = "THW";

  // Get today's date
  let today = new Date();
  let dd = String(today.getDate()).padStart(2, '0');
  let mm = String(today.getMonth() + 1).padStart(2, '0'); // Months are 0-based
  let yy = String(today.getFullYear()).slice(-2); // last two digits of year
  let dateString = dd + "-"+ mm + "-" + yy;

  let stampText = initials + " " + dateString;

  // Style for the stamp
  textSize(18);
  fill(195); // dark grey
  noStroke();

  // Position at bottom-right with 10px margin
  textAlign(LEFT, BOTTOM);
  text(initials, 5, height-5);
  textAlign(RIGHT, BOTTOM);
  text(dateString, width-5, height-5);
}