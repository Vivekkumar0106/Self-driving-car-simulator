// Car physics and control logic
export class Car {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.angle = 0;
    this.speed = 0;
    this.acceleration = 0;
    this.steering = 0;
    this.width = 20;
    this.height = 10;
    
    // Sensors (5 rays: front, front-left, front-right, left, right)
    this.sensors = [
      { angle: 0, distance: 2 },      // front
      { angle: -Math.PI / 6, distance: 2 }, // front-left
      { angle: Math.PI / 6, distance: 2 },  // front-right
      { angle: -Math.PI / 2, distance: 2 }, // left
      { angle: Math.PI / 2, distance: 2 }   // right
    ];

    this.fitness = 0;
    this.alive = true;
  }

  update(dt = 0.016) {
    if (!this.alive) return;

    // Apply acceleration
    this.speed += this.acceleration;
    this.speed = Math.max(-2, Math.min(5, this.speed)); // Clamp speed

    // Update position
    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed;

    // Update angle based on steering
    this.angle += this.steering * 0.1;

    // Fitness increases with distance traveled
    this.fitness += this.speed * 0.1;
  }

  setControls(acceleration, steering) {
    this.acceleration = acceleration;
    this.steering = steering;
  }

  getSensorData(road, obstacles) {
    const sensorData = [];

    this.sensors.forEach((sensor) => {
      const sensorAngle = this.angle + sensor.angle;
      const rayEndX = this.x + Math.cos(sensorAngle) * 200;
      const rayEndY = this.y + Math.sin(sensorAngle) * 200;

      let distance = 2; // Default max distance

      // Check collision with obstacles
      obstacles.forEach((obstacle) => {
        const dist = rayToRectangleDistance(
          this.x,
          this.y,
          rayEndX,
          rayEndY,
          obstacle
        );
        if (dist < distance) {
          distance = dist;
        }
      });

      // Check collision with road boundaries
      if (this.x < 100 || this.x > 900 || this.y < 50 || this.y > 550) {
        distance = 0.2;
      }

      sensorData.push(Math.max(0, Math.min(1, distance)));
    });

    return sensorData;
  }

  checkCollision(obstacles, road) {
    // Check road boundaries
    if (this.x - this.width / 2 < 100 || this.x + this.width / 2 > 900) {
      this.alive = false;
      return true;
    }
    if (this.y - this.height / 2 < 50 || this.y + this.height / 2 > 550) {
      this.alive = false;
      return true;
    }

    // Check obstacles
    for (let obstacle of obstacles) {
      if (
        this.x < obstacle.x + obstacle.width &&
        this.x + this.width > obstacle.x &&
        this.y < obstacle.y + obstacle.height &&
        this.y + this.height > obstacle.y
      ) {
        this.alive = false;
        return true;
      }
    }

    return false;
  }
}

function rayToRectangleDistance(x1, y1, x2, y2, rect) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy);

  let minDist = 2;

  // Check all four sides of rectangle
  const sides = [
    { x1: rect.x, y1: rect.y, x2: rect.x + rect.width, y2: rect.y },
    {
      x1: rect.x + rect.width,
      y1: rect.y,
      x2: rect.x + rect.width,
      y2: rect.y + rect.height,
    },
    {
      x1: rect.x + rect.width,
      y1: rect.y + rect.height,
      x2: rect.x,
      y2: rect.y + rect.height,
    },
    { x1: rect.x, y1: rect.y + rect.height, x2: rect.x, y2: rect.y },
  ];

  sides.forEach((side) => {
    const dist = lineSegmentDistance(
      x1,
      y1,
      x1 + dx / len,
      y1 + dy / len,
      side.x1,
      side.y1,
      side.x2,
      side.y2
    );
    if (dist < minDist) minDist = dist;
  });

  return minDist;
}

function lineSegmentDistance(x1, y1, x2, y2, x3, y3, x4, y4) {
  const denom = (y4 - y3) * (x2 - x1) - (x4 - x3) * (y2 - y1);
  if (Math.abs(denom) < 1e-10) return 2;

  const ua = ((x4 - x3) * (y1 - y3) - (y4 - y3) * (x1 - x3)) / denom;
  const ub = ((x2 - x1) * (y1 - y3) - (y2 - y1) * (x1 - x3)) / denom;

  if (ua >= 0 && ua <= 1 && ub >= 0 && ub <= 1) {
    const ix = x1 + ua * (x2 - x1);
    const iy = y1 + ua * (y2 - y1);
    return Math.sqrt((ix - x1) * (ix - x1) + (iy - y1) * (iy - y1)) / 200;
  }

  return 2;
}
