class Physics {
  static degToRad(deg) {
    return (deg * Math.PI) / 180;
  }

  static radToDeg(rad) {
    return (rad * 180) / Math.PI;
  }

  static clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  static normalizeAngleDeg(deg) {
    let a = deg % 360;
    if (a < 0) a += 360;
    return a;
  }

  static shortestAngleDiffDeg(a, b) {
    return ((b - a + 540) % 360) - 180;
  }

  static reflect(dx, dy, nx, ny) {
    const dot = dx * nx + dy * ny;
    const rx = dx - 2 * dot * nx;
    const ry = dy - 2 * dot * ny;
    const len = Math.hypot(rx, ry) || 1;
    return { x: rx / len, y: ry / len };
  }
}
