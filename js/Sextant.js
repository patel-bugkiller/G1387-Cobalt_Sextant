class Sextant {
  constructor(emitter, mirrors, target) {
    this.emitter = emitter;
    this.mirrors = mirrors;
    this.target = target;
    this.selectedIndex = 0;

    this.beamSegments = [];
    this.pathEstablished = false;
    this.blockedByShoal = false;
    this.splitBias = 0;
  }

  getSelectedMirror() {
    return this.mirrors[this.selectedIndex] || null;
  }

  selectNextMirror() {
    this.selectedIndex = (this.selectedIndex + 1) % this.mirrors.length;
  }

  toggleLockSelected() {
    const m = this.getSelectedMirror();
    if (!m) return false;
    if (m.locked) {
      m.locked = false;
      return true;
    }
    if (m.isAligned()) {
      m.locked = true;
      return true;
    }
    return false;
  }

  traceBeam(shoals) {
    this.beamSegments = [];
    this.pathEstablished = false;
    this.blockedByShoal = false;
    this.splitBias = 0;

    let ox = this.emitter.x;
    let oy = this.emitter.y;
    const startRad = Physics.degToRad(this.emitter.angleDeg);
    let dx = Math.cos(startRad);
    let dy = Math.sin(startRad);

    const maxBounces = 4;
    let lastMirrorId = null;

    for (let bounce = 0; bounce < maxBounces; bounce++) {
      let bestT = 1600;
      let hitType = 'wall';
      let hitMirror = null;

      for (const shoal of shoals) {
        const t = Collision.rayCircle(ox, oy, dx, dy, shoal.x, shoal.y, shoal.radius);
        if (t !== null && t < bestT) {
          bestT = t;
          hitType = 'shoal';
        }
      }

      const tTarget = Collision.rayCircle(ox, oy, dx, dy, this.target.x, this.target.y, this.target.radius);
      if (tTarget !== null && tTarget < bestT) {
        bestT = tTarget;
        hitType = 'target';
      }

      for (const mirror of this.mirrors) {
        if (mirror.id === lastMirrorId) continue;
        const ep = mirror.getEndpoints();
        const hit = Collision.raySegment(ox, oy, dx, dy, ep.x1, ep.y1, ep.x2, ep.y2);
        if (hit && hit.t < bestT) {
          bestT = hit.t;
          hitType = 'mirror';
          hitMirror = mirror;
        }
      }

      const endX = ox + dx * bestT;
      const endY = oy + dy * bestT;

      this.beamSegments.push({ x1: ox, y1: oy, x2: endX, y2: endY, hitType });

      if (hitType === 'shoal') {
        this.blockedByShoal = true;
        break;
      }

      if (hitType === 'target') {
        this.pathEstablished = true;
        const offsetY = endY - this.target.y;
        this.splitBias = Physics.clamp(offsetY / this.target.radius, -1, 1);
        break;
      }

      if (hitType === 'mirror' && hitMirror) {
        const { nx, ny } = hitMirror.getNormal(dx, dy);
        const refl = Physics.reflect(dx, dy, nx, ny);
        ox = endX;
        oy = endY;
        dx = refl.x;
        dy = refl.y;
        lastMirrorId = hitMirror.id;
      } else {
        break;
      }
    }
  }

  getBeamStatusText() {
    if (this.blockedByShoal) return 'BLOCKED BY SHOAL';
    if (this.pathEstablished) return 'NAVIGATION PATH ESTABLISHED';
    return 'MISALIGNED';
  }
}
