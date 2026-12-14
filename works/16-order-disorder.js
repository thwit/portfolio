function setup() {
  createCanvas(400, 600);
  background("#FFD700");
  noLoop();
}

let colors = [
  "#FF0000", // Pure Red
  //"#0057A8", // Mondrian-style Deep Blue
  //"#FFD700", // Vivid Yellow
  "#585757ff", // Black (structural lines)
  //"#137e33ff", // White (negative space)
  "#F2F2F2", // Light Gray (subtle variation in neutrals)
  "#C7A252", // Muted Gold (adds warmth without deviating from style)
  "#f1960eff"  // Near-Black (soft contrast alternative)
];


function draw() {
  stroke(0)
  let y_ = 0;
  for (let y = 15; y <= height - 15; y += 15) {
    y_ += 1;
    fill(random(colors))
    for (let x = 15; x <= width - 15; x += 5) {

      if (random() < 0.05) {
        circle(x, y + random(-5, 5), 5)
      } else {
        circle(x, y, 5)

      }

    }
  }

  for (let i=0; i< 400000; i++) {
    let c = color(random(colors))
    c.setAlpha(33)
    stroke(c)
    
    point(random(width), random(height))
  }
}
