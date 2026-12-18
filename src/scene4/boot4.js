// Scene four's lifecycle: rebuild the reference as living layers, then run
// the assembly. The environment is canvas (gallery.js); the twelve project
// cards are DOM buttons wearing sprites cut from the reference itself; the
// figure is the reference's own pixels, matted. Everything is placed through
// one fitCover() mapping, so the layers agree to the pixel.
//
// Interaction model:
//   pointer  -> a damped -1..1 pair; the deck yaws a couple of degrees, each
//               card drifts by its depth (near flanks move most, the far row
//               least), the figure counters gently, the plate slides opposite
//   hover    -> the card lifts toward the camera; its siblings ease back
//   scroll   -> past the intro, the whole universe dollies subtly toward you

import { createGL } from '../gl/renderer.js';
import { Gallery } from './gallery.js';
import { CARDS, PERSON, PORTRAIT, fitCover } from './layout4.js';
import { sample4 } from './timeline4.js';

const damp = (v, to, k, dt) => v + (to - v) * (1 - Math.exp(-k * dt));

const GALLERY_DETAILS = {
  quantummentor: {
    category: 'AI-Powered Education',
    status: 'Prototype',
    overview: 'An AI-assisted quantum learning platform designed to provide interactive educational experiences for students and instructors.',
    problem: 'Quantum computing concepts are abstract and difficult to grasp without hands-on circuit feedback and guided mentorship.',
    solution: 'Combines interactive quantum circuit simulation, quizzes, educational games, and an AI mentor in one unified learning environment.',
    features: ['Student and instructor roles', 'Learning modules & interactive quizzes', 'Educational games', 'Quantum circuit simulation', 'AI mentor & certificates'],
    stack: ['Python', 'AI / LLM', 'Interactive Learning'],
  },
  'config-guard-ai': {
    category: 'DevSecOps & AI Drift Detection',
    status: 'Live Application',
    overview: 'Intelligent Configuration Drift Detection & AI Impact Analysis comparing intended baseline vs. actual running state with Google Gemini AI risk evaluation and PDF/Markdown audit exports.',
    problem: 'Silent configuration drift across environments causes production outages and security exposure.',
    solution: 'Pinpoints structural & parameter drift down to nested keys, evaluates risk with Google Gemini AI, and exports actionable audit reports.',
    features: ['Nested structural & parameter drift detection', 'Google Gemini AI risk impact analysis', 'Sample Healthy vs Drifted ZIP testing', 'PDF & Markdown audit report exports'],
    stack: ['Python', 'Streamlit', 'Google Gemini AI', 'Pytest'],
    repoUrl: 'https://github.com/aithinkers2529/Config-Guard-AI',
    demoUrl: 'https://configuard-ai-yuqll29vsq9kcois7kt6bb.streamlit.app/',
  },
  'resolve-ai': {
    category: 'Enterprise Agentic AI & CX Intelligence',
    status: 'Live Application',
    overview: 'Enterprise Autonomous Customer Dispute Resolution & CX Intelligence Platform built with LangGraph, FastAPI, React, PostgreSQL/SQLite, and ChromaDB RAG.',
    problem: 'High-volume customer disputes require slow manual triage across OCR evidence, fraud heuristics, and company policies.',
    solution: 'Orchestrates 8 specialized LangGraph agents for NLP intent, OCR evidence verification, hybrid fraud scoring, RAG policy matching, and Explainable AI with Human-in-the-Loop approval.',
    features: ['Multi-agent LangGraph orchestration', 'ChromaDB RAG policy intelligence', 'Vision AI & OCR evidence verification', 'Hybrid fraud detection & XAI audit summary'],
    stack: ['Python', 'FastAPI', 'LangGraph', 'React', 'PostgreSQL', 'ChromaDB RAG'],
    repoUrl: 'https://github.com/aithinkers2529/Resolve-AI',
    demoUrl: 'https://resolve-ai-three-sigma.vercel.app',
  },
  'one-click': {
    category: 'Pre-Deployment Security Scanner',
    status: 'Live Application',
    overview: 'Automated pre-deployment security verification gate that inspects live staging URLs and source-code archives in one click—delivering a 0–100 Release Readiness Score and PDF/JSON reports.',
    problem: 'Teams ship daily while security checks remain scattered across manual SSL, header, secret-grep, and CVE tools.',
    solution: 'Unifies 5 security verification engines into one release gate stopping leaked credentials, weak TLS, and vulnerable packages before production.',
    features: ['0–100 Release Readiness Score', 'Live staging URL & archive scanning', 'Deterministic remediation playbooks', 'Audit-ready PDF & JSON reports'],
    stack: ['React 18', 'Vite', 'Tailwind CSS', 'Node.js', 'Express', 'PostgreSQL', 'Prisma ORM'],
    repoUrl: 'https://github.com/aithinkers2529/One-Click-',
    demoUrl: 'https://one-click-security-scanner.vercel.app',
  },
  'qb-studio': {
    category: 'Developer Tooling',
    status: 'In Development',
    overview: 'TypeScript-based collaborative developer studio repository under Team AI Thinkers.',
    problem: 'Streamlining structured studio workflows for collaborative team engineering.',
    solution: 'Modular TypeScript workspace architecture hosted on Team AI Thinkers GitHub.',
    features: ['TypeScript foundation', 'Team AI Thinkers collaborative repository'],
    stack: ['TypeScript'],
    repoUrl: 'https://github.com/aithinkers2529/QB-Studio',
  },
  'online-examination': {
    category: 'Full-Stack Web Application',
    status: 'Academic Build',
    overview: 'A software platform for managing online examinations, student accounts, examination administration, and automated results.',
    problem: 'Manual exam administration and grading create delays, security gaps, and inconsistent result tracking.',
    solution: 'Provides role-based student/administrator modules with OTP authentication, timed examinations, and automated evaluation.',
    features: ['Student and administrator modules', 'Authentication & OTP workflow', 'Timed examinations', 'Automated evaluation & result management'],
    stack: ['Python', 'Flask', 'PostgreSQL', 'SQL'],
  },
  'ai-robo-twin': {
    category: 'Digital Twin & Artificial Intelligence',
    status: 'Concept',
    overview: 'A digital-twin concept for intelligent robot monitoring, anomaly detection, and predictive maintenance.',
    problem: 'Unexpected robotic downtime disrupts operations when performance anomalies go undetected.',
    solution: 'Models telemetry streams inside a digital twin visualization to flag anomalies early and support predictive maintenance.',
    features: ['Robot performance monitoring', 'Anomaly detection', 'Predictive maintenance', 'Digital twin visualization'],
    stack: ['Artificial Intelligence', 'Digital Twin', 'Predictive Maintenance'],
  },
  'lb-digital-creations': {
    category: 'Entrepreneurship · My Startup',
    status: 'Active Venture',
    overview: 'LB Digital Creations (LBDC) focuses on building event-based websites, animated digital invitations, and personalized digital experiences.',
    problem: 'Traditional static invitations lack interactivity, live event updates, and instant shareability.',
    solution: 'Delivers custom event websites, animated invitations, WhatsApp invitation links, and QR-based access.',
    features: ['Event websites', 'Animated digital invitations', 'Personalized website design', 'WhatsApp invitation links & QR access'],
    stack: ['Web Design', 'Interactive UI', 'QR & WhatsApp Flows'],
    demoUrl: 'https://lbdigitalcreations.in',
  },
};

