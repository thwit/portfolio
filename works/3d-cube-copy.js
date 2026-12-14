let RS;

function setup() {
  createCanvas(800, 800, WEBGL);
  frameRate(60);
  setAttributes('alpha', false);
  ortho();
  camera(0, 0, height * 1.15 / tan(PI/6), 0, 0, 0, 0, 1, 0)
  RS = int(random(10000));
}

function keyPressed() {
  if (key == 'r') {
    RS = int(random(10000))
  }
}

function draw() {
  background(240);
  
  //rotateX(HALF_PI * 0.33)
  //rotateY(HALF_PI * 0.5)
  
  orbitControl();
  stroke(0);
  strokeWeight(2);
  noFill();
  
  // Call the sketchRect function to draw the outlined box
  randomSeed(RS);
  for (let i=5; i>0; i-=1) {
    for (let j=5-i; j<5; j+=1) {
      for (let k=0; k<1; k+=1) {
        push();
        translate(- width / 2 + width / 10, - height / 2 + width / 10, 0);
        translate(width / 5 * i, height / 5 * j, -150 * k*3);


        sketchRect(150, 150, 1500, 5, 0.05, 0, 2);
        if (random() < 10.5) {
          fill(240, 150);
          noStroke();
          box(150, 150, 1500);
        }
        pop();
        if (j != 5-i) {
          continue;
        }
        push();
        translate(- width / 2 + width / 10, - height / 2 + width / 10, 0);
        translate(width / 5 * i, height / 5 * (j-1), random(-750, 750));


        sketchRect(150, 150, 150, 5, 0.05, 0, 2);
        if (random() < 10.5) {
          fill(random(255), random(255), random(255), 150);
          noStroke();
          box(150, 150, 150);
        }
        pop();
      }
    }
  }

}

function sketchRect(w, h, d, rw, overshootRatio, undershoot, n) {
  for (let i=0; i<n; i++) {
    sketchRect_(w, h, d, rw, overshootRatio, undershoot);
  }
}



function sketchRect_(w, h, d, rw, overshootRatio, undershoot) {
  // Set half dimensions for convenience
  const halfW = w / 2;
  const halfH = h / 2;
  const halfD = d / 2;
  const or = overshootRatio;
  const ur = or * undershoot;

  // Draw the box outline using individual lines
  const vecs = [
    createVector(-halfW + w * random(-or, or * ur), -halfH, -halfD),
    createVector(halfW + w * random(-or * ur, or), -halfH, -halfD),
    
    createVector(halfW, -halfH + h * random(-or, or * ur), -halfD),
    createVector(halfW, halfH + h * random(-or * ur, or), -halfD),
    
    createVector(halfW + w * random(-or * ur, or), halfH, -halfD),
    createVector(-halfW + w * random(-or, or * ur), halfH, -halfD),
    
    createVector(-halfW, halfH + h * random(-or * ur, or), -halfD),
    createVector(-halfW, -halfH + h * random(-or, or * ur), -halfD),

    createVector(-halfW, -halfH, -halfD + d * random(-or, or * ur)),
    createVector(-halfW, -halfH, halfD + d * random(-or * ur, or)),
    
    createVector(halfW, -halfH, -halfD + d * random(-or, or * ur)),
    createVector(halfW, -halfH, halfD + d * random(-or * ur, or)),
    
    createVector(halfW, halfH, -halfD + d * random(-or, or * ur)),
    createVector(halfW, halfH, halfD + d * random(-or * ur, or)),
    
    createVector(-halfW, halfH, -halfD + d * random(-or, or * ur)),
    createVector(-halfW, halfH, halfD + d * random(-or * ur, or)),
    

    createVector(-halfW + w * random(-or, or * ur), -halfH, halfD),
    createVector(halfW + w * random(-or * ur, or), -halfH, halfD),
    
    createVector(halfW, -halfH + h * random(-or, or * ur), halfD),
    createVector(halfW, halfH + h * random(-or * ur, or), halfD),
    
    createVector(halfW + w * random(-or * ur, or), halfH, halfD),
    createVector(-halfW + w * random(-or, or * ur), halfH, halfD),
    
    createVector(-halfW, halfH + h * random(-or * ur, or), halfD),
    createVector(-halfW, -halfH + h * random(-or, or * ur), halfD)]
  
  for (let i = 0; i < vecs.length-1; i+=2) {
    line(vecs[i].x + random(-rw, rw), vecs[i].y + random(-rw, rw), vecs[i].z + random(-rw, rw), vecs[i+1].x + random(-rw, rw), vecs[i+1].y + random(-rw, rw), vecs[i+1].z + random(-rw, rw))
  }
}
