let tokens;

async function setup() {
  createCanvas(400, 200);
  customFont = await loadFont("sketches/11_quine/1942.ttf");
  textFont(customFont);
  let lines = await loadStrings("sketches/11_quine/sketch.js");
  tokens = lines.join("\n").trim().split("\n");
  frameRate(4)
}

function draw() {
  background(220);
  text(tokens[frameCount % tokens.length], 10, 20);
}
