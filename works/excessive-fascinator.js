let pg;
function setup() {
  createCanvas(1200, 1200);
  background(200);
  pg = createGraphics(height, width, WEBGL);
  pg.background(255,255,255);
  frameRate(144);
}

var particles = [];
var dt = 5;
var alive = 0;

function rotateToNearestNDegrees(vector, N) {
  let angle = atan2(vector.y, vector.x);
  let degrees_ = degrees(angle);
  let nearest10Degrees = round(degrees_ / N) * N;
  let radians_ = radians(nearest10Degrees);
  
  return p5.Vector.fromAngle(radians_).mult(vector.mag());
}

class Particle{
  constructor(x,y){
    this.loc = createVector(x,y);
    this.vel = createVector(random(-1,1),random(-1,1));
    this.acc = createVector(0, 0);
    this.age = 0;
    this.children = 0;
    this.prevLoc = createVector(this.loc.x, this.loc.y);
    this.rawPrevLoc = createVector(this.loc.x, this.loc.y);
    this.reproductive = true;
    this.alive = true;
    this.d = 0;
    this.r = random(10);
    this.a = random(25);
    this.rate = random(0, 0.5);
    this.followMouse = true;
  }
  
  update() {
    this.prevLoc = createVector(this.loc.x, this.loc.y);
    
    this.vel.add(this.acc);
    this.vel.limit(2);
    let rotatedVector = rotateToNearestNDegrees(this.vel, 45);
    this.loc.add(createVector(this.vel.x, this.vel.y).mult(dt));
    //this.loc.add(rotatedVector.mult(dt));
    
    this.acc = createVector(noise(this.loc.x*0.25, frameCount * 0.05)*2-1, noise(this.loc.y*0.25, frameCount * 0.01)*2-1);
    
    if (this.followMouse) {
      var mouseVec = createVector(mouseX, mouseY);
      mouseVec.sub(this.loc);
      mouseVec.x += random(-100, 100)
      mouseVec.y += random(-100, 100)
      mouseVec.mult(0.01);
      this.acc.add(mouseVec);
    }
    
    if (this.reproductive && random() < this.rate && alive < 100) {
      var p = new Particle(this.loc.x, this.loc.y);
      p.followMouse = random() > 0.05;
      if (!this.followMouse) {
        p.followMouse = false;
        this.reproductive = false;
      }
      p.d = this.d + 1;
      
      p.vel = createVector(this.vel.x, this.vel.y);
      p.vel.mult(-1);
      particles.push(p);
      this.children += 1;
      alive += 1;
    }
    
    if (this.age > 75) {
      this.alive = false;
      alive -= 1;
    }
    this.age += 1;
    
    if (this.loc.x < 0) {
      this.loc.x = width-1;
      this.prevLoc.x = width-1
    }
    else if (this.loc.x >= width) {
      this.loc.x = 0;
      this.prevLoc.x = 0;
    }
    if (this.loc.y < 0) {
      this.loc.y = height-1;
      this.prevLoc.y = height-1
    }
    else if (this.loc.y >= height) {
      this.loc.y = 0;
      this.prevLoc.y = 0;
    }
    
  }
  
  show() {
    if (random() > 0.1) {
      //pg.line(this.prevLoc.x, this.prevLoc.y, this.loc.x, this.loc.y);
      pg.circle(this.loc.x, this.loc.y, this.r)
    }
  }
}

function mousePressed() {
  particles.push(new Particle(mouseX, mouseY));
  alive += 1;
}

function mouseReleased() {
  particles = [];
  alive = 0;
}
function draw(){
  pg.background(255,255,255, 8);
  pg.push();
  pg.translate(-width / 2, -height / 2);
  var toKill = [];
  var length = particles.length;
  pg.noStroke();
  if (mouseIsPressed) {
   // mousePressed();
  }
  
  for (let i=0; i<length; i++) {
    var p = particles[i];
    
    if (!p.alive) {
      continue;
    } else {
      p.update();
      pg.fill(0, p.a);
      p.show();
    }
  }
  var particles_ = [];
  for (i=toKill.length-1; i>=0; i--) {
    particles.slice(toKill[i], 1);
  }
  pg.pop();
  image(pg, 0, 0);
}