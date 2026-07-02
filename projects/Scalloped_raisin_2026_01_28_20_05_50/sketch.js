let rectangles = [];
let colorsA = [];
let colorsB = [];

function setup() {
  createCanvas(350*1.25, 500*1.25);
  noLoop();
  // Push random rectangles and colors to the arrays
  for (let i = 0; i < 3; i++) {
    let w = random(25, width-100);
    let h = random(25, height-100);
    let x = random(width - w);
    let y = random(height - h);
    rectangles.push({x: x, y: y, w: w, h: h});

    let color_ = [random(50), random(255), random(255)];
    colorsA.push(color_);
    color_ = [random(50), random(255), random(255)];
    colorsB.push(color_);
  }
  
  
  background("#D6C0B3");
  stroke(50,50,50,200)
  noFill();
  drawRect(50, 50, width-100, height-100, spacing=6, spotted=true)
  drawRect(50-1, 50-2, width-100, height-100, spacing=6, spotted=true)
  
}

function drawFilledCircleWithSmallCircles(cx, cy, bigRadius, smallRadius) {
  let diameter = bigRadius * 2;
  for (let x = cx - bigRadius; x <= cx + bigRadius; x += smallRadius * 2.5) {
    for (let y = cy - bigRadius; y <= cy + bigRadius; y += smallRadius * 2.5) {
      if (dist(cx, cy, x, y) <= bigRadius) {
        ellipse(x, y, smallRadius * 2, smallRadius * 2);
      }
    }
  }
}


function drawRect(x, y, w, h, spacing=7, spotted=false) {
  let circleDiameter = spacing; // Diameter of the circle is equal to the spacing

  let cols = floor(w / spacing);
  let rows = floor(h / spacing);

  let offsetX = (w - (circleDiameter * cols)) / 2;
  let offsetY = (h - (circleDiameter * rows)) / 2;

  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      if (random() < 0.0025 && spotted) {
        continue;
      }
      let cx = x + offsetX + i * spacing;
      let cy = y + offsetY + j * spacing;

      cx += noise(frameCount * 0.05, cx * 0.01, cy * 0.01) * 4 - 2;
      cy += noise(frameCount * 0.05, cx * 0.01, cy * 0.01) * 4 - 2;

      circle(cx, cy, circleDiameter / 2);
    }
  }
}

function addTexture() {
  loadPixels();
  for (let x = 0; x < width*2; x++) {
    for (let y = 0; y < height*2; y++) {
      let index = (x + y * width*2) * 4;
      let r = pixels[index];
      let g = pixels[index + 1];
      let b = pixels[index + 2];
      let randOffset = 10;
      // Apply random offset to each color channel
      r += random(-randOffset, randOffset);
      g += random(-randOffset, randOffset);
      b += random(-randOffset, randOffset);
      
      // Ensure values stay within valid range
      pixels[index] = constrain(r, 0, 255);
      pixels[index + 1] = constrain(g, 0, 255);
      pixels[index + 2] = constrain(b, 0, 255);
    }
  }
  updatePixels();
}


function draw() {
  
  for (let i = 0; i < rectangles.length-1; i++) {
    push();
    let rectInfo = rectangles[i];
    
    
    rotate(random(-0.025, 0.025));
    translate(rectInfo.x, rectInfo.y);
    let colorA = colorsA[i];
    let colorB = colorsB[i];
    //randomSeed(i);
    stroke(colorA[0], colorA[1], colorA[2]);
    fill(colorB[0], colorB[1], colorB[2]);
    drawRect(0, 0, rectInfo.w, rectInfo.h, spacing=9);
    stroke(colorB[0], colorB[1], colorB[2]);
    fill(colorA[0], colorA[1], colorA[2]);
    drawRect(- 1, -2, rectInfo.w, rectInfo.h, spacing=9);
    pop();
  }
  
  let colorA = colorsA[2];
  let colorB = colorsB[2];
  let x = random(width / 3, 2 * width / 3);
  let y = random(height / 3, 2 * height / 3);
  rotate(random(-1, 0.125));
  translate(x, y);
  stroke(colorA[0], colorA[1], colorA[2], 30);
  stroke(200, 200, 200, 30);
  noFill();
  drawFilledCircleWithSmallCircles(0, 0, 500, 3)
  translate(1,25)
  //drawFilledCircleWithSmallCircles(0, 0, 500, 3)
  addTexture();
}
