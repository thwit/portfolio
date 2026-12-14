let numCols, numRows;
let margin = 50;
let rectWidth, rectHeight;

function setup() {
  createCanvas(600, 800);
  numCols = 3; // Define the number of columns
  numRows = 5; // Define the number of rows
  calculateRectSize();
  noLoop();
  background(240);
}

function calculateRectSize() {
  rectWidth = (width - (numCols + 1) * margin) / numCols;
  rectHeight = (height - (numRows + 1) * margin) / numRows;
}

function sketchRect_(x, y, w, h) {
  wmarg = w / 10;
  hmarg = h / 10;
  undershootRatio = 1;
  
  
  line(x + random(- wmarg, wmarg / undershootRatio), y, x + w + random(-wmarg / undershootRatio, wmarg), y);
  line(x + random(- wmarg, wmarg / undershootRatio), y + h, x + w + random(-wmarg / undershootRatio, wmarg), y + h);
  line(x, y + random(- hmarg, hmarg / undershootRatio), x, y + h + random(- hmarg / undershootRatio, hmarg));
  line(x + w, y + random(- hmarg / 2, hmarg / undershootRatio), x + w, y + h + random(- hmarg / undershootRatio, hmarg));
}

function sketchRect(x, y, w, h, rweight, n) {
  for (let i=0; i<n; i++) {
    sketchRect_(x + random(-rweight, rweight),
               y + random(-rweight, rweight),
               w + random(-rweight, rweight),
               h + random(-rweight, rweight));
  }
}

function fillRect(x, y, w, h, rweight, n, r, g, b) {
  for (let i=0; i<n; i++) {
    
    fill(r, g, b, 255 - (i) * 255 / (i+2));
    push();
    w_ = w + random(-rweight, rweight);
    h_ = h + random(-rweight, rweight);
    
    translate(x + w_ / 2 + random(-rweight, rweight), y + h_ / 2 + random(-rweight, rweight));
    rotate(random(-0.025, 0.025));
    rect(- w_ / 2, - h_ / 2, w_, h_);
    pop();
  }
}


function sketchCircle(x, y, r, rweight, n) {
  //rweight = 0.5;
  r = r / 2;
  beginShape();
  for (let i = 0; i < n * 360; i += int(random(2, 15))) {
    let angle = radians(i);
    let radius = r + random(-rweight, rweight); // Vary the radius for sketchy effect
    let sketchyX = x + radius * cos(angle) + random(-rweight, rweight);
    let sketchyY = y + radius * sin(angle) + random(-rweight, rweight);
    vertex(sketchyX, sketchyY);
  }
  endShape();
}

function fillCircle(x, y, radius, rweight, n, r, g, b) {
  for (let i=0; i<n; i++) {
    
    fill(r, g, b, 255 - (i) * 255 / (i+2));
    noStroke();
    sketchCircle(x + random(-rweight, rweight), y + random(-rweight, rweight), radius + random(-rweight, rweight), rweight, n);
  }
}

function draw() {
  rweight = 3;
  rweightfill = 15;
  
  colors = [[240, 100, 125], [50, 100, 200]];
  for (let i = 0; i < numCols; i++) {
    for (let j = 0; j < numRows; j++) {
      let x = margin + i * (rectWidth + margin);
      let y = margin + j * (rectHeight + margin);
    
      w = random(width / 5, width / 2);
      h = random(height / 5, height / 2);

      w = rectWidth;
      h = rectHeight;


      noStroke();
      if (random() < 0.5) {
        if (random(1) < 1/3) {
          fillRect(x, y, w, h, rweightfill, 3, ...colors[int(random(2))]);
        }
        stroke(50, random(50, 100));
        strokeWeight(1);
        sketchRect(x, y, w, h, rweight, random(3, 5.5));
      } 
      else {
        r = rectWidth;
        fillCircle(x + r / 2, y + r / 2, r, 1, 3, ...colors[int(random(2))])
        noFill();
        stroke(50);
        sketchCircle(x + r / 2, y + r / 2, r, 1.5, random(0.75, 3.75));
        
      }
    }
  }
}