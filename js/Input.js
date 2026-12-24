class Input {
  constructor(canvas, game) {
    this.canvas = canvas;
    this.game = game;
    this.keys = new Set();
    this.isDragging = false;
    this.dragMirrorIndex = -1;
    this.lastMouseAngle = 0;

    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onMouseDown = this._onMouseDown.bind(this);
    this._onMouseMove = this._onMouseMove.bind(this);
    this._onMouseUp = this._onMouseUp.bind(this);

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    this.canvas.addEventListener('mousedown', this._onMouseDown);
    window.addEventListener('mousemove', this._onMouseMove);
    window.addEventListener('mouseup', this._onMouseUp);
  }

  getLogicalCoords(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  }

  _onKeyDown(e) {
    const activeKeys = ['Tab', 'Space', 'ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD', 'KeyR', 'Escape'];
    if (activeKeys.includes(e.code)) e.preventDefault();

    if (e.code === 'Escape') {
      this.game.togglePause();
      return;
    }

    if (this.game.state !== 'PLAYING') return;

    if (e.code === 'Tab') {
      this.game.sextant.selectNextMirror();
      return;
    }

    if (e.code === 'Space') {
      this.game.sextant.toggleLockSelected();
      return;
    }

    if (e.code === 'KeyR') {
      this.game.restartLevel();
      return;
    }

    this.keys.add(e.code);
  }

  _onKeyUp(e) {
    this.keys.delete(e.code);
  }

  _onMouseDown(e) {
    if (this.game.state !== 'PLAYING') return;
    const pos = this.getLogicalCoords(e);
    const mirrors = this.game.sextant.mirrors;

    for (let i = 0; i < mirrors.length; i++) {
      const m = mirrors[i];
      if (Collision.pointInCircle(pos.x, pos.y, m.x, m.y, m.radius + 16)) {
        this.game.sextant.selectedIndex = i;
        this.isDragging = true;
        this.dragMirrorIndex = i;
        this.lastMouseAngle = Math.atan2(pos.y - m.y, pos.x - m.x);
        return;
      }
    }
  }

  _onMouseMove(e) {
    if (!this.isDragging || this.game.state !== 'PLAYING') return;
    const m = this.game.sextant.mirrors[this.dragMirrorIndex];
    if (!m || m.locked) return;

    const pos = this.getLogicalCoords(e);
    const currentAngle = Math.atan2(pos.y - m.y, pos.x - m.x);
    let deltaRad = currentAngle - this.lastMouseAngle;
    if (deltaRad > Math.PI) deltaRad -= Math.PI * 2;
    if (deltaRad < -Math.PI) deltaRad += Math.PI * 2;

    m.rotateBy(Physics.radToDeg(deltaRad));
    this.lastMouseAngle = currentAngle;
  }

  _onMouseUp() {
    this.isDragging = false;
    this.dragMirrorIndex = -1;
  }

  update(dt) {
    if (this.game.state !== 'PLAYING') return;
    const mirror = this.game.sextant.getSelectedMirror();
    if (!mirror || mirror.locked) return;

    const coarseSpeed = 75;
    const fineSpeed = 24;

    if (this.keys.has('KeyA')) mirror.rotateBy(-coarseSpeed * dt);
    if (this.keys.has('KeyD')) mirror.rotateBy(coarseSpeed * dt);
    if (this.keys.has('ArrowLeft')) mirror.rotateBy(-fineSpeed * dt);
    if (this.keys.has('ArrowRight')) mirror.rotateBy(fineSpeed * dt);
  }
}
