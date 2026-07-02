let allPositions = []; // Store all positions across all iterations
let K = 5; // Number of times to repeat the process

function setup() {
  createCanvas(750, 750);
  noLoop();
}

function draw() {
  background("#FCFCEB");
  allPositions = []; // Reset for each draw

  for (let k = 0; k < K; k++) {
    let positions = generateNewPositions();
    if (positions.length > 0) {
      allPositions.push(positions);
    }
  }

  // Draw all lines and circles for all iterations
  for (let i = 0; i < allPositions.length; i++) {
    let positions = allPositions[i];
    drawLinesAndCircles(positions);
  }
}

function generateNewPositions() {
  const r = 5;
  const GAP = r;
  const LINE_CLEARANCE = r / 2 + 10;
  const minDistance = r + GAP;
  const margin = 30;
  const N = 15;
  const offset = 3;

  // Find a valid starting position
  let x = random(width);
  let y = random(height);

  // Store all positions for this iteration
  let positions = [{x: x, y: y}];

  for (let i = 0; i < N; i++) {
    let attempts = 0;
    let maxAttempts = 100;
    let validPosition = false;
    let newX, newY;

    while (!validPosition && attempts < maxAttempts) {
      if (i % 2 == 0) {
        newX = random(margin, width - margin);
        newY = y;
      } else {
        newX = x;
        newY = random(margin, height - margin);
      }

      validPosition = true;

      // Check against all previous positions (all iterations)
      for (let k = 0; k < allPositions.length; k++) {
        let prevPositions = allPositions[k];
        for (let j = 0; j < prevPositions.length; j++) {
          let pos = prevPositions[j];
          let distance = dist(newX, newY, pos.x, pos.y);
          if (distance < minDistance) {
            validPosition = false;
            break;
          }
        }
        if (!validPosition) break;
      }

      // Check against current iteration's positions
      for (let j = 0; j < positions.length; j++) {
        let pos = positions[j];
        let distance = dist(newX, newY, pos.x, pos.y);
        if (distance < minDistance) {
          validPosition = false;
          break;
        }
      }

      if (validPosition && positions.length > 0) {
        let prevPos = positions[positions.length - 1];
        // Check against all previous lines (all iterations)
        for (let k = 0; k < allPositions.length; k++) {
          let prevPositions = allPositions[k];
          for (let j = 0; j < prevPositions.length - 1; j++) {
            let lineStart = prevPositions[j];
            let lineEnd = prevPositions[j + 1];
            if (linesIntersectOrTooClose(prevPos.x, prevPos.y, newX, newY,
                                          lineStart.x, lineStart.y, lineEnd.x, lineEnd.y,
                                          LINE_CLEARANCE)) {
              validPosition = false;
              break;
            }
          }
          if (!validPosition) break;
        }
      }

      if (validPosition && positions.length > 1) {
        let prevPos = positions[positions.length - 1];
        // Check against current iteration's lines
        for (let j = 0; j < positions.length - 2; j++) {
          let lineStart = positions[j];
          let lineEnd = positions[j + 1];
          if (linesIntersectOrTooClose(prevPos.x, prevPos.y, newX, newY,
                                        lineStart.x, lineStart.y, lineEnd.x, lineEnd.y,
                                        LINE_CLEARANCE)) {
            validPosition = false;
            break;
          }
        }
      }

      attempts++;
    }

    if (!validPosition) {
      continue;
    }

    x = newX;
    y = newY;
    positions.push({x: x, y: y});
  }

  return positions;
}

function drawLinesAndCircles(positions) {
  
  for (let k=1; k<10; k++) {
    const r = 15;
    const offset = k;

    // Draw all lines
    for (let i = 0; i < positions.length - 1; i++) {
      let pos = positions[i];
      let nextPos = positions[i + 1];


      stroke("rgb(62,168,81)");
      line(pos.x - offset, pos.y - offset, nextPos.x - offset, nextPos.y - offset);

      stroke("rgb(233,83,83)");
      line(pos.x, pos.y, nextPos.x, nextPos.y);
      
      stroke("rgb(83,145,233)");
      line(pos.x + offset, pos.y + offset, nextPos.x + offset, nextPos.y + offset);
    }

    // Draw all circles
    for (let i = 0; i < positions.length; i++) {
      let pos = positions[i];


      stroke("rgb(62,168,81)");
      noFill();
      circle(pos.x - offset, pos.y - offset, r);
      
      stroke("rgb(233,83,83)");
      fill("rgb(233,83,83)");
      circle(pos.x, pos.y, r);
      
      
      stroke("rgb(83,145,233)");
      noFill();
      circle(pos.x + offset, pos.y + offset, r);
    }
  }
}

// Helper functions remain the same as in your original code
function distanceToLineSegment(px, py, x1, y1, x2, y2) {
  let dx = x2 - x1;
  let dy = y2 - y1;
  let lengthSquared = dx * dx + dy * dy;

  if (lengthSquared == 0) {
    return dist(px, py, x1, y1);
  }

  let t = ((px - x1) * dx + (py - y1) * dy) / lengthSquared;
  t = constrain(t, 0, 1);

  let closestX = x1 + t * dx;
  let closestY = y1 + t * dy;

  return dist(px, py, closestX, closestY);
}

function linesIntersectOrTooClose(x1, y1, x2, y2, x3, y3, x4, y4, clearance) {
  if (distanceToLineSegment(x1, y1, x3, y3, x4, y4) < clearance) return true;
  if (distanceToLineSegment(x2, y2, x3, y3, x4, y4) < clearance) return true;
  if (distanceToLineSegment(x3, y3, x1, y1, x2, y2) < clearance) return true;
  if (distanceToLineSegment(x4, y4, x1, y1, x2, y2) < clearance) return true;

  let denom = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  if (abs(denom) < 0.0001) return false;

  let t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / denom;
  let u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / denom;

  if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
    return true;
  }

  return false;
}
