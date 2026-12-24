class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.renderer = new Renderer(this.canvas);
    this.input = new Input(this.canvas, this);
    this.ui = new UI(this);

    this.state = 'MAIN_MENU';
    this.level2Unlocked = false;
    this.currentLevelNumber = 1;
    this.currentLevelConfig = null;

    this.sextant = null;
    this.shoals = [];
    this.chuteA = null;
    this.chuteB = null;
    this.tremor = null;

    this.stability = 100;
    this.timeRemaining = 0;
    this.lastFrameTime = performance.now();
    this.rafId = null;

    this.ui.showState('MAIN_MENU');
    this._startLoop();
  }

  _startLoop() {
    if (this.rafId !== null) return;
    const tick = (now) => {
      const dt = Math.min(0.05, (now - this.lastFrameTime) / 1000);
      this.lastFrameTime = now;
      this.update(dt);
      this.renderer.render(this);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  showMainMenu() {
    this.state = 'MAIN_MENU';
    this.ui.showToast('');
    this.ui.showState('MAIN_MENU');
  }

  selectLevel(levelNum) {
    if (levelNum === 2 && !this.level2Unlocked) return;
    this.currentLevelNumber = levelNum;
    this._loadLevel(levelNum);
    this.state = 'LEVEL_INTRO';
    this.ui.showState('LEVEL_INTRO', this.currentLevelConfig);
  }

  _loadLevel(levelNum) {
    const cfg = LevelManager.getLevelConfig(levelNum);
    this.currentLevelConfig = cfg;

    const mirrors = cfg.mirrors.map(
      (m) => new Mirror(m.id, m.label, m.x, m.y, m.initialAngle, m.targetAngle, m.tolerance)
    );
    this.sextant = new Sextant({ ...cfg.emitter }, mirrors, { ...cfg.target });
    this.shoals = cfg.shoals.map((s) => new Shoal(s));
    this.chuteA = new OutputChute('A', 'Chute A', cfg.chuteTarget, cfg.chuteCapacity);
    this.chuteB = new OutputChute('B', 'Chute B', cfg.chuteTarget, cfg.chuteCapacity);

    const t = cfg.tremor;
    this.tremor = new MagneticTremor(t.enabled, t.interval, t.warningDuration, t.activeDuration, t.strength);

    this.stability = 100;
    this.timeRemaining = cfg.timeLimit;
  }

  startPlaying() {
    this.state = 'PLAYING';
    this.ui.showState('PLAYING');
    this._updateTutorialToast();
  }

  restartLevel() {
    this._loadLevel(this.currentLevelNumber);
    this.startPlaying();
  }

  togglePause() {
    if (this.state === 'PLAYING') {
      this.state = 'PAUSED';
      this.ui.showState('PAUSED');
    } else if (this.state === 'PAUSED') {
      this.state = 'PLAYING';
      this.ui.showState('PLAYING');
    }
  }

  _updateTutorialToast() {
    if (this.currentLevelNumber !== 1) {
      if (this.tremor && this.tremor.state === 'WARNING') {
        this.ui.showToast('MAGNETIC TREMOR INCOMING — PREPARE TO CORRECT MIRRORS');
      } else if (this.tremor && this.tremor.state === 'ACTIVE') {
        this.ui.showToast('MAGNETIC TREMOR ACTIVE — COUNTERACT DRIFT!');
      } else {
        this.ui.showToast('');
      }
      return;
    }

    const mA = this.sextant.mirrors[0];
    const mB = this.sextant.mirrors[1];
    if (!mA.isAligned()) {
      this.ui.showToast('Step 1: Select Mirror A and rotate to ~45° (A/D or drag) to bounce beam down.');
    } else if (!mB.isAligned()) {
      this.ui.showToast('Step 2: Press Tab to switch to Mirror B and rotate to ~45° toward the Splitter.');
    } else if (!this.sextant.pathEstablished) {
      this.ui.showToast('Step 3: Wait for moving shoals to clear the lane!');
    } else {
      this.ui.showToast('Navigation Path Established! Keep Chute A & B balanced until targets are met.');
    }
  }

  update(dt) {
    this.renderer.updateDust(dt);
    if (this.state !== 'PLAYING') return;

    this.input.update(dt);

    for (const s of this.shoals) {
      s.update(dt);
    }

    this.tremor.update(dt, this.sextant.mirrors);
    this.sextant.traceBeam(this.shoals);

    // Supply distribution
    let rateA = 0;
    let rateB = 0;
    if (this.sextant.pathEstablished) {
      const totalRate = 22;
      const bRatio = (this.sextant.splitBias + 1) * 0.5; // 0..1
      rateA = totalRate * (1 - bRatio);
      rateB = totalRate * bRatio;
    }

    this.chuteA.update(dt, rateA);
    this.chuteB.update(dt, rateB);

    // Stability drain on shoal block
    if (this.sextant.blockedByShoal) {
      this.stability -= 5 * dt;
    } else if (this.sextant.pathEstablished) {
      this.stability = Math.min(100, this.stability + 2 * dt);
    }

    // Timer in Level 2
    if (this.currentLevelConfig.timeLimit > 0) {
      this.timeRemaining -= dt;
      if (this.timeRemaining <= 0) {
        this.timeRemaining = 0;
        this._triggerGameOver('Mission timer expired before both chutes reached target throughput.');
        return;
      }
    }

    // Failure checks
    if (this.stability <= 0) {
      this._triggerGameOver('Navigation stability collapsed due to prolonged shoal interference.');
      return;
    }
    if (this.chuteA.overloadTimer > 4 || this.chuteB.overloadTimer > 4) {
      this._triggerGameOver('Output chute overloaded for too long. Balance your beam alignment.');
      return;
    }

    // Victory check
    const balanced = Math.abs(this.chuteA.throughput - this.chuteB.throughput) <= 20;
    if (this.sextant.pathEstablished && this.chuteA.isTargetMet() && this.chuteB.isTargetMet() && balanced) {
      this._triggerVictory();
      return;
    }

    this._updateTutorialToast();
    this.ui.updateHUD(this);
  }

  _triggerVictory() {
    this.state = 'LEVEL_COMPLETE';
    if (this.currentLevelNumber === 1) {
      this.level2Unlocked = true;
    }
    this.ui.showToast('');
    this.ui.showState('LEVEL_COMPLETE', {
      level: this.currentLevelNumber,
      stability: this.stability,
      chuteA: this.chuteA.throughput,
      chuteB: this.chuteB.throughput
    });
  }

  _triggerGameOver(reason) {
    this.state = 'GAME_OVER';
    this.ui.showToast('');
    this.ui.showState('GAME_OVER', { reason });
  }
}
