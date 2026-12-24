class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dust = Array.from({ length: 42 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 0.8 + Math.random() * 1.8,
      vx: (Math.random() - 0.5) * 10,
      vy: -4 - Math.random() * 8,
      alpha: 0.15 + Math.random() * 0.35
    }));
  }

  updateDust(dt) {
    const w = this.canvas.width;
    const h = this.canvas.height;
    for (const p of this.dust) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y < 0) p.y = h;
      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;
    }
  }

  render(game) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.save();

    // Screen shake during magnetic tremor
    if (game.tremor && game.tremor.state === 'ACTIVE') {
      const shake = 4;
      ctx.translate((Math.random() - 0.5) * shake * 2, (Math.random() - 0.5) * shake * 2);
    }

    // Deep-crust cavern background
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, 60, w * 0.5, h * 0.5, w * 0.75);
    bgGrad.addColorStop(0, '#0d1f36');
    bgGrad.addColorStop(0.6, '#07111f');
    bgGrad.addColorStop(1, '#03070e');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle cavern grid
    ctx.strokeStyle = 'rgba(47, 140, 255, 0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Mining dust particles
    for (const p of this.dust) {
      ctx.fillStyle = `rgba(56, 232, 255, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Magnetic tremor overlay pulse
    if (game.tremor && game.tremor.enabled && game.tremor.state !== 'CALM') {
      const pulseAlpha = game.tremor.state === 'ACTIVE' ? 0.16 : 0.08;
      ctx.fillStyle = `rgba(255, 90, 30, ${pulseAlpha})`;
      ctx.fillRect(0, 0, w, h);
    }

    if (game.sextant) {
      this._drawTargetAndChutes(ctx, game);
      this._drawBeam(ctx, game.sextant);
      this._drawEmitter(ctx, game.sextant.emitter);
      this._drawMirrors(ctx, game.sextant);
    }

    if (game.shoals) {
      this._drawShoals(ctx, game.shoals);
    }

    ctx.restore();
  }

  _drawEmitter(ctx, emitter) {
    ctx.save();
    ctx.translate(emitter.x, emitter.y);
    ctx.fillStyle = '#183658';
    ctx.strokeStyle = '#38e8ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#38e8ff';
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#8aa4c2';
    ctx.font = '11px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('EMITTER', 0, -28);
    ctx.restore();
  }

  _drawMirrors(ctx, sextant) {
    sextant.mirrors.forEach((m, idx) => {
      const isSelected = idx === sextant.selectedIndex;
      const ep = m.getEndpoints();

      ctx.save();
      // Selection ring
      if (isSelected) {
        ctx.strokeStyle = 'rgba(56, 232, 255, 0.45)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.radius + 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Mirror base
      ctx.fillStyle = 'rgba(15, 34, 58, 0.85)';
      ctx.strokeStyle = m.locked ? '#2ed573' : m.isAligned() ? '#38e8ff' : '#2f8cff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(m.x, m.y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Reflective surface
      ctx.strokeStyle = m.locked ? '#2ed573' : '#38e8ff';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ep.x1, ep.y1);
      ctx.lineTo(ep.x2, ep.y2);
      ctx.stroke();

      // Label
      ctx.fillStyle = '#e6f2ff';
      ctx.font = 'bold 12px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`MIRROR ${m.label} (${m.angle.toFixed(1)}°)`, m.x, m.y - m.radius - 18);
      ctx.restore();
    });
  }

  _drawBeam(ctx, sextant) {
    for (const seg of sextant.beamSegments) {
      ctx.save();
      const color = seg.hitType === 'shoal' ? '#ff4757' : sextant.pathEstablished ? '#38e8ff' : '#2f8cff';
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawShoals(ctx, shoals) {
    for (const s of shoals) {
      ctx.save();
      const grad = ctx.createRadialGradient(s.x - 6, s.y - 6, 4, s.x, s.y, s.radius);
      grad.addColorStop(0, '#2c3e50');
      grad.addColorStop(1, '#0b131e');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#ff6b6b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ff8787';
      ctx.font = '10px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('SHOAL', s.x, s.y + 3);
      ctx.restore();
    }
  }

  _drawTargetAndChutes(ctx, game) {
    const t = game.sextant.target;
    ctx.save();
    ctx.fillStyle = game.sextant.pathEstablished ? 'rgba(46, 213, 115, 0.2)' : 'rgba(47, 140, 255, 0.14)';
    ctx.strokeStyle = game.sextant.pathEstablished ? '#2ed573' : '#38e8ff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(t.x, t.y, t.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e6f2ff';
    ctx.font = 'bold 11px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SPLITTER', t.x, t.y - t.radius - 10);

    // Draw Chute A & B pipes
    ctx.strokeStyle = '#1f4e78';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(t.x + t.radius, t.y - 12);
    ctx.lineTo(t.x + 110, t.y - 60);
    ctx.moveTo(t.x + t.radius, t.y + 12);
    ctx.lineTo(t.x + 110, t.y + 60);
    ctx.stroke();

    ctx.fillStyle = '#38e8ff';
    ctx.font = 'bold 11px Consolas, monospace';
    ctx.fillText('CHUTE A', t.x + 110, t.y - 70);
    ctx.fillText('CHUTE B', t.x + 110, t.y + 78);
    ctx.restore();
  }
}
