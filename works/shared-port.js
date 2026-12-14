let scale_ = 2;
let font;
let cols = 25; // Number of columns
let rows = 5; // Number of rows
let rectWidth, rectHeight;
let redrawGrid = true;
let marginX = 5 * scale_; // Margin along the x-axis
let marginY = 3 * scale_ // Margin along the y-axis

let paddingXLeft = 30 * scale_ - marginX; // Padding along the left edge
let paddingXRight = 30 * scale_ - marginX; // Padding along the right edge
let paddingYTop = 30 * scale_ - marginY; // Padding along the top edge
let paddingYBottom = 100 * scale_ - marginY; // Padding along the bottom edge

// Array of predefined base colors
let baseColors = [
  [30, 49, 39], // cobalt blue
  [249, 250, 215], // sage green
  [168, 181, 151], // dark red
  [70, 94, 73]
];


let iterationCounter = 0;
let maxIterations;
let currentColor;

let buffer; // Off-screen buffer to hold the drawn content
let colorSampleWeights = [Math.random(25), 0, Math.random(25), Math.random(25)];

async function setup() {
  createCanvas(700 * scale_ / 2, 900 * scale_ / 2);
  font = await loadFont("sketches/Shared_port_2026_01_28_20_05_49/FontomType - SkyhookMono.ttf")
  let innerWidth = width - paddingXLeft - paddingXRight;
  let innerHeight = height - paddingYTop - paddingYBottom;
  rectWidth = (innerWidth - marginX * (cols + 1)) / cols;
  rectHeight = (innerHeight - marginY * (rows + 1)) / rows;
  maxIterations = round(random(1, 15)); // Random number of iterations between 1 and 3
  currentColor = weightedRandom(baseColors, colorSampleWeights);
  buffer = createGraphics(width, height); // Create off-screen buffer
  buffer.fill(currentColor)
  noLoop(); // Stop continuous redrawing
}

function draw() {
  buffer.background(249, 250, 240); // Clear the buffer
  // Nested loop to draw the grid of rectangles onto the buffer
  for (let i = 0; i < cols; i++) {
    let offsetY = random(-5, 5);
    for (let j = 0; j < rows; j++) {
      let x = paddingXLeft + i * (rectWidth + marginX) + marginX; // Adjusted x position
      let y = paddingYTop + j * (rectHeight + marginY) + marginY; // Adjusted y position

      // Slightly change the current color
      let offsetR = random(-20, 20);
      let offsetG = random(-20, 20);
      let offsetB = random(-20, 20);

      if (iterationCounter === maxIterations) {
        // Randomly select a new maxIterations value between 5 and 10
        maxIterations = round(random(1, 15));
        // Randomly select a new color from the colors array
        oldColor = currentColor;
        currentColor = weightedRandom(baseColors, colorSampleWeights);
        // Reset the iteration counter
        iterationCounter = 0;
      } else {
        // Increment the iteration counter
        iterationCounter++;
      }
      fillColor = [
        constrain(currentColor[0] + offsetR, 0, 255),
        constrain(currentColor[1] + offsetG, 0, 255),
        constrain(currentColor[2] + offsetB, 0, 255)
      ];



      buffer.fill(fillColor); // Set fill color on the buffer
      buffer.noStroke(); // Set stroke color on the buffer
      buffer.rect(x, y + offsetY, rectWidth, rectHeight); // Draw rectangle on the buffer
    }
  }
  addColorNoise(buffer, 20)
  // Apply post-processing effect
  //buffer.blendMode(MULTIPLY); // Set blend mode
  //buffer.fill(255, 150, 100, 35); // Semi-transparent red color
  //buffer.rect(0, 0, width, height); // Draw a red rectangle over the entire canvas
  //buffer.blendMode(BLEND); // Reset blend mode

  // Draw the buffer onto the canvas
  image(buffer, 0, 0);

  fill(255, 255, 0, 120)
  textFont(font)
  textSize(30)
  text("THE BIRDS WILL", width / 4, height - 170)
  for (let i = 30; i < 101; i += 15) {
    text("SING AGAIN", width / 4 + 10 + i / 3, height - 175 + i)
  }

  fill(255, 0, 0, 120)
  textFont(font)
  textSize(30)
  text("THE BIRDS WILL", width / 4, height - 170)
  for (let i = 30; i < 101; i += 15) {
    text("SING AGAIN", width / 4 + 10 + i / 3, height - 175 + i)
  }



  fill("black")
  text("THE BIRDS WILL", width / 4 - 3, height - 170 - 3)
  for (let i = 30; i < 101; i += 15) {
    text("SING AGAIN", width / 4 + 10 + i / 3 - 3, height - 175 + i - 3)
  }
}

function addColorNoise(buffer, amount) {
  buffer.loadPixels();
  for (let i = 0; i < buffer.pixels.length; i += 4) {
    let rOffset = random(-amount, amount); // Random offset for red channel
    let gOffset = random(-amount, amount); // Random offset for green channel
    let bOffset = random(-amount, amount); // Random offset for blue channel
    buffer.pixels[i] += rOffset; // Red
    buffer.pixels[i + 1] += gOffset; // Green
    buffer.pixels[i + 2] += bOffset; // Blue
  }
  buffer.updatePixels();
}

function weightedRandom(items, weights) {
  var i;
  weights_ = weights.slice();

  for (i = 1; i < weights.length; i++)
    weights_[i] += weights_[i - 1];

  var random_ = Math.random() * weights_[weights_.length - 1];

  for (i = 0; i < weights_.length; i++)
    if (weights_[i] > random_)
      break;

  return items[i];
}


function keyPressed() {
  if (keyCode === ENTER) {
    redrawGrid = true; // Set redraw flag to true
    colorSampleWeights = [Math.random(25), 0, Math.random(25), Math.random(25)];
    cols = round(random(3, 50));
    rows = round(random(3, 50));
    redraw(); // Redraw the grid
  }
}
