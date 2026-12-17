// Scene two: Restored original procedural WebGL Technology Universe.
// Uses Universe (cards, ribbon, particles, shaders2) on a sticky full-screen
// WebGL canvas with hover tooltip and click-to-open cinematic modal.

import { createGL } from '../gl/renderer.js';
import { Universe } from './universe.js';
import { CHAR_STATES } from './characterController.js';

const TECH_INFO = {
  python: {
    name: 'Python',
    category: 'Programming',
    skills: ['Python'],
    purpose: 'Core language for AI engineering, RAG pipelines, NLP workflows, and scalable backend APIs.',
    howUsed: 'Used across backend APIs, NLP classification pipelines, automated examination evaluation, and AI agent orchestration.',
    projects: ['QuantumMentor', 'CX Intelligence & Autonomous Dispute Resolution', 'Online Examination System'],
  },
  fastapi: {
    name: 'FastAPI',
    category: 'Backend Development',
    skills: ['FastAPI'],
    purpose: 'High-performance asynchronous Python REST APIs powering AI services and multi-agent backends.',
    howUsed: 'Builds typed, async REST endpoints for AI inference, RAG retrieval, and multi-agent complaint triage.',
    projects: ['CX Intelligence & Autonomous Dispute Resolution'],
  },
  flask: {
    name: 'Flask',
    category: 'Backend Development',
    skills: ['Flask'],
    purpose: 'Lightweight Python web services, OTP authentication workflows, and database-backed portals.',
    howUsed: 'Powers server-side routing, role-based access, OTP verification, and automated exam result processing.',
    projects: ['Online Examination System'],
  },
  react: {
    name: 'React.js',
    category: 'Frontend Development',
    skills: ['React.js'],
    purpose: 'Component-driven interactive web interfaces and dynamic state management.',
    howUsed: 'Used to build responsive dashboards, interactive learning modules, and custom event web applications.',
    projects: ['QuantumMentor', 'LB Digital Creations'],
  },
  tailwind: {
    name: 'Tailwind CSS',
    category: 'Frontend Development',
    skills: ['Tailwind CSS'],
    purpose: 'Utility-first styling for responsive, modern, high-contrast user interfaces.',
    howUsed: 'Rapidly styles clean, mobile-first layouts and interactive components across web apps.',
    projects: ['QuantumMentor', 'LB Digital Creations'],
  },
  systems: {
    name: 'C · Java · SQL',
    category: 'Programming Foundations',
    skills: ['C', 'Java', 'SQL'],
    purpose: 'Systems programming in C, OOP and data structures in Java, and relational querying with SQL.',
    howUsed: 'Foundation for DSA problem solving (100+ LeetCode problems), memory-aware logic, and structured database queries.',
    projects: ['Online Examination System'],
  },
  rag: {
    name: 'RAG & LLM Applications',
    category: 'Artificial Intelligence',
    skills: ['Retrieval-Augmented Generation (RAG)', 'Large Language Model Applications'],
    purpose: 'Document retrieval pipelines and prompt-driven LLM applications grounded in verified knowledge bases.',
    howUsed: 'Combines semantic document retrieval with LLM reasoning to provide grounded AI mentorship and dispute resolution.',
    projects: ['QuantumMentor', 'CX Intelligence & Autonomous Dispute Resolution'],
  },
  nlp: {
    name: 'Natural Language Processing (NLP)',
    category: 'Artificial Intelligence',
    skills: ['Natural Language Processing (NLP)'],
    purpose: 'Complaint classification, emotion detection, priority prediction, and multilingual AI applications.',
    howUsed: 'Extracts intent, sentiment, and urgency from unstructured text for intelligent routing.',
    projects: ['CX Intelligence & Autonomous Dispute Resolution'],
  },
  multiagent: {
    name: 'Multi-Agent AI',
    category: 'Artificial Intelligence',
    skills: ['Multi-Agent AI'],
    purpose: 'Coordinated agentic workflows for autonomous reasoning and intelligent dispute resolution.',
    howUsed: 'Orchestrates specialized AI agents for classification, retrieval, and decision support.',
    projects: ['CX Intelligence & Autonomous Dispute Resolution', 'AI Robo Twin'],
  },
  postgres: {
    name: 'PostgreSQL',
    category: 'Databases & Caching',
    skills: ['PostgreSQL'],
    purpose: 'Reliable relational persistence for examination systems, academic portals, and case management.',
    howUsed: 'Stores structured user accounts, timed exam submissions, and transactional records.',
    projects: ['Online Examination System'],
  },
  redis: {
    name: 'Redis',
    category: 'Databases & Caching',
    skills: ['Redis'],
    purpose: 'In-memory caching and fast key-value data structures for responsive backend systems.',
    howUsed: 'Accelerates session/OTP caching and reduces latency for repeated API queries.',
    projects: ['Online Examination System', 'CX Intelligence & Autonomous Dispute Resolution'],
  },
  devops: {
    name: 'Git/GitHub · Docker · Vercel',
    category: 'Developer Tools & Deployment',
    skills: ['Git/GitHub', 'Docker', 'Vercel'],
    purpose: 'Collaborative version control, containerized environments, and automated cloud deployments.',
    howUsed: 'Manages version-controlled branches, reproducible containers, and fast static/full-stack deployments.',
    projects: ['QuantumMentor', 'LB Digital Creations'],
  },
};

