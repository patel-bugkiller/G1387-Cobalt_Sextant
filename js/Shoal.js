class Shoal {
  constructor(config) {
    this.x = config.x;
    this.y = config.y;
    this.originX = config.x;
    this.originY = config.y;
    this.radius = config.radius || 28;
    this.vx = config.vx || 0;
    this.vy = config.vy || 0;
    this.pattern = config.pattern || 'oscillate';
    this.range = config.range || 90;
    this.speed = config.speed || 1.2;
    this.phase = config.phase || 0;
    this.time = 0;
  }

  update(dt) {
    this.time += dt * this.speed;
    if (this.pattern === 'oscillate') {
      const offset = Math.sin(this.time + this.phase) * this.range;
      this.x = this.originX + this.vx * offset;
      this.y = this.originY + this.vy * offset;
    } else if (this.pattern === 'orbit') {
      this.x = this.originX + Math.cos(this.time + this.phase) * this.range;
      this.y = this.originY + Math.sin(this.time + this.phase) * (this.range * 0.65);
    }
  }
}
