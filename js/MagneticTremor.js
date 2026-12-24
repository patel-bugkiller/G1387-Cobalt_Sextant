class MagneticTremor {
  constructor(enabled = false, interval = 11, warningDuration = 3, activeDuration = 3.5, strength = 14) {
    this.enabled = enabled;
    this.interval = interval;
    this.warningDuration = warningDuration;
    this.activeDuration = activeDuration;
    this.strength = strength;

    this.timer = 0;
    this.state = 'CALM';
    this.intensity = 0;
    this.driftDir = 1;
  }

  reset() {
    this.timer = 0;
    this.state = 'CALM';
    this.intensity = 0;
  }

  update(dt, mirrors) {
    if (!this.enabled) {
      this.state = 'CALM';
      this.intensity = 0;
      return;
    }

    this.timer += dt;

    if (this.state === 'CALM') {
      this.intensity = 0;
      if (this.timer >= this.interval) {
        this.state = 'WARNING';
        this.timer = 0;
        this.driftDir = Math.random() < 0.5 ? -1 : 1;
      }
    } else if (this.state === 'WARNING') {
      this.intensity = 0.25;
      if (this.timer >= this.warningDuration) {
        this.state = 'ACTIVE';
        this.timer = 0;
      }
    } else if (this.state === 'ACTIVE') {
      this.intensity = 1.0;
      for (let i = 0; i < mirrors.length; i++) {
        const dir = i % 2 === 0 ? this.driftDir : -this.driftDir;
        mirrors[i].applyTremorDrift(dir * this.strength * dt);
      }
      if (this.timer >= this.activeDuration) {
        this.state = 'CALM';
        this.timer = 0;
      }
    }
  }

  getStatusText() {
    if (!this.enabled) return 'INACTIVE';
    if (this.state === 'WARNING') return 'TREMOR WARNING';
    if (this.state === 'ACTIVE') return 'TREMOR ACTIVE!';
    return 'STABLE';
  }

  getStatusClass() {
    if (!this.enabled) return '';
    if (this.state === 'ACTIVE') return 'bad';
    if (this.state === 'WARNING') return 'warn';
    return 'good';
  }
}