export async function initUniverse() {
  const section = document.getElementById('universe');
  const canvas = document.getElementById('uniCanvas');
  const tooltip = document.getElementById('uniTooltip');
  const modal = document.getElementById('uniModal');
  const modalBody = document.getElementById('uniModalBody');
  const modalClose = document.getElementById('uniModalClose');
  if (!section || !canvas) return null;

  const gl = createGL(canvas);
  if (!gl) {
    section.classList.add('is-fallback', 'is-on');
    return null;
  }

  const universe = new Universe(canvas, gl);
  await universe.load();

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const characterStatus = await universe.char.init(reduced);
  const state = { visible: false, running: false, started: 0, raf: 0, last: 0 };

  function place() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    universe.resize(window.innerWidth, window.innerHeight, dpr);
  }
  place();

  let resizeId;
  window.addEventListener('resize', () => {
    clearTimeout(resizeId);
    resizeId = setTimeout(place, 140);
  });

  const showTooltip = (idx, clientX, clientY) => {
    if (!tooltip) return;
    if (idx < 0) {
      tooltip.hidden = true;
      return;
    }
    const card = universe.cards[idx];
    const info = card ? TECH_INFO[card.name] : null;
    if (!info) {
      tooltip.hidden = true;
      return;
    }
    tooltip.innerHTML = `<small>${info.category}</small><strong>${info.name}</strong><span>${info.purpose}</span>`;
    tooltip.style.left = `${Math.min(window.innerWidth - 270, Math.max(16, clientX + 18))}px`;
    tooltip.style.top = `${Math.min(window.innerHeight - 130, Math.max(80, clientY - 16))}px`;
    tooltip.hidden = false;
  };

  let lastTrigger = null;
  const openTechModal = (idx) => {
    if (!modal || !modalBody || idx < 0) return;
    const card = universe.cards[idx];
    const info = card ? TECH_INFO[card.name] : null;
    if (!info) return;
    lastTrigger = document.activeElement;
    universe.char.setState(idx < 6 ? CHAR_STATES.PRESENT_LEFT : CHAR_STATES.PRESENT_RIGHT);
    modalBody.innerHTML = `
      <div class="uni-modal__head">
        <img class="uni-modal__logo" src="public/tools/${card.name}.png" alt="${info.name} logo" width="64" height="48">
        <div>
          <p class="proj-modal__eyebrow">${info.category}</p>
          <h3 class="proj-modal__title" id="uniModalTitle">${info.name}</h3>
        </div>
      </div>
      <p class="proj-modal__desc">${info.purpose}</p>
      <h4 class="proj-modal__subhead">How I Use It</h4>
      <p class="proj-modal__desc">${info.howUsed}</p>
      <h4 class="proj-modal__subhead">Included Technologies</h4>
      <div class="proj-modal__tags">
        ${info.skills.map((s) => `<span>${s}</span>`).join('')}
      </div>
      <h4 class="proj-modal__subhead">Related Portfolio Projects</h4>
      <div class="proj-modal__tags">
        ${info.projects.map((p) => `<span>${p}</span>`).join('')}
      </div>
    `;
    modal.hidden = false;
    modalClose?.focus();
  };

  const closeTechModal = () => {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    universe.char.setState(CHAR_STATES.RETURN_IDLE);
    if (lastTrigger && lastTrigger.focus) lastTrigger.focus();
  };

  modalClose?.addEventListener('click', closeTechModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeTechModal();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeTechModal();
  });

  section.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    const cx = e.clientX - r.left;
    const cy = e.clientY - r.top;
    universe.pointer.tx = (cx / Math.max(1, r.width)) * 2 - 1;
    universe.pointer.ty = (cy / Math.max(1, r.height)) * 2 - 1;
    universe.pointer.inside = true;
    const hit = universe.pick(cx, cy);
    universe.hovered = hit;
    canvas.style.cursor = hit >= 0 ? 'pointer' : '';
    showTooltip(hit, e.clientX, e.clientY);
    if (!modal || modal.hidden) {
      if (hit >= 0) {
        universe.char.setState(hit < 6 ? CHAR_STATES.LOOK_LEFT : CHAR_STATES.LOOK_RIGHT, {
          x: universe.pointer.tx,
          y: -universe.pointer.ty,
        });
      } else if (universe.pointer.ty < -0.45) {
        universe.char.setState(CHAR_STATES.LOOK_UP, { x: universe.pointer.tx, y: 0.7 });
      } else if (
        universe.char.state === CHAR_STATES.LOOK_LEFT ||
        universe.char.state === CHAR_STATES.LOOK_RIGHT ||
        universe.char.state === CHAR_STATES.LOOK_UP
      ) {
        universe.char.setState(CHAR_STATES.RETURN_IDLE);
      }
    }
  }, { passive: true });

  section.addEventListener('pointerleave', () => {
    universe.pointer.inside = false;
    universe.hovered = -1;
    canvas.style.cursor = '';
    if (tooltip) tooltip.hidden = true;
    if (!modal || modal.hidden) {
      universe.char.setState(CHAR_STATES.RETURN_IDLE);
    }
  });

  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    const hit = universe.pick(e.clientX - r.left, e.clientY - r.top);
    if (hit >= 0) openTechModal(hit);
  });

  // Mobile technology group switcher + swipe support
  const mobileBtns = Array.from(section.querySelectorAll('[data-uni-group]'));
  const setMobileGroup = (group) => {
    universe.mobileGroup = group;
    mobileBtns.forEach((btn) => {
      const active = Number(btn.dataset.uniGroup) === group;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  };
  mobileBtns.forEach((btn) => {
    btn.addEventListener('click', () => setMobileGroup(Number(btn.dataset.uniGroup)));
  });
  let touchStartX = 0;
  section.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) touchStartX = e.touches[0].clientX;
  }, { passive: true });
  section.addEventListener('touchend', (e) => {
    if (!universe.portrait || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) < 48) return;
    const next = dx < 0
      ? (universe.mobileGroup + 1) % 3
      : (universe.mobileGroup + 2) % 3;
    setMobileGroup(next);
  }, { passive: true });

  const frame = (now) => {
    if (!state.running) return;
    const dt = Math.min(0.05, (now - state.last) / 1000 || 0.016);
    state.last = now;
    const t = reduced ? 6.0 : (now - state.started) / 1000;

    const r = section.getBoundingClientRect();
    const travel = Math.max(1, section.offsetHeight - window.innerHeight);
    const scroll = Math.max(0, Math.min(1, -r.top / travel));
    if (scroll >= 0.94 && universe.char.state !== CHAR_STATES.WALK_OUT) {
      universe.char.setState(CHAR_STATES.WALK_OUT);
    }

    universe.render(t, dt, scroll);
    if (!reduced) {
      state.raf = requestAnimationFrame(frame);
    }
  };

  const start = () => {
    if (state.running) return;
    state.running = true;
    section.classList.add('is-on');
    universe.char.resume();
    if (!state.started && !reduced) universe.char.setState(CHAR_STATES.WALK_IN);
    state.last = performance.now();
    if (!state.started) state.started = performance.now();
    state.raf = requestAnimationFrame(frame);
  };

  const stop = () => {
    state.running = false;
    universe.char.pause();
    cancelAnimationFrame(state.raf);
  };

  new IntersectionObserver((entries) => {
    for (const e of entries) {
      state.visible = e.isIntersecting;
      if (e.isIntersecting) start();
      else stop();
    }
  }, { threshold: 0.1 }).observe(section);

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') stop();
    else if (state.visible) start();
  });

  return { universe, section, openTechModal, characterStatus };
}
