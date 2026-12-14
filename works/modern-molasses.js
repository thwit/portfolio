function getSortedDivisors(num1, num2) {
  // Function to get common divisors of two numbers
  function getCommonDivisors(n1, n2) {
    const divisors = [];
    const limit = Math.min(n1, n2);
    for (let i = 1; i <= limit; i++) {
      if (n1 % i === 0 && n2 % i === 0) {
        divisors.push(i);
      }
    }
    return divisors.sort((a, b) => b - a); // Sort in descending order
  }

  // Get common divisors for both numbers
  const commonDivisors = getCommonDivisors(num1, num2);

  return commonDivisors;
}
let slider;

function setup() {
  let cnv = createCanvas(500, 500);
  noLoop();
  button = createImg('reload.png');
  button.mousePressed(draw);
  slider = createSlider(0, 8, 2);
  slider.input(draw)
}

function draw() {
  background(170, 170, 150);
  noFill();
  noStroke();
  fill(0);
  strokeWeight(1);
  noiseSeed(int(random(10000)));

  let wpad = 0;
  let hpad = 0;
  let size = getSortedDivisors(width - wpad * 2, height - hpad * 2)[slider.value()];

  let d = size;
  push();
  translate(wpad, hpad);
  for (let i = 0; i < (width - wpad * 2) / size; i++) {
    for (let j = 0; j < (height - hpad * 2) / size; j++) {
      let r1 = color(0);
      let r2 = color(0);
      if ((noise(i*0.15, j*0.15) + 0.125 * random(-1, 1)) < 0.5) {
        r1 = color("#850000");
        r2 = color("#ABC9FF")
      } else {
        r2 = color("#850000");
        r1 = color("#ABC9FF")
      }
      fill(r1);
      rectMode(CENTER);
      rect(i * size + size / 2, j * size + size / 2, d, d)
      rectMode(CORNER);
      fill(r2);

      if (noise(i*0.15, j*0.15) < 0.5) {
        let r1 = random();
        let r2 = int(random(4));
        if (r1 < 0.5 && r2 <= 2 || r2 == 0) {
          arc(i * size + size / 2, j * size, d, d, 0, PI);
        }
        else if (r1 >= 0.5 && r2 <= 2) {
          arc(i * size + size / 2, j * size + size / 2, d, d, PI, 0);
        }

        if (r1 < 0.5 && r2 >= 1 || r2 == 3) {
          arc(i * size + size / 2, j * size + size, d, d, PI, 0);
        }
        else if (r1 >= 0.5 && r2 >= 1) {
          arc(i * size + size / 2, j * size + size / 2, d, d, 0, PI);
        }
      } else {
        let r1 = random();
        let r2 = int(random(4));
        if (r1 < 0.5 && r2 <= 2 || r2 == 0) {
          arc(i * size, j * size + size / 2, d, d, PI + HALF_PI, HALF_PI);
        }
        else if (r1 >= 0.5 && r2 <= 2) {
          arc(i * size + size / 2, j * size + size / 2, d, d, HALF_PI, PI + HALF_PI);
        }

        if (r1 < 0.5 && r2 >= 1 || r2 == 3) {
          arc(i * size + size, j * size + size / 2, d, d, HALF_PI, PI + HALF_PI);
        }
        else if (r1 >= 0.5 && r2 >= 1) {
          arc(i * size + size / 2, j * size + size / 2, d, d, PI + HALF_PI, HALF_PI);
        }
      }
    }
  }
  pop();
}
