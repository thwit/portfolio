let font;

async function setup() {
  createCanvas(500, 650);
  font = await loadFont("sketches/Knowing_toucan_2026_01_28_20_05_40/FontomType - SkyhookMono.ttf")
}


function draw() {
  background(30,10,0);
  
  fill(35,100,255,160)
  textFont(font)
  textSize(30)
  text("THE BIRDS WILL", width / 4, height - 170)
  for (let i=30; i<250; i+=15) {
    fill(35,100,255,160-1.5*i)
    text("SING AGAIN", width / 4 + 10 + i/3, height - 175 + i)
  }
  
  
  
  fill(30,10,0)
  text("THE BIRDS WILL", width / 4 - 3, height - 170 - 3)
  for (let i=30; i<150; i+=15) {
    text("SING AGAIN", width / 4 + 10 + i/3 - 3, height - 175 + i - 3)
  }
  
  fill(35,100,255,255)
  textSize(15)
  text("And You Will Be Part Of Their Chorus", 50, height - 50)
  
}