
let w;
let h;


function setup() {
  createCanvas(400, 400);
  w = width / 3 * 2;
  h = height / 4 * 3;
  h_ = h + w / 8;
  noLoop();
}

function drawBlob() {
  h = w;
  x = 0;
  y = height - h;
  y=w/4;
  rect(x, y-1, w, h)
  
  circle(x+w/4, y, w / 2);
  
  beginShape();
  vertex(x+w/3-1, y);
  vertex(x+w/3-1, y-63.25);
  vertex(x+w-9, y-10);
  vertex(x+w-9, y);
  endShape(CLOSE);
  
  circle(x+w-10, y, 20)
}

let baseColors = [
  [30, 49, 39], // cobalt blue
  [249, 250, 215], // sage green
  [168, 181, 151], // dark red
  [70, 94, 73]
];

function draw() {
  background(0);
  noStroke();
  
  let N = 5;
  col = 3;
  r = baseColors[col][0];
  g = baseColors[col][1];
  b = baseColors[col][2];
  

  
  for (let i = 0; i <= N; i++) {
    
    
    
    r = baseColors[(i+1) % 2][0];
    g = baseColors[(i+1) % 2][1];
    b = baseColors[(i+1) % 2][2];

    fill(r + random(-20, 20), g + random(-20, 20), b + random(-20, 20));
    scl = 1 / N * (N - i);
    
    push();
    if (i % 2 == 0) {
      translate(w / 4, height-h_ * scl);
      translate(w / (N*2) * i, 0);
    
    } else {
      scale(-1,1);
      translate(-w, 0);
      translate(-w / 4, height-h_ * scl);
      translate(w / (N*2) * i, 0);
    }
    scale(scl);
    drawBlob();
    pop();
  }
  
  addColorNoise(15);
}



function addColorNoise(amount) {
 loadPixels();
  for (let i = 0; i < pixels.length; i += 4) {
    let rOffset = random(-amount, amount); // Random offset for red channel
    let gOffset = random(-amount, amount); // Random offset for green channel
    let bOffset = random(-amount, amount); // Random offset for blue channel
    pixels[i] += rOffset; // Red
    pixels[i + 1] += gOffset; // Green
    pixels[i + 2] += bOffset; // Blue
    
    if (random() < 0.05) {
      
      pixels[i] = 50; // Red
      pixels[i + 1] = 50; // Green
      pixels[i + 2] = 50; // Blue
    }
  }
  updatePixels();
}