export async function initGallery() {
  const section = document.getElementById('gallery');
  const canvas = document.getElementById('galleryStage');
  const deck = document.getElementById('galleryDeck');
  const person = document.getElementById('galleryPerson');
  if (!section || !canvas || !deck || !person) return null;

  const gl = createGL(canvas);
  if (!gl) {
    section.classList.add('is-fallback', 'is-set');
    return null;
  }
  const gallery = new Gallery(canvas, gl);
  const preloadAsset = (src) => new Promise((resolve) => {
    const img = new Image();
    img.onload = resolve;
    img.onerror = resolve;
    img.src = src;
  });
  await Promise.all([
    gallery.load(),
    preloadAsset('public/projects/person_back.png'),
    ...CARDS.map((c) => preloadAsset(c.image)),
  ]);
  section.classList.add('has-webgl');
  person.src = 'public/projects/person_back.png';
  person.dataset.face = 'back';
  section.classList.add('is-labels', 'is-live', 'is-set');

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const labels = [...section.querySelectorAll('.g-label')];
  const num = document.getElementById('galleryNum');

  // ---- cards ---------------------------------------------------------------
  const order = CARDS.map((c, i) => i)
    .sort((a, b) => CARDS[b].depth - CARDS[a].depth);
  const rank = [];
  order.forEach((ci, k) => { rank[ci] = k; });

  const cards = CARDS.map((c, i) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'g-card';
    el.dataset.i = String(i);
    el.dataset.side = c.side;
    el.setAttribute('aria-label', `Project — ${c.title}`);
    el.style.setProperty('--tint',
      `rgba(${c.tint.map((v, k) => k < 3 ? Math.round(v * 255) : v)}, 0.5)`);
    el.style.zIndex = String(10 + Math.round((1 - c.depth) * 20));
    el.style.setProperty('--i', String(i));
    el.innerHTML = `<span class="g-card__in g-poster">`
      + `<img class="g-poster__img" src="${c.image}" alt="${c.title}" `
      + `draggable="false" loading="eager" decoding="async">`
      + `<span class="g-poster__sheen" aria-hidden="true"></span>`
      + (c.status ? `<span class="g-poster__badge">${c.status}</span>` : '')
      + `<span class="g-poster__overlay">`
      + `<span class="g-poster__headline">${c.headline}</span>`
      + `<span class="g-poster__foot">`
      + `<strong class="g-poster__title">${c.title}</strong>`
      + `<span class="g-poster__cta">Explore Project &rarr;</span>`
      + `</span></span></span>`;
    deck.appendChild(el);
    return el;
  });
  person.style.zIndex = '34';

  // Probe optional WebM turning/motion assets under public/projects/char/
  const REQUIRED_S4_CLIPS = [
    'public/projects/char/character-walk-in.webm',
    'public/projects/char/character-turn-180.webm',
    'public/projects/char/character-back-idle.webm',
    'public/projects/char/character-back-look-left.webm',
    'public/projects/char/character-back-look-right.webm',
    'public/projects/char/character-present-project.webm',
    'public/projects/char/character-turn-front.webm',
  ];
  Promise.all(REQUIRED_S4_CLIPS.map((u) => fetch(u, { method: 'HEAD' }).then((r) => [u, r.ok]).catch(() => [u, false])))
    .then((res) => {
      window.__SCENE4_CHAR_STATUS__ = {
        mode: res.some(([, ok]) => ok) ? 'video-partial' : 'rear-image-fallback',
        missingAssets: res.filter(([, ok]) => !ok).map(([u]) => u),
      };
    });

  let portraitPage = 0;

  // ---- placement -----------------------------------------------------------
  let portrait = false;
  function place() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const f = gallery.resize(w, h, dpr);
    portrait = w / h < 0.75;
    section.classList.toggle('is-portrait', portrait);

    for (let i = 0; i < cards.length; i++) {
      const c = CARDS[i];
      const el = cards[i];
      if (portrait) {
        const p = PORTRAIT.get(i);
        const visibleInPage = portraitPage === 0 ? i <= 2 : portraitPage === 1 ? (i >= 3 && i <= 5) : i >= 6;
        if (!p || !visibleInPage) { el.style.display = 'none'; continue; }
        el.style.display = '';
        const cw = p.w * w;
        el.style.width = `${cw}px`;
        el.style.left = `${p.cx * w - cw / 2}px`;
        el.style.top = `${p.cy * h - (cw * c.box[3] / c.box[2]) / 2}px`;
      } else {
        el.style.display = '';
        el.style.width = `${c.box[2] * f.s}px`;
        el.style.left = `${c.box[0] * f.s + f.ox}px`;
        el.style.top = `${c.box[1] * f.s + f.oy}px`;
      }
    }

    // the red 01 belongs to the composition, not the viewport corners: it
    // rides just over the hero screen's top-left, where the reference puts it
    if (num && !portrait) {
      num.style.left = `${588 * f.s + f.ox}px`;
      num.style.top = `${46 * f.s + f.oy}px`;
      num.style.fontSize = `${Math.max(10, 15 * f.s)}px`;
    }

    // The figure keeps the plate's own cover mapping in EVERY orientation:
    // he must sit exactly over the hole the extractor filled behind him, or
    // the fill's soft edge reads as a box around his silhouette.
    person.style.width = `${PERSON.w * f.s}px`;
    person.style.left = `${PERSON.x * f.s + f.ox}px`;
    person.style.top = `${PERSON.y * f.s + f.oy}px`;
  }
  place();
  let resizeId;
  window.addEventListener('resize', () => {
    clearTimeout(resizeId);
    resizeId = setTimeout(place, 140);
  });

  // ---- pointer -------------------------------------------------------------
  const ptr = { tx: 0, ty: 0, x: 0, y: 0, inside: false };
  section.addEventListener('pointermove', (e) => {
    const r = section.getBoundingClientRect();
    ptr.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    ptr.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
    ptr.inside = true;
  }, { passive: true });
  section.addEventListener('pointerleave', () => { ptr.inside = false; });

  // hover: the deck learns something is hot so siblings can ease back
  deck.addEventListener('pointerover', (e) => {
    if (e.target.closest('.g-card')) deck.classList.add('is-hot');
  });
  deck.addEventListener('pointerout', (e) => {
    if (!e.relatedTarget || !e.relatedTarget.closest('.g-card')) {
      deck.classList.remove('is-hot');
    }
  });

  // click: open #projectModal with full details for the selected screen
  const modal = document.getElementById('projectModal');
  const modalBody = document.getElementById('projectModalBody');
  const modalClose = document.getElementById('projectModalClose');
  deck.addEventListener('click', (e) => {
    const btn = e.target.closest('.g-card');
    if (!btn || !modal || !modalBody) return;
    const idx = Number(btn.dataset.i);
    const card = CARDS[idx];
    if (!card) return;
    const info = GALLERY_DETAILS[card.id] || {
      category: 'Architecture & Core Stack',
      status: 'Supporting Technology',
      overview: `${card.title} powers Logeshwaran G's AI, backend, and full-stack software architectures.`,
      problem: 'Modern AI and web applications require reliable, modular engineering layers.',
      solution: `Integrates ${card.title} into scalable, maintainable workflows.`,
      features: ['Integrated across featured projects', 'Production-minded architecture'],
      stack: [card.title],
    };
    modalBody.innerHTML = `
      <p class="proj-modal__eyebrow">${info.category} &middot; ${info.status}</p>
      <h3 class="proj-modal__title" id="projectModalTitle">${card.title}</h3>
      <img src="${card.image}" alt="${card.title} illustrative visual" style="width:100%;max-height:230px;object-fit:cover;border-radius:4px;border:1px solid rgba(255,32,32,0.28);margin:0.85rem 0;">
      <p style="font-size:0.75rem;color:#A1A1AA;margin-top:-0.4rem;margin-bottom:0.65rem;">Illustrative cinematic visual representing ${card.title}.</p>
      <p class="proj-modal__desc">${info.overview}</p>
      <h4 class="proj-modal__subhead">Problem &amp; Solution</h4>
      <p class="proj-modal__desc"><strong style="color:#fff;">Problem:</strong> ${info.problem}<br><strong style="color:#fff;">Solution:</strong> ${info.solution}</p>
      <h4 class="proj-modal__subhead">Key Features</h4>
      <ul class="proj-modal__list">${info.features.map((f) => `<li>${f}</li>`).join('')}</ul>
      <h4 class="proj-modal__subhead">Technology Stack</h4>
      <div class="proj-modal__tags">${info.stack.map((s) => `<span>${s}</span>`).join('')}</div>
      <div style="display:flex;flex-wrap:wrap;gap:0.65rem;margin-top:1.25rem;">
        ${info.repoUrl ? `<a class="btn-cinematic btn-cinematic--ghost" href="${info.repoUrl}" target="_blank" rel="noopener noreferrer">GitHub Repository &nearr;</a>` : ''}
        ${info.demoUrl ? `<a class="btn-cinematic btn-cinematic--primary" href="${info.demoUrl}" target="_blank" rel="noopener noreferrer">Live Demo &nearr;</a>` : ''}
      </div>
    `;
    modal.hidden = false;
    modalClose?.focus();
  });

  // mobile portrait swipe between curated project screens
  let touchX = 0;
  section.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) touchX = e.touches[0].clientX;
  }, { passive: true });
  section.addEventListener('touchend', (e) => {
    if (!portrait || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) < 48) return;
    portraitPage = (portraitPage + 1) % 3;
    place();
  }, { passive: true });

  // ---- the clock -----------------------------------------------------------
  const state = { started: 0, running: false, visible: false, raf: 0, last: 0, set: false };

  const frame = (now) => {
    if (!state.running) return;
    const dt = Math.min(0.05, (now - state.last) / 1000 || 0.016);
    state.last = now;
    const t = reduced ? T4.live + 2 : (now - state.started) / 1000;
    const s = sample4(t);

    // scroll dolly + continuous orbital choreography (always settled & visible)
    const r = section.getBoundingClientRect();
    const room = section.offsetHeight - window.innerHeight;
    const sp = room > 4 ? Math.min(1, Math.max(0, -r.top / room)) : 0;
    const sScroll = sample4(t);

    ptr.x = damp(ptr.x, ptr.inside ? ptr.tx : 0, 2.8, dt);
    ptr.y = damp(ptr.y, ptr.inside ? ptr.ty : 0, 2.8, dt);
    gallery.par.x = ptr.x;
    gallery.par.y = ptr.y;
    gallery.dolly = sp;
    gallery.render(t, sScroll);

    // the deck yaws with the pointer + slow orbital camera sway
    const live = 1;
    const orbitYaw = Math.sin(t * 0.35) * 1.4;
    deck.style.transform =
      `rotateY(${(ptr.x * 2.1 + orbitYaw).toFixed(3)}deg) `
      + `rotateX(${(-ptr.y * 1.4).toFixed(3)}deg) `
      + `scale(${(1 + sp * 0.045).toFixed(4)})`;

    for (let i = 0; i < cards.length; i++) {
      if (portrait && !PORTRAIT.get(i)) continue;
      const el = cards[i];
      const d = CARDS[i].depth;
      const str = 6 + (1 - d) * 26;
      const tx = ptr.x * str;
      const ty = ptr.y * str * 0.55;
      const curveY = portrait ? 0 : (CARDS[i].curveY || 0) + Math.sin(t * 0.45 + i) * 1.5;
      el.style.transform =
        `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) `
        + `rotateY(${curveY.toFixed(2)}deg)`;
      el.style.opacity = '1';
      if (el.style.filter) el.style.filter = '';
    }

    // Rear-facing character stands at final exhibition size & opacity
    person.style.transform =
      `translate3d(${(ptr.x * -9).toFixed(2)}px, `
      + `${(ptr.y * -5).toFixed(2)}px, 0) `
      + `scale(${(1 + sp * 0.025).toFixed(4)})`;
    person.style.opacity = '1';

    state.raf = requestAnimationFrame(frame);
  };

  const start = () => {
    if (state.running) return;
    state.running = true;
    state.last = performance.now();
    if (!state.started) state.started = performance.now();
    state.raf = requestAnimationFrame(frame);
  };
  const stop = () => { state.running = false; cancelAnimationFrame(state.raf); };

  new IntersectionObserver((entries) => {
    for (const e of entries) {
      state.visible = e.isIntersecting;
      if (e.isIntersecting) start(); else stop();
    }
  }, { threshold: 0.22 }).observe(section);

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') stop();
    else if (state.visible) start();
  });

  labels.forEach((el, i) => el.style.setProperty('--li', String(i)));

  // review hook: canvas only (the cards are DOM; screenshot the pane for those)
  window.__shot4 = async (name = 'gallery', at = null) => {
    const t = at !== null ? at : (performance.now() - state.started) / 1000;
    gallery.render(t, sample4(t));
    const url = canvas.toDataURL('image/png');
    await fetch(`/__shot?name=${encodeURIComponent(name)}`, { method: 'POST', body: url });
    return `${canvas.width}x${canvas.height} @ t=${t.toFixed(2)}`;
  };
  window.__gallery = { gallery, state, section };

  return { gallery, section };
}
