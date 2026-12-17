// Live Canvas2D UI animations rendered inside each of the 5 curved project screens.
// Animates only when #gallery is visible and prefers-reduced-motion is false.

export function createScreenAnimator(cardEl, cardId) {
  const wrap = cardEl.querySelector('.g-card__in');
  if (!wrap) return null;

  const canvas = document.createElement('canvas');
  canvas.className = 'g-card__live';
  canvas.width = 480;
  canvas.height = 290;
  canvas.setAttribute('aria-hidden', 'true');
  wrap.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  return (t) => {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    if (cardId === 'p03_build') {
      // QuantumMentor: moving quantum pulse along 3 qubit wires + gate flash
      const wires = [74, 114, 154];
      for (let i = 0; i < wires.length; i++) {
        const wy = wires[i];
        const px = 46 + ((t * 95 + i * 75) % 210);
        const grad = ctx.createRadialGradient(px, wy, 1, px, wy, 14);
        grad.addColorStop(0, 'rgba(255, 80, 80, 0.95)');
        grad.addColorStop(1, 'rgba(255, 48, 48, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, wy, 14, 0, Math.PI * 2);
        ctx.fill();
      }
      // Blinking AI mentor indicator
      if (Math.sin(t * 4) > 0) {
        ctx.fillStyle = 'rgba(212, 175, 55, 0.9)';
        ctx.fillRect(306, 168, 7, 11);
      }
    } else if (cardId === 'p01_timeless') {
      // Online Examination System: live ticking timer + active MCQ pulse
      const secs = Math.max(0, 2658 - Math.floor(t) % 600);
      const mm = String(Math.floor(secs / 60)).padStart(2, '0');
      const ss = String(secs % 60).padStart(2, '0');
      ctx.fillStyle = 'rgba(18, 20, 28, 0.92)';
      ctx.fillRect(350, 22, 92, 20);
      ctx.font = 'bold 11px monospace';
      ctx.fillStyle = '#FF4040';
      ctx.fillText(`LIVE ${mm}:${ss}`, 356, 36);

      const activeOpt = Math.floor(t * 0.5) % 4;
      const oy = 72 + activeOpt * 27;
      ctx.strokeStyle = 'rgba(255, 64, 64, 0.75)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(32, oy, 250, 20);
    } else if (cardId === 'p04_driven') {
      // CX Intelligence: moving multi-agent packet across 3 pipeline nodes
      const px = 48 + ((t * 110) % 380);
      const py = 108 + Math.sin(t * 3) * 6;
      const grad = ctx.createRadialGradient(px, py, 1, px, py, 16);
      grad.addColorStop(0, 'rgba(255, 64, 64, 0.95)');
      grad.addColorStop(1, 'rgba(255, 48, 48, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, 16, 0, Math.PI * 2);
      ctx.fill();
    } else if (cardId === 'p11_cleaner') {
      // AI Robo Twin: animated robotic arm joint oscillation + anomaly scan ring
      const a1 = Math.sin(t * 1.4) * 0.22;
      const a2 = Math.cos(t * 1.8) * 0.28;
      const x0 = 96;
      const y0 = 172;
      const x1 = x0 + Math.sin(a1) * 44;
      const y1 = y0 - Math.cos(a1) * 44;
      const x2 = x1 + Math.cos(a2) * 58;
      const y2 = y1 - Math.sin(a2) * 26;

      ctx.strokeStyle = 'rgba(212, 175, 55, 0.92)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      for (const [jx, jy] of [[x0, y0], [x1, y1], [x2, y2]]) {
        ctx.fillStyle = '#FF3030';
        ctx.beginPath();
        ctx.arc(jx, jy, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (cardId === 'p10_play') {
      // LB Digital Creations: animated light sweep across illustrative event mockup
      const sx = 32 + ((t * 130) % 410);
      const grad = ctx.createLinearGradient(sx - 30, 0, sx + 30, 0);
      grad.addColorStop(0, 'rgba(212, 175, 55, 0)');
      grad.addColorStop(0.5, 'rgba(212, 175, 55, 0.22)');
      grad.addColorStop(1, 'rgba(212, 175, 55, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(32, 34, 416, 152);
    }
  };
}
