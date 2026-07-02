let N = 200; // Number of Bezier curves
let attractor1;
let attractor2;

function setup() {
  createCanvas(500, 650); // Create a canvas of 500x600 pixels
  attractor1 = createVector(random(.1 * width, width - .1 * width), random(.1 * height, height - .1 * height)); // Attractor 1
  attractor2 = createVector(random(.1 * width, width - .1 * width), random(.1 * height, height - .1 * height)); // Attractor 2
  noLoop();
}

// Function to perform pinwheel tiling on the canvas
function tileSubstitute(w, h) {
  // Base case: Stop when the tile size is too small
  if (min(w, h) < 20) return;

  // Split the area into four triangles and rotate them to form a pinwheel
  // Get the center point
  let centerX = width / 2;
  let centerY = height / 2;

  // Define triangles
  let triangles = [
    // Top-left triangle
    { x: 0, y: 0, w: w / 2, h: h / 2, angle: 0 },
    // Top-right triangle
    { x: w / 2, y: 0, w: w / 2, h: h / 2, angle: HALF_PI },
    // Bottom-left triangle
    { x: 0, y: h / 2, w: w / 2, h: h / 2, angle: -HALF_PI },
    // Bottom-right triangle
    { x: w / 2, y: h / 2, w: w / 2, h: h / 2, angle: PI },
  ];

  // Store the image of the whole current canvas
  let canvasImg = get();

  // Apply the pinwheel transformation
  triangles.forEach((tri) => {
    // Extract the sub-image of each triangle
    let subImage = canvasImg.get(tri.x, tri.y, tri.w, tri.h);
    
    // Save current transformation state
    push();
    
    // Move to the center of the triangle's new position
    translate(tri.x + tri.w / 2, tri.y + tri.h / 2);
    
    // Rotate around the center of the triangle
    rotate(tri.angle);
    
    // Draw the rotated triangle image back onto the canvas
    imageMode(CENTER);
    image(subImage, 0, 0, tri.w, tri.h);
    
    // Restore previous transformation state
    pop();
  });

  // Recursively apply the transformation to each smaller triangle
  triangles.forEach((tri) => {
    push();
    translate(tri.x, tri.y);
    tileSubstitute(tri.w, tri.h);
    pop();
  });
}

function draw() {
  background(255); // Clear the canvas with a white background
  
  let spacing = (width*3) / (N + 1); // Calculate spacing between curves
  noFill();

  for (let i = 1; i <= N; i++) {
    let x = - width + i * spacing; // Calculate x position for each curve
    let x1 = x, y1 = 0; // Anchor point 1 at the top of the canvas
    let x4 = x, y4 = height; // Anchor point 2 at the bottom of the canvas

    let xy1 = createVector(x1, y1);
    let diffVec1 = p5.Vector.sub(attractor1, xy1)
    let magNorm1 = pow(diffVec1.mag() / width, .5);
    let xy2 = p5.Vector.add(xy1, diffVec1.mult(1 - magNorm1))
    
    
    let xy4 = createVector(x4, y4);
    let diffVec2 = p5.Vector.sub(attractor2, xy4)
    let magNorm2 = pow(diffVec2.mag() / width, 7);
    let xy3 = p5.Vector.add(xy4, diffVec2.mult(1 - magNorm2))

    strokeWeight(1)
    noFill();
    stroke(0,255,0);
    bezier(x1, y1, xy2.x, xy2.y, xy3.x, xy3.y, x4, y4);
    
    strokeWeight(1)
    stroke(255, 0, 0);
    bezier(x1 + 2, y1, xy2.x, xy2.y, xy3.x, xy3.y, x4 + 2, y4);
    
    strokeWeight(1)
    stroke(0, 0, 255);
    bezier(x1 + 4, y1, xy2.x, xy2.y, xy3.x, xy3.y, x4 + 4, y4);
    
    
  }
  
  tileSubstitute(width, height)
}
