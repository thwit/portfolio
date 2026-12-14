function setup() {
  createCanvas(400, 400);
  background(220);
  noLoop()
}

function draw() {
  stroke(200,30,40);
  strokeWeight(4);

  for (let x=10; x<=width-10; x+=10) {
    line(x, 10, x, height - 10)
  }

  stroke(0)
  for (let x=170; x<=230; x+=10) {
    line(x, width / 3, x, height - 10)
  }
}
