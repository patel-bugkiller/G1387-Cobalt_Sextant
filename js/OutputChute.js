class OutputChute {
  constructor(id, name, targetThroughput, capacity = 120) {
    this.id = id;
    this.name = name;
    this.targetThroughput = targetThroughput;
    this.capacity = capacity;
    this.throughput = 0;
    this.overloadTimer = 0;
  }

  reset() {
    this.throughput = 0;
    this.overloadTimer = 0;
  }

  update(dt, supplyRate) {
    if (supplyRate > 0) {
      this.throughput = Math.min(this.capacity + 10, this.throughput + supplyRate * dt);
    } else {
      this.throughput = Math.max(0, this.throughput - 6 * dt);
    }

    if (this.throughput > this.capacity) {
      this.overloadTimer += dt;
    } else {
      this.overloadTimer = Math.max(0, this.overloadTimer - dt * 0.5);
    }
  }

  isTargetMet() {
    return this.throughput >= this.targetThroughput;
  }

  isOverloaded() {
    return this.throughput > this.capacity;
  }
}
