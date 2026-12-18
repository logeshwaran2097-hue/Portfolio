// Boot, orchestration, immediate 55:45 Hero bookend loop, and all portfolio scenes.
import { initUniverse } from './scene2/boot2.js';
import { initChrono } from './scene3/boot3.js';
import { initGallery } from './scene4/boot4.js';
import { initFinale } from './scene6/boot6.js';
import { initPortfolioSections } from './sections.js';

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const app = {
  heroOnScreen: true,
  rafId: 0,
};

async function main() {
  initPortfolioSections();
  root.classList.add('js-ready');

  // Reveal navigation & staggered hero bookend immediately (0-1.8s)
  root.classList.remove('is-booting');
  root.classList.add('is-header', 'is-settled');

  initHeroBookendStage();
  for (const id of ['universe', 'chrono', 'gallery']) {
    const section = document.getElementById(id);
    section?.querySelectorAll('canvas').forEach(canvas => canvas.addEventListener('webglcontextlost', () => section.classList.add('is-fallback')));
  }

  initUniverse().catch((e) => { document.getElementById('universe')?.classList.add('is-fallback'); console.warn('[logesh] universe:', e.message); });
  initChrono().catch((e) => { document.getElementById('chrono')?.classList.add('is-fallback'); console.warn('[logesh] chrono:', e.message); });
  initGallery().catch((e) => { document.getElementById('gallery')?.classList.add('is-fallback'); console.warn('[logesh] gallery:', e.message); });
  initFinale().catch((e) => console.warn('[logesh] finale:', e.message));
}

function initHeroBookendStage() {
  const heroWrap = document.getElementById('home');
  const canvas = document.getElementById('homeStageCanvas');
  const charEl = document.getElementById('homeChar');
  if (!heroWrap || !canvas) return;

  const ctx = canvas.getContext('2d');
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
    canvas.width = Math.max(320, Math.round(heroWrap.clientWidth * dpr));
    canvas.height = Math.max(320, Math.round(heroWrap.clientHeight * dpr));
  };
  resize();
  window.addEventListener('resize', resize);

  if (!reduced) {
    heroWrap.addEventListener('pointermove', (e) => {
      const r = heroWrap.getBoundingClientRect();
      ptr.tx = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
      ptr.ty = ((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1;
    }, { passive: true });
    heroWrap.addEventListener('pointerleave', () => {
      ptr.tx = 0;
      ptr.ty = 0;
    });

    heroWrap.querySelectorAll('.hero-mag').forEach((btn) => {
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

  const draw = (now) => {
    if (!app.heroOnScreen && !reduced) {
      app.rafId = 0;
      return;
    }
    ptr.x += (ptr.tx - ptr.x) * 0.08;
    ptr.y += (ptr.ty - ptr.y) * 0.08;
    const t = reduced ? 1.0 : now / 1000;

    if (ctx) {
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // Right-side volumetric spotlight behind character
      const sx = W * 0.74 + ptr.x * 26;
      const sy = H * 0.44 + ptr.y * 18;
      const spot = ctx.createRadialGradient(sx, sy, 10, sx, sy, Math.max(W, H) * 0.42);
      spot.addColorStop(0, 'rgba(255, 36, 36, 0.24)');
      spot.addColorStop(0.5, 'rgba(69, 8, 8, 0.16)');
      spot.addColorStop(1, 'rgba(5, 5, 5, 0)');
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, W, H);

      // Rotating golden/crimson floor rings beneath right-side character
      const fx = W * 0.74 + ptr.x * 16;
      const fy = H * 0.80 + ptr.y * 8;
      for (let i = 1; i <= 3; i++) {
        ctx.strokeStyle = i === 2
          ? `rgba(212, 175, 55, ${0.32 + 0.1 * Math.sin(t + i)})`
          : 'rgba(255, 41, 41, 0.24)';
        ctx.lineWidth = i === 2 ? 1.8 : 1.2;
        ctx.beginPath();
        ctx.ellipse(fx, fy, W * (0.09 + i * 0.055), H * (0.025 + i * 0.016), 0, 0, Math.PI * 2);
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

    if (!reduced) app.rafId = requestAnimationFrame(draw);
  };

  // Smooth reversible scroll transition into About Me
  const updateHeroFade = () => {
    // Keep the fixed hero visible until the opaque About section covers it.
    const about = document.getElementById('about');
    const visible = !about || about.getBoundingClientRect().top > 0;
    heroWrap.style.opacity = '1';
    heroWrap.style.visibility = visible ? '' : 'hidden';
    app.heroOnScreen = visible;
    if (visible && !reduced && !app.rafId) {
      app.rafId = requestAnimationFrame(draw);
    }
  };
  updateHeroFade();
  window.addEventListener('scroll', updateHeroFade, { passive: true });

  if (reduced) {
    draw(1000);
  } else {
    app.rafId = requestAnimationFrame(draw);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && app.heroOnScreen && !reduced && !app.rafId) {
      app.rafId = requestAnimationFrame(draw);
    }
  });
}

main().catch((err) => console.error(err));
