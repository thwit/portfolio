
let x_points = [];
let y_points = [];
let colors = [];

let stroke_weight = 10;
  

function setup() {
  createCanvas(400, 600);
  colors = [ color("#1E3E62"),color("#CD5C08"), color("#0B192C"), color("#000000")];
  
  colors.forEach(function(c) {
    c.setAlpha(75)
  })
  
  for (let i = stroke_weight / 2; i < width + stroke_weight / 2; i += stroke_weight) {
    x_points.push(i);
  }
  
  for (let i = stroke_weight / 2; i < height + stroke_weight / 2; i += stroke_weight) {
    y_points.push(i);
  }
  background(0,50,0);
  
  frameRate(5)
}

function texturedLine(x1, y1, x2, y2, detail = stroke_weight-3, spread = 1) {
  // Calculate the distance between start and end points
  let distance = dist(x1, y1, x2, y2);
  
  // Determine the number of circles along the line
  let numCircles = distance * 4;  // Adjust multiplier for density

  for (let i = 0; i < numCircles; i++) {
    // Calculate a position along the line
    let t = i / numCircles;
    let x = lerp(x1, x2, t);
    let y = lerp(y1, y2, t);
    
    // Add random offset for a textured appearance
    let offsetX = random(-spread, spread);
    let offsetY = random(-spread, spread);
    
    // Draw small circles at offset positions
    circle(x + offsetX, y + offsetY, detail);  // `detail` controls circle size
  }
}



function draw() {
  
  if ((x_points.length == 0) && (y_points.length == 0)) {
    noLoop();
  }
  
  
  strokeWeight(1);
  noFill()
  
  if ((random() < 0.5) && (x_points.length > 0)) {
    stroke(colors[floor(random(colors.length))]);
    let randomIndex = floor(random(x_points.length));  // Get a random index
    for (let i=0; i<min(x_points.length, int(random(15, 30))); i++) {
      let randomX = x_points.splice(randomIndex, 1)[0];
      texturedLine(randomX, 0, randomX, height);
    }
  }
  else if (y_points.length > 0) {
    stroke(colors[floor(random(colors.length))]);
    
    let randomIndex = floor(random(y_points.length));  // Get a random index
    for (let i=0; i<min(y_points.length, int(random(15, 30))); i++) {
      let randomY = y_points.splice(randomIndex, 1)[0];
      texturedLine(0, randomY, width, randomY);
    }
  }
  
  
  
  
  
  
  
}











