const CELLSIZE = 30;
const COLS = 15;
const ROWS = 20;

function setup() {
  createCanvas(COLS * CELLSIZE, ROWS * CELLSIZE);
  noLoop();
  noStroke();
}

function draw() {
  background(30, 30, 40); // sky color

  const building = generateBuildingMask(COLS, ROWS);
  
  // Draw each cell
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      drawInCell(c, r, () => {
        const cell = building[r][c];
        if (!cell) return; // skip empty space

        // wall base
        fill(random(80, 110));
        rect(0, 0, CELLSIZE, CELLSIZE);

        // some darker edges for texture
        fill(0, random(10, 40));
        rect(0, CELLSIZE - 3, CELLSIZE, 3);

        // 10% chance for a lit orange window
        if (random() < 0.1) {
          fill(255, 100, 0);
          rect(CELLSIZE * 0.2, CELLSIZE * 0.3, CELLSIZE * 0.6, CELLSIZE * 0.4);
        }
      });
    }
  }

  // Simple rooftop
  fill(20);
  rect(0, 0, width, CELLSIZE / 2);
}


/**
 * Procedurally generates a building-like mask of true/false cells.
 * The mask controls which parts of the grid are "building mass".
 */
function generateBuildingMask(cols, rows) {
  let mask = Array.from({ length: rows }, () => Array(cols).fill(false));

  // Define a rough central core
  let center = floor(cols / 2);
  let width = floor(random(4, 6));

  for (let r = rows - 1; r >= 5; r--) {
    // Add variation as you go up (terraces)
    let offset = floor(map(noise(r * 0.15), 0, 1, -3, 3));
    let left = constrain(center - width + offset, 0, cols - 1);
    let right = constrain(center + width + offset, 0, cols - 1);

    for (let c = left; c <= right; c++) {
      mask[r][c] = true;
    }

    // Randomly shrink width as we go up to taper the building
    if (random() < 0.4 && width > 2) width -= 1;
  }

  return mask;
}

/**
 * drawInCell(col, row, fn)
 * Translates to the cell origin and ensures drawing stays inside that cell.
 */
function drawInCell(col, row, fn) {
  push();
  translate(col * CELLSIZE, row * CELLSIZE);

  const ctx = drawingContext;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, CELLSIZE, CELLSIZE);
  ctx.clip();

  fn();

  ctx.restore();
  pop();
}
