// Cinematic Finale Stage (#fin):
// Non-overlapping left-text / right-character composition with 3D circular floor
// rings, volumetric red/gold spotlight, floating particles, staggered masked
// headline reveal, magnetic buttons, and separate end-credits footer.

export async function initFinale() {
  const section = document.getElementById('fin');
  const canvas = document.getElementById('finStageCanvas');
  const charEl = document.getElementById('finChar');
  if (!section || !canvas) return null;

  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };

  const pts = Array.from({ length: 44 }, () => ({
    x: Math.random(),
    y: Math.random(),
    z: 0.25 + Math.random() * 0.75,
    r: 0.8 + Math.random() * 2.1,
    gold: Math.random() > 0.48,
  }));

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(320, Math.round(section.clientWidth * dpr));
    canvas.height = Math.max(320, Math.round(section.clientHeight * dpr));
  };
  resize();
  window.addEventListener('resize', resize);

  if (!reduced) {
    section.addEventListener('pointermove', (e) => {
      const r = section.getBoundingClientRect();
      ptr.tx = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
      ptr.ty = ((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1;
    }, { passive: true });
    section.addEventListener('pointerleave', () => {
      ptr.tx = 0;
      ptr.ty = 0;
    });

    // Subtle magnetic hover on Finale action buttons
    section.querySelectorAll('.fin-mag').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const br = btn.getBoundingClientRect();
        const dx = ((e.clientX - br.left) / br.width - 0.5) * 8;
        const dy = ((e.clientY - br.top) / br.height - 0.5) * 6;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      }, { passive: true });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });
  }

  let visible = false;
  let raf = 0;

  const draw = (now) => {
    if (!visible && !reduced) { raf = 0; return; }
    ptr.x += (ptr.tx - ptr.x) * 0.08;
    ptr.y += (ptr.ty - ptr.y) * 0.08;
    const t = reduced ? 1.0 : now / 1000;

    if (ctx) {
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // Right-side volumetric spotlight behind character
      const sx = W * 0.72 + ptr.x * 26;
      const sy = H * 0.42 + ptr.y * 18;
      const spot = ctx.createRadialGradient(sx, sy, 10, sx, sy, Math.max(W, H) * 0.42);
      spot.addColorStop(0, 'rgba(255, 36, 36, 0.24)');
      spot.addColorStop(0.5, 'rgba(69, 8, 8, 0.16)');
      spot.addColorStop(1, 'rgba(5, 5, 5, 0)');
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, W, H);

      // Rotating golden/crimson floor rings beneath right-side character
      const fx = W * 0.74 + ptr.x * 16;
      const fy = H * 0.72 + ptr.y * 8;
      for (let i = 1; i <= 3; i++) {
        ctx.strokeStyle = i === 2
          ? `rgba(212, 175, 55, ${0.32 + 0.1 * Math.sin(t + i)})`
          : 'rgba(255, 41, 41, 0.24)';
        ctx.lineWidth = i === 2 ? 1.8 : 1.2;
        ctx.beginPath();
        ctx.ellipse(fx, fy, W * (0.09 + i * 0.055), H * (0.03 + i * 0.018), 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Floating golden & crimson particles
      for (const p of pts) {
        const px = ((p.x + t * 0.01 * p.z + ptr.x * 0.025 * p.z) % 1 + 1) % 1;
        const py = ((p.y - t * 0.016 * p.z + ptr.y * 0.018 * p.z) % 1 + 1) % 1;
        ctx.fillStyle = p.gold ? 'rgba(212, 175, 55, 0.44)' : 'rgba(255, 41, 41, 0.34)';
        ctx.beginPath();
        ctx.arc(px * W, py * H, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (charEl && !reduced) {
      charEl.style.setProperty('--px', `${(-ptr.x * 10).toFixed(2)}px`);
      charEl.style.setProperty('--py', `${(-ptr.y * 6).toFixed(2)}px`);
    }

    if (!reduced) raf = requestAnimationFrame(draw);
  };

  if (reduced) {
    section.classList.add('is-on');
    draw(1000);
    return { section };
  }

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) {
      section.classList.add('is-on');
      if (!raf) raf = requestAnimationFrame(draw);
    }
  }, { threshold: 0.12 }).observe(section);

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && visible && !raf) {
      raf = requestAnimationFrame(draw);
    }
  });

  return { section };
}
