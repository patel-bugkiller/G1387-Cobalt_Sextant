class UI {
  constructor(game) {
    this.game = game;

    this.hudTop = document.getElementById('hud-top');
    this.hudBottom = document.getElementById('hud-bottom');
    this.toast = document.getElementById('hud-toast');

    this.screens = {
      MAIN_MENU: document.getElementById('screen-main-menu'),
      LEVEL_INTRO: document.getElementById('screen-level-intro'),
      PAUSED: document.getElementById('screen-pause'),
      LEVEL_COMPLETE: document.getElementById('screen-complete'),
      GAME_OVER: document.getElementById('screen-gameover')
    };

    this._bindButtons();
  }

  _bindButtons() {
    document.getElementById('btn-play-lvl1').addEventListener('click', () => this.game.selectLevel(1));
    document.getElementById('btn-play-lvl2').addEventListener('click', () => this.game.selectLevel(2));
    document.getElementById('btn-start-level').addEventListener('click', () => this.game.startPlaying());
    document.getElementById('btn-intro-menu').addEventListener('click', () => this.game.showMainMenu());

    document.getElementById('btn-pause').addEventListener('click', () => this.game.togglePause());
    document.getElementById('btn-restart').addEventListener('click', () => this.game.restartLevel());

    document.getElementById('btn-resume').addEventListener('click', () => this.game.togglePause());
    document.getElementById('btn-pause-restart').addEventListener('click', () => this.game.restartLevel());
    document.getElementById('btn-pause-menu').addEventListener('click', () => this.game.showMainMenu());

    document.getElementById('btn-next-level').addEventListener('click', () => this.game.selectLevel(2));
    document.getElementById('btn-complete-restart').addEventListener('click', () => this.game.restartLevel());
    document.getElementById('btn-complete-menu').addEventListener('click', () => this.game.showMainMenu());

    document.getElementById('btn-gameover-restart').addEventListener('click', () => this.game.restartLevel());
    document.getElementById('btn-gameover-menu').addEventListener('click', () => this.game.showMainMenu());
  }

  showState(state, payload = {}) {
    Object.values(this.screens).forEach((el) => el.classList.add('hidden'));

    const showHud = state === 'PLAYING' || state === 'PAUSED';
    this.hudTop.classList.toggle('hidden', !showHud);
    this.hudBottom.classList.toggle('hidden', !showHud);

    if (state === 'MAIN_MENU') {
      this.screens.MAIN_MENU.classList.remove('hidden');
      const lvl2Btn = document.getElementById('btn-play-lvl2');
      const badge = document.getElementById('lvl2-lock-badge');
      lvl2Btn.disabled = !this.game.level2Unlocked;
      lvl2Btn.classList.toggle('locked', !this.game.level2Unlocked);
      badge.classList.toggle('hidden', this.game.level2Unlocked);
    } else if (state === 'LEVEL_INTRO') {
      this.screens.LEVEL_INTRO.classList.remove('hidden');
      document.getElementById('intro-eyebrow').textContent = payload.subtitle || 'SECTOR BRIEFING';
      document.getElementById('intro-title').textContent = `LEVEL ${payload.number}: ${payload.name}`;
      document.getElementById('intro-desc').textContent = payload.description || '';
      document.getElementById('intro-objectives').innerHTML = (payload.objectives || [])
        .map((o) => `<div>• ${o}</div>`)
        .join('');
    } else if (state === 'PAUSED') {
      this.screens.PAUSED.classList.remove('hidden');
    } else if (state === 'LEVEL_COMPLETE') {
      this.screens.LEVEL_COMPLETE.classList.remove('hidden');
      document.getElementById('complete-title').textContent = `LEVEL ${payload.level} COMPLETE`;
      document.getElementById('complete-desc').textContent =
        payload.level === 1
          ? 'Navigation route verified. Level 2: The Magnetic Divide is now unlocked.'
          : 'All deep-crust cobalt lanes stabilized. Mission accomplished!';
      document.getElementById('btn-next-level').classList.toggle('hidden', payload.level !== 1);
      document.getElementById('complete-stats').innerHTML = `
        <div class="stat-box"><span class="label">STABILITY</span><span class="value">${Math.round(payload.stability)}%</span></div>
        <div class="stat-box"><span class="label">CHUTE A</span><span class="value">${Math.round(payload.chuteA)}</span></div>
        <div class="stat-box"><span class="label">CHUTE B</span><span class="value">${Math.round(payload.chuteB)}</span></div>
      `;
    } else if (state === 'GAME_OVER') {
      this.screens.GAME_OVER.classList.remove('hidden');
      document.getElementById('gameover-reason').textContent = payload.reason || 'Navigation stability lost.';
    }
  }

  showToast(msg) {
    if (!msg) {
      this.toast.classList.add('hidden');
      return;
    }
    this.toast.textContent = msg;
    this.toast.classList.remove('hidden');
  }

  updateHUD(game) {
    const cfg = game.currentLevelConfig;
    if (!cfg || !game.sextant) return;

    document.getElementById('hud-level').textContent = `LVL ${cfg.number}`;
    document.getElementById('hud-objective').textContent = `Target: ${cfg.chuteTarget} in Chute A & B`;

    const timerBox = document.getElementById('hud-timer-box');
    if (cfg.timeLimit > 0) {
      timerBox.classList.remove('hidden');
      const mins = Math.floor(game.timeRemaining / 60);
      const secs = Math.floor(game.timeRemaining % 60);
      document.getElementById('hud-timer').textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    } else {
      timerBox.classList.add('hidden');
    }

    const stab = Math.max(0, Math.min(100, game.stability));
    const stabBar = document.getElementById('hud-stability-bar');
    stabBar.style.width = `${stab}%`;
    stabBar.className = `meter-fill ${stab > 50 ? 'cyan' : stab > 25 ? 'amber' : 'danger'}`;
    document.getElementById('hud-stability-val').textContent = `${Math.round(stab)}%`;

    const progA = Math.min(1, game.chuteA.throughput / game.chuteA.targetThroughput);
    const progB = Math.min(1, game.chuteB.throughput / game.chuteB.targetThroughput);
    const prog = Math.round(((progA + progB) * 0.5) * 100);
    document.getElementById('hud-progress-bar').style.width = `${prog}%`;
    document.getElementById('hud-progress-val').textContent = `${prog}%`;

    const mA = game.sextant.mirrors[0];
    const mB = game.sextant.mirrors[1];
    document.getElementById('mirror-a-card').classList.toggle('active', game.sextant.selectedIndex === 0);
    document.getElementById('mirror-b-card').classList.toggle('active', game.sextant.selectedIndex === 1);

    document.getElementById('hud-angle-a').textContent = `${mA.angle.toFixed(1)}°`;
    const alignA = document.getElementById('hud-align-a');
    alignA.textContent = mA.getStatusText();
    alignA.className = `status-tag ${mA.getStatusClass()}`;

    document.getElementById('hud-angle-b').textContent = `${mB.angle.toFixed(1)}°`;
    const alignB = document.getElementById('hud-align-b');
    alignB.textContent = mB.getStatusText();
    alignB.className = `status-tag ${mB.getStatusClass()}`;

    const beamEl = document.getElementById('hud-beam-status');
    beamEl.textContent = game.sextant.getBeamStatusText();
    beamEl.className = `status-tag ${game.sextant.pathEstablished ? 'good' : game.sextant.blockedByShoal ? 'bad' : 'warn'}`;

    document.getElementById('hud-chute-a-bar').style.width = `${Math.min(100, (game.chuteA.throughput / game.chuteA.capacity) * 100)}%`;
    document.getElementById('hud-chute-a-val').textContent = `${Math.round(game.chuteA.throughput)} / ${game.chuteA.targetThroughput}`;

    document.getElementById('hud-chute-b-bar').style.width = `${Math.min(100, (game.chuteB.throughput / game.chuteB.capacity) * 100)}%`;
    document.getElementById('hud-chute-b-val').textContent = `${Math.round(game.chuteB.throughput)} / ${game.chuteB.targetThroughput}`;

    const diff = game.chuteB.throughput - game.chuteA.throughput;
    const markerPct = Physics.clamp(50 + diff * 0.8, 5, 95);
    document.getElementById('hud-balance-marker').style.left = `${markerPct}%`;
    const balEl = document.getElementById('hud-balance-val');
    const isBalanced = Math.abs(diff) <= 20;
    balEl.textContent = isBalanced ? 'BALANCED' : diff > 0 ? 'CHUTE B HEAVY' : 'CHUTE A HEAVY';
    balEl.className = `status-tag ${isBalanced ? 'good' : 'warn'}`;

    const shoalEl = document.getElementById('hud-shoal-status');
    shoalEl.textContent = game.sextant.blockedByShoal ? 'BEAM BLOCKED!' : 'CLEAR';
    shoalEl.className = `status-tag ${game.sextant.blockedByShoal ? 'bad' : 'good'}`;

    const tremorEl = document.getElementById('hud-tremor-status');
    tremorEl.textContent = game.tremor.getStatusText();
    tremorEl.className = `status-tag ${game.tremor.getStatusClass()}`;
  }
}
