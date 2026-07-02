let img;
const nrows = 250;
const ncols = 250;
let dx;
let dy;


async function setup() {
  let img = await loadImage("sketches/Triangular_headline_2026_01_28_20_05_36/img.jpg"); // make sure the image is in the right place
  createCanvas(img.width, img.height);
  img.loadPixels();

  for (let y = 0; y < img.height - 1; y++) {
    for (let x = 0; x < img.width - 1; x++) {
      let index = (x + y * img.width) * 4;
      
      if ((x % 4 != 0) || (y % 4 != 0)) {
        //setPixel(img, x, y, [32,32,32])
        //continue;
      }
      
      let oldPixel = [
        img.pixels[index + 0],
        img.pixels[index + 1],
        img.pixels[index + 2]
      ];

      // Find closest black or white, but we still introduce randomness
      let newPixel = findClosestPaletteColor(oldPixel);
      setPixel(img, x, y, newPixel);

      let quantError = [
        oldPixel[0] - newPixel[0],
        oldPixel[1] - newPixel[1],
        oldPixel[2] - newPixel[2]
      ];

      // Introduce more randomness but not as extreme as before
      distributeError(img, x + 1, y,     quantError, random(0.1, 0.3));
      distributeError(img, x,     y + 1, quantError, random(0.1, 0.3));
      distributeError(img, x - 1, y + 1, quantError, random(0.1, 0.3));
      distributeError(img, x + 1, y + 1, quantError, random(0.1, 0.3));

      // Adding slightly more "controlled" noise to keep it rough but consistent
      distributeError(img, x + 2, y,     quantError, random(0.1, 0.2));
      distributeError(img, x,     y + 2, quantError, random(0.1, 0.2));
    }
  }

  img.updatePixels();
  image(img, 0, 0);
}

// Simple black-and-white palette with the usual threshold
function findClosestPaletteColor(pixel) {
  let brightness = (pixel[0] + pixel[1] + pixel[2]) / 3;
  return brightness < 128 ? [64, 64, 64] : [255-64, 255-64, 255-64];  // Threshold for black or white
}

function setPixel(img, x, y, rgb) {
  let index = (x + y * img.width) * 4;
  img.pixels[index + 0] = constrain(rgb[0], 0, 255);
  img.pixels[index + 1] = constrain(rgb[1], 0, 255);
  img.pixels[index + 2] = constrain(rgb[2], 0, 255);
  img.pixels[index + 3] = 255;
}

function distributeError(img, x, y, quantError, factor) {
  if (x < 0 || x >= img.width || y < 0 || y >= img.height) return;

  let index = (x + y * img.width) * 4;
  for (let i = 0; i < 3; i++) {
    // Controlled random error diffusion
    img.pixels[index + i] += quantError[i] * factor + random(-5, 5);  // Small noise added
  }
}