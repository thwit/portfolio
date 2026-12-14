// Grid subdivision variables
let depth = 5;         // Maximum depth of subdivision
let minSize = 25;      // Minimum width/height of subdivisions
let margin = 10;       // Margin around each subdivision
let unitSize = 10;     // Width/height of subdivisions must be multiples of this

let spacing = 5

function setup() {
  createCanvas(600, 600);
  background(50)
  noLoop();
  stroke(255-100);

  // Start subdivision on the full canvas
  subdivide(15, 15, width-30, height-30, depth);
}


function drawRectWithLines(x, y, w, h) {
  if (w >= h) {
    // Wider than tall ? draw horizontal lines
    for (let i = y; i <= y + h; i += spacing) {
      line(x, i, x + w, i);
    }
  } else {
    // Taller than wide ? draw vertical lines
    for (let i = x; i <= x + w; i += spacing) {
      line(i, y, i, y + h);
    }
  }
}


// Recursive subdivision function
function subdivide(x, y, w, h, currentDepth) {
  // Draw rectangle with margin

  // Stop if we reach max depth or minimum size
  if (currentDepth <= 0 || w < minSize * 2 || h < minSize * 2) {
    drawRectWithLines(x + margin / 2, y + margin / 2, w - margin, h - margin);
    return;
  }

  let splitVertically = random() < 0.5;

  if (splitVertically && w >= minSize * 2) {
    // Ensure split is a multiple of unitSize
    let maxSplit = w - minSize;
    let split = floor(random(minSize, maxSplit) / unitSize) * unitSize;
    subdivide(x, y, split, h, currentDepth - 1);
    subdivide(x + split, y, w - split, h, currentDepth - 1);
  } else if (!splitVertically && h >= minSize * 2) {
    // Ensure split is a multiple of unitSize
    let maxSplit = h - minSize;
    let split = floor(random(minSize, maxSplit) / unitSize) * unitSize;
    subdivide(x, y, w, split, currentDepth - 1);
    subdivide(x, y + split, w, h - split, currentDepth - 1);
  }
}

function handDrawnRect(x, y, w, h, fillColor = 'white', strokeColor = 'black', roughness = 2) {
  push();
  noFill();
  stroke(strokeColor);
  strokeWeight(1.5);

  // Draw "rough" rectangle outline
  beginShape();
  for (let i = 0; i < 4; i++) {
    let nx, ny;
    switch (i) {
      case 0: nx = x + random(-roughness, roughness); ny = y + random(-roughness, roughness); break;
      case 1: nx = x + w + random(-roughness, roughness); ny = y + random(-roughness, roughness); break;
      case 2: nx = x + w + random(-roughness, roughness); ny = y + h + random(-roughness, roughness); break;
      case 3: nx = x + random(-roughness, roughness); ny = y + h + random(-roughness, roughness); break;
    }
    vertex(nx, ny);
  }
  endShape(CLOSE);

  // Fill rectangle with hand-drawn effect
  fill(fillColor);
  for (let i = y + 2; i < y + h; i += 2) {
    let startX = x + 2 + random(-roughness/2, roughness/2);
    let endX = x + w - 2 + random(-roughness/2, roughness/2);
    line(startX, i + random(-roughness/2, roughness/2), endX, i + random(-roughness/2, roughness/2));
  }

  pop();
}