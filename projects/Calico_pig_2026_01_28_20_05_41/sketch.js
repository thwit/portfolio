let circles = [];
let minRadius = 1;
let maxRadius = 25;
let totalCircles = 5000;
let createCircleAttempts = 500;

function createCircle() {
  let newCircle;
  let circleSafeToDraw = false;

  for (let i = 0; i < createCircleAttempts; i++) {
    let x = random(-width / 2, width / 2);
    let y = random(-height / 2, height / 2);
    let z = random(0,20); // z value for depth, ranging from -500 to 500

    let radius = random(minRadius, maxRadius);
    newCircle = {
      x: x,
      y: y,
      z: z,
      radius: radius,
    };

    let margin = 50;
    if (
      (x - radius < -width / 2 + margin) |
      (y - radius < -height / 2 + margin) |
      (x + radius > width / 2 - margin) |
      (y + radius > height / 2 - margin)
    ) {
      continue;
    }

    if (circleHaveACollision(newCircle)) {
      continue;
    } else {
      circleSafeToDraw = true;
      break;
    }
  }

  if (!circleSafeToDraw) return;

  // Grow the circle until it hits another circle or reaches its max size.
  for (newCircle.radius; newCircle.radius < maxRadius; newCircle.radius += 1) {
    if (circleHaveACollision(newCircle)) {
      newCircle.radius -= 1;
      break;
    }
  }

  circles.push(newCircle);
  
  //if (noise(newCircle.x * 0.025, newCircle.y * 0.025) < 0.45) {
   // return;
  //}

  noFill();
  push();
  strokeWeight(1.5)
  stroke(0, 0, 0, 125);
  translate(newCircle.x, newCircle.y, newCircle.z);
  ellipse(0, 0, newCircle.radius * 2, newCircle.radius * 2); // 3D ellipse

  pop();

  stroke(0, 255, 0, 125);
  push();
  translate(newCircle.x, newCircle.y, newCircle.z - random(0,2));
  ellipse(0, 0, newCircle.radius * 2, newCircle.radius * 2);
  pop();

  stroke(0, 0, 255, 125);
  push();
  translate(newCircle.x, newCircle.y, newCircle.z - random(0,4));
  ellipse(0, 0, newCircle.radius * 2, newCircle.radius * 2);
  pop();
}

function circleHaveACollision(circle) {
  for (let i = 0; i < circles.length; i++) {
    let otherCircle = circles[i];
    let maxDist = circle.radius + otherCircle.radius;
    let x = circle.x - otherCircle.x;
    let y = circle.y - otherCircle.y;
    let z = circle.z - otherCircle.z;

    if (maxDist >= Math.sqrt(x ** 2 + y ** 2)) {
      return true;
    }
  }
  return false;
}

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL); // Use WEBGL for 3D rendering
  background(color("#FFF4EA"));
  // Move the camera slightly back so we can see more depth
  camera(0, 0, height-height/3, 0, 0, 0, 0, 1, 0);
  smooth(8)
  //ortho()

  // Create the circles
  for (let i = 0; i < totalCircles; i++) {
    createCircle();
  }
}
