
// Configuration - ADJUST THESE
let cols = 6;
let rows = 9;
let cellSize = 33;  // Size of each square cell
let strokeWeight = 1; // Stroke thickness
let strokeColor;      // Stroke color

let marginX;  // Auto-calculated horizontal margin
let marginY;  // Auto-calculated vertical margin
let pg;       // offscreen WEBGL buffer

function setup() {
  createCanvas(300, 400); // main canvas (2D)
  
  // Calculate margins to evenly distribute cells
  marginX = (width - cols * cellSize) / (cols + 1);
  marginY = (height - rows * cellSize) / (rows + 1);
  
  console.log(`Grid: ${cols} cols ? ${rows} rows`);
  console.log(`Cell size: ${cellSize}px`);
  console.log(`Margins: X=${marginX.toFixed(2)}px, Y=${marginY.toFixed(2)}px`);
  
  // Offscreen WEBGL canvas
  pg = createGraphics(width, height, WEBGL);
  pg.background(220, 217, 170);
  pg.pixelDensity(1);
  frameRate(3);
  
  strokeColor = color(0); // White stroke
}

function draw() {
  drawToBuffer();
  image(pg, 0, 0); // draw buffer onto main canvas
}

function drawToBuffer() {
  pg.background(56, 23, 86);
  pg.loadPixels();
  pg.colorMode(HSB, 360, 100, 100);
  
  let c1 = pg.color(255, 255, 0);
  let c2 = pg.color(0, 255, 255);
  
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      // Calculate cell position with auto-calculated margins
      let x0 = marginX * (i + 1) + i * cellSize;
      let y0 = marginY * (j + 1) + j * cellSize;
      
      let xOffset = i * 100;
      let yOffset = j * 100;
      
      for (let x = 0; x < cellSize; x+= 1) {
        for (let y = 0; y < cellSize; y+= 1) {
          let sx = x0 + x;
          let sy = y0 + y;
          
          let nx = (x + xOffset) * 0.005;
          let ny = (y + yOffset) * 0.005;
          let amt = noise(nx, ny, frameCount * 0.5);
          
          let c = pg.lerpColor(c1, c2, amt);
          let r = pg.red(c);
          let g = pg.green(c);
          let b = pg.blue(c);
          
          // Convert to pixel index
          let index = 4 * (Math.floor(sy) * width + Math.floor(sx));
          pg.pixels[index] = r;
          pg.pixels[index + 1] = g;
          pg.pixels[index + 2] = b;
          pg.pixels[index + 3] = 255;
        }
      }
    }
  }
  
  pg.updatePixels();
  
  // Draw strokes around each cell
  pg.push();
  // Convert from WEBGL center coordinates to top-left
  pg.translate(-width / 2, -height / 2);
  pg.noFill();
  pg.stroke(strokeColor);
  pg.strokeWeight(strokeWeight);
  
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      let x0 = marginX * (i + 1) + i * cellSize;
      let y0 = marginY * (j + 1) + j * cellSize;
      
      pg.rect(x0, y0, cellSize, cellSize);
    }
  }
  pg.pop();
}