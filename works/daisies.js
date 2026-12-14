// ====== Configuration ======
const N = 5;   // number of columns
const M = 8;   // number of rows
const margin = 80; // outer margin in pixels
let ballpointColor;
let colors;

function setup() {
  createCanvas(500, 800);
  // noLoop(); // draw once
  ballpointColor = [6, 93, 171];

  colors = [
    // color(53, 34, 8),
    color(196, 209, 166),
    color(247, 179, 43),
    color(186, 166, 188),
    // color(45, 30, 47),
  ];
}

function draw() {
  background(250, 240, 200);
  fill(240)

  // Compute available drawing area
  const availableWidth = width - 2 * margin;
  const availableHeight = height - 2 * margin;

  // Cell spacing
  const cellWidth = availableWidth / N;
  const cellHeight = availableHeight / M;

  // Circle diameter fits inside each cell
  const diameter = min(cellWidth, cellHeight) * 0.3;

  // Draw grid
  let coords = []
  for (let row = -2; row < M + 3; row++) {
    for (let col = -2; col < N + 3; col++) {
      const x = margin + col * cellWidth + cellWidth / 2 + randomGaussian(0, 3);
      const y = margin + row * cellHeight + cellHeight / 2 + randomGaussian(0, 3);
      coords.push([x, y])
    }
  }

  for (let i = 0; i < coords.length; i++) {
    let x = coords[i][0]
    let y = coords[i][1]

    let n_petals = int(random(20, 26))
    flower(
      x,
      y,
      n_petals,
      randomGaussian(25, 2),
      7,
      randomGaussian(40, 2),
      ballpointColor,
      [246, 233, 13],
      [250, 241, 241]
    )
  }
  // addNoise()
}

function oblongForm(x, y, length, width, angle) {
  push();

  // Move to origin point
  translate(x, y);
  rotate(int(angle));

  // Move to the center of the ellipse
  const cx = length / 2;
  const cy = 0;

  ellipse(cx, cy, length, width);

  pop();
}


function flower(x, y, n_petals, disc_radius, petal_width, petal_length, stroke_color, disc_color, petal_color) {
  stroke_color = color(stroke_color[0], stroke_color[1], stroke_color[2])
  disc_color = color(disc_color[0], disc_color[1], disc_color[2])
  petal_color = color(petal_color[0], petal_color[1], petal_color[2])

  shuffledColors = shuffle(colors)
  disc_color = shuffledColors.pop()
  petal_color = shuffledColors.pop()
  stroke_color.setAlpha(randomGaussian(200, 20))
  stroke(stroke_color)
  strokeWeight(random(1.7, 2.3))
  angles = []
  initial_angle = random(-PI, PI)
  for (let angle = initial_angle; angle < TWO_PI + initial_angle; angle += TWO_PI / n_petals) {
    angles.push(angle)
  }

  angles = shuffle(angles)
  for (let angle in angles) {
    stroke(ballpointColor);
    fill(red(petal_color) + random(-10, 10), green(petal_color) + random(-10, 10), blue(petal_color) + random(-10, 10))
    oblongForm(x, y, randomGaussian(petal_length, 2), randomGaussian(petal_width, 1), angle)
  }

  fill(red(disc_color) + random(-10, 10), green(disc_color) + random(-10, 10), blue(disc_color) + random(-10, 10))
  circle(x + randomGaussian(0, 1), y + randomGaussian(0, 1), disc_radius);
}



function addNoise() {
  for (let i = 0; i < 25000; i++) {
    stroke(0, 2)
    noFill()
    strokeWeight(.5)
    circle(random(-width, width * 2), random(-height, height * 2), random(250, 700))
  }
}