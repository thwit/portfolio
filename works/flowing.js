// Flow field with Perlin noise and oriented rectangles

let xScale = .001;
let yScale = 1.0005;
let colors;
let stepSize = 5
let circleSize = stepSize * 1;
let randomness = .25;

function setup() {
  createCanvas(1200, 1200);
  cols = floor(width / scale);
  rows = floor(height / scale);
  rectMode(CENTER);
  noStroke();
  colors = [
    color(53, 34, 8),
    color(196, 209, 166),
    color(247, 179, 43),
    color(186, 166, 188),
    color(45, 30, 47),
  ];
  noLoop()
}

function draw() {
  background(250, 240, 200);
  colors = shuffle(colors)
  noStroke()
  c = colors.pop()
  c.setAlpha(255)
  fill(0,200,0,125)
  fill(0,0,0,125)
  // fill(c)
  for (let x = 0; x < width; x += stepSize) {
    for (let y = 0; y < height; y += stepSize) {
      let n1 = noise(x * 0.01 * random(-.95, .95), y * 0.05 * random(-.95, .95));
      let n2 = noise(x * 0.01 + n1 * 5, y * 0.005 + n1 * 5);
      let n3 = noise(x * 0.01 + n2 * 3, y * 0.005 + n2 * n1 * 3, noise(n2*x*0.1));
      n = map(n3, 0.25, 0.75, 0.5, 1)
      circle(x-2 + random(-randomness,randomness), y-1 + random(-randomness,randomness), n * circleSize)

    }
  }

  c = colors.pop()
  c.setAlpha(200)
  fill(255,0,0,125)
  // fill(c)
  noiseSeed(int(random(100000)))
  for (let x = 0; x < width; x += stepSize) {
    for (let y = 0; y < height; y += stepSize) {
      let n1 = noise(x * 0.001 * random(-.95, .95), y * 0.05 * random(-.95, .95));
      let n2 = noise(x * 0.001 + n1 * 5, y * 0.005 + n1 * 10);
      let n3 = noise(x * 0.01 + n2 * 3, y * 0.0005 + n2 * n1 * 3, noise(n2*x*0.01));
      n = map(n3, 0.25, 0.75, 0.5, 1)
      circle(x+ random(-randomness,randomness), y + random(-randomness,randomness), n * circleSize)


    }
  }
  c = colors.pop()
  c.setAlpha(100)
  fill(0,0,100,125)
  // fill(c)
  // noiseSeed(int(random(100000)))
  for (let x = 0; x < width; x += stepSize) {
    for (let y = 0; y < height; y += stepSize) {
      let n1 = noise(x * 0.01 * random(-.95, .95), y * 0.05 * random(-.95, .95));
      let n2 = noise(x * 0.01 + n1 * 15, y * 0.005 + n1 * 5);
      let n3 = noise(x * 0.01 + n2 * 3, y * 0.005 + n2 * n1 * 3, noise(n2*x*0.1));
      n = map(n3, 0.25, 0.75, 0.5, 1)
      circle(x+2 + random(-randomness,randomness), y+1+ random(-randomness,randomness), n * circleSize)


    }
  }
}