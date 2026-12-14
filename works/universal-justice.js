function setup() {
  createCanvas(600, 600);
  noLoop();
}

function draw() {
  let colors = [color(15, 121, 200), color(0, 222, 140), color(240, 240, 115)];
  background(255);
  //noStroke();
  strokeWeight(13);

  let cols = 3; // Number of columns in the grid
  let rows = 2; // Number of rows in the grid
  let cellWidth = width / cols;
  let cellHeight = height / rows;

  // Create an array of grid positions
  let positions = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      positions.push({
        x: col * cellWidth + cellWidth / 2,
        y: row * cellHeight + cellHeight / 2,
        color: (0),
        color_fill: (colors[(row * cols + col) % colors.length])
      });
    }
  }

  // Shuffle the positions array to randomize the drawing order
  shuffle(positions, true);

  // Draw blobs at the shuffled positions
  for (let i = 0; i < positions.length; i++) {
    stroke(positions[i].color);
    fill(positions[i].color_fill);
    drawBlob(positions[i].x, positions[i].y, random(50, 350), random(5, 12));
  }
  
  
  
  fill(230,0,0)
  //circle(width/2, height/3, width * 0.66)
  
}

// Function to draw a blob
function drawBlob(x, y, radius, pointCount) {
  let vertices = [];
  
  // Generate all vertices
  for (let i = 0; i < pointCount; i++) {
    // Angle for each point
    let angle = TWO_PI / pointCount * i;
    
    // Random variation for radius
    let r = radius + random(-60, 60);
    
    // x and y position for each vertex
    let xPos = x + cos(angle) * r;
    let yPos = y + sin(angle) * r;
    
    // Store vertices in an array
    vertices.push([xPos, yPos]);
  }
  
  // Add the first two vertices at the end to ensure smooth curves
  vertices.push(vertices[0], vertices[1], vertices[2]);

  // Begin drawing the shape
  beginShape();
  
  // Draw the shape using curveVertex
  for (let v of vertices) {
    vertex(v[0], v[1]);
  }
  
  endShape();
}