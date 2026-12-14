let colors;
let margin = 50;

function setup() {
  createCanvas(1200, 1200);
  background(254, 241, 216);

  colors = [
    color(53, 34, 8),
    color(196, 209, 166),
    color(247, 179, 43),
    color(186, 166, 188),
    color(45, 30, 47)
  ];

  noLoop()
}


function draw() {
  colors = shuffle(colors)
  let yStep = random(.1, 4)
  noStroke()
  for (let y = margin; y < height - margin; y += yStep) {
    if (random() < 0.05) {
      yStep = int(random(.1, 4))
    }
    x = margin + randomGaussian(0, 10)
    strokeLength = randomGaussian(width, width / 5)


    brushStroke(x, y, strokeLength)
  }

  addRandomOffsetToPixels()
}

function addRandomOffsetToPixels(offsetRange = 18) {
  loadPixels();

  // Each pixel uses 4 array entries: R, G, B, A
  for (let i = 0; i < pixels.length; i += 4) {
    // Apply random offset to R, G, B channels
    pixels[i]     = constrain(pixels[i]     + random(-offsetRange, offsetRange), 0, 255); // R
    pixels[i + 1] = constrain(pixels[i + 1] + random(-offsetRange, offsetRange), 0, 255); // G
    pixels[i + 2] = constrain(pixels[i + 2] + random(-offsetRange, offsetRange), 0, 255); // B
    // Alpha (pixels[i+3]) left unchanged
  }

  updatePixels();
}



function brushStroke(x, y, length) {
  N = int(random(150, 500));


  c = randomBiased(colors, x, y)
  c.setAlpha(randomGaussian(125, 25))
  fill(c)

  dir = random(-.2, .2)

  dirChanged = false;
  for (let i = 0; i < N; i++) {
    if ((x > width - (margin + randomGaussian(0, 10))) || (y > height - (margin + randomGaussian(0, 10)))) {
      return
    }

    noStroke()
    if (random() < 0.075) {
      stroke(randomBiased(colors, x, y))
    }
    circle(x, y, randomGaussian(10, 2))

    dir += dir * map(noise(x*0.025, y*0.025), 0, 1, -.1, .1)

    if (!dirChanged) {
      x += length / N + randomGaussian(0, 3)
      y += randomGaussian(dir);
    } else {
      y += length / N + randomGaussian(0, 3)
      x += randomGaussian(dir);

    }
    if (random() < 0.00025) {
      dirChanged = true;
    }
    if (random() < (y / (height * 30))) {

      c = randomBiased(colors, x, y)
      c.setAlpha(randomGaussian(125, 25))
      fill(c)
    }
  }
}


function randomBiased(arr, x, y, scale = 0.005) {
  let noiseVal = noise(x * scale, y * scale);
  
  // Create weights favoring different items at different noise values
  let weights = arr.map((_, i) => {
    let center = i / (arr.length - 1);
    let distance = abs(noiseVal - center);
    return exp(-distance * 5);
  });
  
  // Weighted random selection
  let total = weights.reduce((sum, w) => sum + w, 0);
  let r = random(total);
  let cumulative = 0;
  
  for (let i = 0; i < arr.length; i++) {
    cumulative += weights[i];
    if (r < cumulative) return arr[i];
  }
  return arr[arr.length - 1];
}