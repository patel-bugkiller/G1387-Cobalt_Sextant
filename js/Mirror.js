class Mirror {
  constructor(id, label, x, y, initialAngle, targetAngle, tolerance = 6) {
    this.id = id;
    this.label = label;
    this.x = x;
    this.y = y;
    this.angle = Physics.normalizeAngleDeg(initialAngle);
    this.targetAngle = Physics.normalizeAngleDeg(targetAngle);
    this.tolerance = tolerance;
    this.radius = 34;
    this.locked = false;
  }

  rotateBy(deltaDeg) {
    if (this.locked) return;
    this.angle = Physics.normalizeAngleDeg(this.angle + deltaDeg);
  }

  applyTremorDrift(deltaDeg) {
    const factor = this.locked ? 0.35 : 1.0;
    this.angle = Physics.normalizeAngleDeg(this.angle + deltaDeg * factor);
  }

  getAngleError() {
    return Math.abs(Physics.shortestAngleDiffDeg(this.angle, this.targetAngle));
  }

  isAligned() {
    return this.getAngleError() <= this.tolerance;
  }

  isClose() {
    const err = this.getAngleError();
    return err > this.tolerance && err <= this.tolerance * 2.5;
  }

  getStatusText() {
    if (this.locked) return 'MIRROR LOCKED';
    if (this.isAligned()) return 'ALIGNED';
    if (this.isClose()) return 'ALIGNMENT CLOSE';
    return 'MISALIGNED';
  }

  getStatusClass() {
    if (this.locked || this.isAligned()) return 'good';
    if (this.isClose()) return 'warn';
    return 'bad';
  }

  getEndpoints() {
    const rad = Physics.degToRad(this.angle);
    const tx = Math.cos(rad) * this.radius;
    const ty = Math.sin(rad) * this.radius;
    return { x1: this.x - tx, y1: this.y - ty, x2: this.x + tx, y2: this.y + ty };
  }

  getNormal(incomingDx, incomingDy) {
    const rad = Physics.degToRad(this.angle);
    let nx = -Math.sin(rad);
    let ny = Math.cos(rad);
    if (nx * incomingDx + ny * incomingDy > 0) {
      nx = -nx;
      ny = -ny;
    }
    return { nx, ny };
  }
}
