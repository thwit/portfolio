let blueColor;
let redColor;
let cellSize = 50;  // size of each square cell
let margin = 10;     // margin between cells

function setup() {
  createCanvas(500*2, 650*2);
  noLoop();
  blueColor = color(6, 93, 171);
  redColor = color(225, 96, 54);
}

function isInMargin(x, y) {
  // Check if x or y is in a margin area
  if (x < margin || y < margin) return true;
  
  let xInCycle = (x - margin) % (cellSize + margin);
  let yInCycle = (y - margin) % (cellSize + margin);
  
  return xInCycle >= cellSize || yInCycle >= cellSize;
}

function draw() {
  background(244, 247, 245);
  
  let coords = [];
  
  // Iterate over all pixels
  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) {
      let noiseX = x * 0.003;
      let noiseY = y * 0.01;
      let amt = constrain(noise(noiseX, noiseY * sin(noiseX*random()*noiseY)), 0.25, 0.75, 0, 1);
      
      // Swap colors if in margin
      let c;
      if (isInMargin(x, y)) {
        c = lerpColor(redColor, blueColor, amt + random(-.1,.1));  // Swapped
      } else {
        c = lerpColor(blueColor, redColor, amt + random(-.1,.1));  // Normal
      }
      
      coords.push([x, y, c]);
    }
  }
  
  // Draw all points
  for (let i = 0; i < coords.length; i++) {
    let x = coords[i][0];
    let y = coords[i][1];
    let c = coords[i][2];
    stroke(c);
    point(x, y);
  }
}