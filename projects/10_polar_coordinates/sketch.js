// South Polar Stereographic Projection
// Antarctica-centered map (graticule only)

let radius;

let polarIslands = [
  "Glacies Alta",
  "Austerfall",
  "Nivis Corona",
  "Fracta Polus",
  "Rima Gelida",
  "Umbra Alba",
  "Crux Australis",
  "Ferro Nix",
  "Margo Ultima",
  "Candor Frigus",
  "Axis Silentis",
  "Saxum Glaciei",
  "Tenebra Nivis",
  "Vallis Frigida",
  "Corona Auster",
  "Linea Alba",
  "Custos Gelu",
  "Mons Crya",
  "Aequus Polus",
  "Terminus Nivis"
];
let polarStations = [
  "Austerium",
  "Polus Magnus",
  "Frigus Stationis",
  "Meridiana Nova",
  "Terminus Australis",
  "Gelu Prime",
  "Axis Auster",
  "Limes Boreo",
  "Crya Concordia",
  "Aequor Frigidus",
  "Umbra Polaris",
  "Custodia Gelu",
  "Aurora Austris",
  "Circulus Ultima",
  "Fons Frigoris",
  "Statio Albus",
  "Ventus Meridies",
  "Domus Glaciei",
  "Nodus Polaris",
  "Finis Terrae"
];


async function setup() {
  createCanvas(800, 800);
  customFont = await loadFont("sketches/10_polar_coordinates/1942.ttf");
  textFont(customFont);

  textAlign(CENTER, CENTER);
  radius = min(width, height) * 0.45;
  noLoop();
}

function draw() {
  background("lightblue");
  push()
  translate(width / 2, height / 2);
  drawRandomIsland()
  drawGraticule();
  pop()
  textSize(45);
  rotate(random(0.03  ))
  text(random(polarIslands), width/2, 25)

  stroke(25 , 2)
  noFill()
  strokeWeight(1)
  for (let i=0; i<10000; i++) {
    circle(random(width), random(height), random(250,1000))
  }

  
  stroke(25 , 35)
  noFill()
  strokeWeight(1)
  for (let i=0; i<33; i++) {
    line(random(-width, 2*width), random(-height, 2*height), random(-width, 2*width), random(-height, 2*height))
  }

}

// --- Projection math ---
// Inputs: latitude, longitude in degrees
// Output: p5.Vector (x, y)
function southPolarStereographic(lat, lon) {
  let phi = radians(lat);
  let lambda = radians(lon);

  // Projection constant (Earth radius normalized to 1)
  let k = 2 / (1 - sin(phi));

  let x = k * cos(phi) * sin(lambda);
  let y = k * cos(phi) * cos(lambda);

  return createVector(x * radius, y * radius);
}



function drawRandomIsland() {
  push();
  stroke(40);
  strokeWeight(1.2);
  fill(245);

  let baseRadius = radius * random(0.25, 0.55);
  let noiseScale = random(0.8, 7);

  beginShape();
  for (let a = 0; a <= TWO_PI; a += 0.01) {
    let nx = cos(a) * noiseScale + 10;
    let ny = sin(a) * noiseScale + 10;

    let noiseStrength = baseRadius * noise(nx * 0.1, ny * 0.5) * 3;

    let n = noise(nx, ny);
    let r = baseRadius + n * noiseStrength;

    let x = r * cos(a);
    let y = r * sin(a);

    vertex(x, y);
  }
  endShape(CLOSE);


  for (let a = 0; a <= TWO_PI; a += 0.01) {
    if (random() > 0.005) {
      continue;
    }
    let nx = cos(a) * noiseScale + 10;
    let ny = sin(a) * noiseScale + 10;

    let noiseStrength = baseRadius * noise(nx * 0.1, ny * 0.5) * 3;

    let n = noise(nx, ny);
    let r = baseRadius + n * noiseStrength;
    r = r - random(0.1, .75) * r

    let x = r * cos(a);
    let y = r * sin(a);

    fill(25);
    noStroke();
    circle(x, y, 5)
    textSize(10);
    textAlign(LEFT, LEFT)
    text(random(polarStations), x+5, y)

  }

  pop();
}


// --- Draw circular boundary of projection ---
function drawProjectionBoundary() {
  stroke(50);
  strokeWeight(1.5);
  noFill();
  ellipse(0, 0, radius * 2, radius * 2);
}

// --- Draw latitude / longitude lines ---
function drawGraticule() {
  stroke(120);
  strokeWeight(0.75);
  noFill();

  let i = 0;
  // Latitude lines (every 10°, from -80° to -10°)
  for (let lat = -80; lat <= -10; lat += 10) {
    beginShape();
    for (let lon = -180; lon <= 180; lon += 2) {
      i++;
      if (i % 3 == 0) {
        stroke(25);
      } else {
        stroke(120);
      }
      let p = southPolarStereographic(lat, lon);
      vertex(p.x, -p.y);
    }
    endShape();
  }

  stroke(120);
  i = 0;
  // Longitude lines (every 15°)
  for (let lon = -180; lon < 180; lon += 15) {
    beginShape();
    for (let lat = -90; lat <= -10; lat += 1) {
      i++;
      if (i % 6 == 0) {
        stroke(25);
      } else {
        stroke(120);
      }
      let p = southPolarStereographic(lat, lon);
      vertex(p.x, -p.y);
    }
    endShape();
  }
  endShape();
}
