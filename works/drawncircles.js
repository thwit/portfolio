function setup() {
  createCanvas(600, 600, WEBGL);
  pixelDensity(1)
  frameRate(8);
}

let counter = 0;

function draw() {
  background(255);

  if (frameCount % 2 == 0) {
    counter++;
  }

  let cols = 10;
  let rows = 10;

  let cellW = width / cols;
  let cellH = height / rows;
  let diameter = 33;

  let total = (rows - 2) * (cols - 2);
  let active = counter % total;

  let i = 0;
  for (let y = 1; y < rows - 1; y++) {
    for (let x = 1; x < cols - 1; x++) {
      let cx = x * cellW + cellW / 2;
      let cy = y * cellH + cellH / 2;
      let o = 0.0825 * diameter;

      stroke(0);
      strokeWeight(random(0.75, 1.25));

      // circular distance
      let d = abs(i - active);
      d = min(d, total - d);

      if (d <= total/2-2) {
        fill(random(25, 75));
        stroke(20)
        strokeWeight(2)
      } else {
        noFill();
      }

      push();
      translate(-width/2, -height/2)
      translate(
        cx + random(-1, 1),
        cy + random(-1, 1))
      rotate(random(-PI, PI))

      ellipse(
        0,
        0,
        diameter + random(-o, o),
        diameter + random(-o, o)
      );
      pop()

      i++;
    }
  }

  for (let k=0; k<5000; k++) {
    strokeWeight(1)
    stroke(0, 3)
    noFill()
    circle(random(-width, width*2), random(-height, height*2), random(width, width*2))
  }
}
