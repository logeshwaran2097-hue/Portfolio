// Hydrates and animates all portfolio sections from PORTFOLIO_CONFIG.
import { PORTFOLIO_CONFIG } from './data/portfolioConfig.js';
import { createScreenAnimator } from './scene4/screenAnimators.js';
import { initCinematicStages } from './scene5/cinematicStages.js';

export function initPortfolioSections() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  initActiveNavHighlighting();
  initScrollProgress();
  initCinematicReveals(reduced);
  initCounters(reduced);
  initProjectsShowcase(reduced);
  initCinematicStages(reduced);
  initContactForm();
  initPhoneVisibility();
}

function initScrollProgress() {
  const bar = document.getElementById('scrollProgress');
  if (!bar) return;
  const update = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (window.scrollY / max) * 100));
    bar.style.width = `${pct.toFixed(2)}%`;
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
}

function initCinematicReveals(reduced) {
  const items = [...document.querySelectorAll('.c-reveal')];
  if (!items.length) return;
  if (reduced || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
  );
  items.forEach((el) => io.observe(el));
}

function initActiveNavHighlighting() {
  const links = [...document.querySelectorAll('.hdr__nav a, .menu a')];
  const sectionIds = [
    'home', 'about', 'universe', 'education', 'chrono',
    'projects-showcase', 'experience', 'entrepreneurship', 'contact',
  ];
  const targets = sectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (!targets.length || !('IntersectionObserver' in window)) return;

  const setActive = (id) => {
    const hash = id === 'home' ? '#home' : `#${id}`;
    links.forEach((a) => {
      const href = a.getAttribute('href');
      a.classList.toggle('is-active', href === hash);
    });
  };

  setActive('home');
  window.addEventListener('scroll', () => {
    if (window.scrollY < window.innerHeight * 0.45) setActive('home');
  }, { passive: true });

  new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          setActive(entry.target.id);
        }
      }
    },
    { threshold: 0.25, rootMargin: '-15% 0px -45% 0px' },
  ).observe(document.getElementById('home') || targets[0]);

  targets.forEach((sec) => {
    new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { threshold: 0.22, rootMargin: '-15% 0px -45% 0px' },
    ).observe(sec);
  });
}

function initCounters(reduced) {
  const counters = [...document.querySelectorAll('[data-count-target]')];
  if (!counters.length) return;

  const animate = (el) => {
    if (el.dataset.counted === '1') return;
    el.dataset.counted = '1';
    const target = Number(el.dataset.countTarget || 0);
    const suffix = el.dataset.countSuffix || '';
    const pad = Number(el.dataset.countPad || 0);
    const fmt = (n) => {
      const s = pad > 0 ? String(n).padStart(pad, '0') : String(n);
      return `${s}${suffix}`;
    };
    if (reduced || target <= 1) {
      el.textContent = fmt(target);
      return;
    }
    const start = performance.now();
    const dur = 1100;
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = fmt(target);
    };
    requestAnimationFrame(step);
  };

  if (!('IntersectionObserver' in window)) {
    counters.forEach(animate);
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          animate(entry.target);
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.35 },
  );
  counters.forEach((c) => io.observe(c));
}

function initProjectsShowcase(reduced) {
  const section = document.getElementById('projects-showcase');
  const bgCanvas = document.getElementById('projBgCanvas');
  const filterWrap = document.getElementById('projectFilters');
  const grid = document.getElementById('projectGrid');
  const modal = document.getElementById('projectModal');
  const modalBody = document.getElementById('projectModalBody');
  const modalClose = document.getElementById('projectModalClose');
  if (!filterWrap || !grid) return;

  // Shared particle & spotlight environment (pauses offscreen)
  let showcaseVisible = false;
  let activeAnimators = [];
  if (section && bgCanvas && !reduced) {
    const bctx = bgCanvas.getContext('2d');
    const pts = Array.from({ length: 42 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.9 + Math.random() * 1.8,
      vx: (Math.random() - 0.5) * 0.014,
      vy: -0.008 - Math.random() * 0.016,
      gold: Math.random() > 0.68,
    }));
    const resizeBg = () => {
      bgCanvas.width = section.clientWidth || 1200;
      bgCanvas.height = section.clientHeight || 800;
    };
    resizeBg();
    window.addEventListener('resize', resizeBg);
    let rafBg = 0;
    let lastBg = 0;
    const drawBg = (now) => {
      if (!showcaseVisible) { rafBg = 0; return; }
      const dt = Math.min(0.05, (now - lastBg) / 1000 || 0.016);
      lastBg = now;
      const t = now / 1000;
      if (bctx) {
        const W = bgCanvas.width;
        const H = bgCanvas.height;
        bctx.clearRect(0, 0, W, H);
        for (const p of pts) {
          p.x = (p.x + p.vx * dt + 1) % 1;
          p.y = (p.y + p.vy * dt + 1) % 1;
          bctx.fillStyle = p.gold ? 'rgba(212, 175, 55, 0.35)' : 'rgba(255, 36, 36, 0.32)';
          bctx.beginPath();
          bctx.arc(p.x * W, p.y * H, p.r, 0, Math.PI * 2);
          bctx.fill();
        }
      }
      for (const fn of activeAnimators) fn(t);
      rafBg = requestAnimationFrame(drawBg);
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => {
        showcaseVisible = e.isIntersecting;
        if (showcaseVisible && !rafBg) {
          lastBg = performance.now();
          rafBg = requestAnimationFrame(drawBg);
        }
      }, { threshold: 0.08 }).observe(section);
    }
  }

  const filters = [
    'All Projects',
    'Artificial Intelligence',
    'Web Development',
    'Digital Twin',
    'Education',
  ];

  let activeFilter = 'All Projects';
  let lastTrigger = null;

  const renderFilters = () => {
    filterWrap.innerHTML = '';
    filters.forEach((label) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `proj-filter${activeFilter === label ? ' is-active' : ''}`;
      btn.textContent = label;
      btn.addEventListener('click', () => {
        activeFilter = label;
        renderFilters();
        renderCards();
      });
      filterWrap.appendChild(btn);
    });
  };

  const openModal = (project, triggerEl) => {
    if (!modal || !modalBody) return;
    lastTrigger = triggerEl || null;
    modalBody.innerHTML = `
      <p class="proj-modal__eyebrow">${project.number} · ${project.category}</p>
      <h3 class="proj-modal__title" id="projectModalTitle">${project.title}</h3>
      <span class="proj-modal__status">Status: ${project.status}</span>
      ${project.poster ? `<img src="${project.poster}" alt="${project.title} illustrative visual" style="width:100%;max-height:220px;object-fit:cover;border-radius:4px;border:1px solid rgba(255,36,36,0.3);margin:0.85rem 0;">` : ''}
      <p class="proj-modal__desc">${project.description}</p>

      <div class="proj-modal__preview">
        <span class="proj-modal__preview-label">${project.previewLabel}</span>
        <div class="proj-modal__preview-pills">
          ${project.previewMetrics.map((m) => `<span>${m}</span>`).join('')}
        </div>
      </div>

      <h4 class="proj-modal__subhead">Confirmed Features</h4>
      <ul class="proj-modal__list">
        ${project.features.map((f) => `<li>${f}</li>`).join('')}
      </ul>

      <h4 class="proj-modal__subhead">Technologies</h4>
      <div class="proj-modal__tags">
        ${project.tech.map((t) => `<span>${t}</span>`).join('')}
      </div>
    `;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modalClose?.focus();
  };

  const closeModal = () => {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger) lastTrigger.focus();
  };

  modalClose?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  const renderCards = () => {
    const items =
      activeFilter === 'All Projects'
        ? PORTFOLIO_CONFIG.projects
        : PORTFOLIO_CONFIG.projects.filter(
            (p) => p.filterGroup === activeFilter || p.secondaryFilter === activeFilter,
          );

    grid.innerHTML = '';
    activeAnimators = [];
    items.forEach((project, idx) => {
      const card = document.createElement('article');
      card.className = 'proj-card c-reveal is-in';
      card.style.setProperty('--pi', String(idx));
      card.innerHTML = `
        <div class="proj-card__media g-card__in">
          <img class="proj-card__img" src="${project.poster}" alt="${project.title} illustrative visual" loading="lazy" decoding="async">
          <span class="proj-card__sheen" aria-hidden="true"></span>
          <span class="proj-card__badge">${project.status}</span>
        </div>
        <div class="proj-card__body">
          <div class="proj-card__top">
            <span class="proj-card__num">${project.number} · ${project.category}</span>
          </div>
          <h3 class="proj-card__title">${project.title}</h3>
          <p class="proj-card__desc">${project.description}</p>
          <div class="proj-card__preview">
            <small>${project.previewLabel}</small>
            <div class="proj-card__metrics">
              ${project.previewMetrics.map((m) => `<span>${m}</span>`).join('')}
            </div>
          </div>
          <div class="proj-card__tags">
            ${project.tech.map((t) => `<span>${t}</span>`).join('')}
          </div>
          <div class="proj-card__actions">
            <button type="button" class="proj-card__btn">View Details</button>
          </div>
        </div>
      `;
      if (!reduced && project.animId) {
        const anim = createScreenAnimator(card, project.animId);
        if (anim) activeAnimators.push(anim);
      }
      if (!reduced) {
        card.addEventListener('pointermove', (e) => {
          const r = card.getBoundingClientRect();
          const mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
          const my = ((e.clientY - r.top) / r.height - 0.5) * 2;
          card.style.setProperty('--rx', `${(-my * 4.5).toFixed(2)}deg`);
          card.style.setProperty('--ry', `${(mx * 4.5).toFixed(2)}deg`);
          card.style.setProperty('--mx', `${((mx + 1) * 50).toFixed(1)}%`);
          card.style.setProperty('--my', `${((my + 1) * 50).toFixed(1)}%`);
        }, { passive: true });
        card.addEventListener('pointerleave', () => {
          card.style.setProperty('--rx', '0deg');
          card.style.setProperty('--ry', '0deg');
        });
      }
      card.querySelector('.proj-card__btn').addEventListener('click', (e) => {
        openModal(project, e.currentTarget);
      });
      grid.appendChild(card);
    });
  };

  renderFilters();
  renderCards();
}

function initContactForm() {
  const form = document.getElementById('contactForm');
  const feedback = document.getElementById('contactFeedback');
  if (!form || !feedback) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.querySelector('#cName')?.value.trim() || '';
    const email = form.querySelector('#cEmail')?.value.trim() || '';
    const subject = form.querySelector('#cSubject')?.value.trim() || '';
    const message = form.querySelector('#cMessage')?.value.trim() || '';

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (name.length < 2) {
      feedback.textContent = 'Please enter your full name (at least 2 characters).';
      feedback.className = 'contact-feedback is-error';
      return;
    }
    if (!emailOk) {
      feedback.textContent = 'Please enter a valid email address.';
      feedback.className = 'contact-feedback is-error';
      return;
    }
    if (subject.length < 2 || message.length < 8) {
      feedback.textContent = 'Please enter a subject and a message (at least 8 characters).';
      feedback.className = 'contact-feedback is-error';
      return;
    }

    const mailSubject = encodeURIComponent(`[Portfolio] ${subject} — ${name}`);
    const mailBody = encodeURIComponent(
      `Name: ${name}\nReply Email: ${email}\n\n${message}`,
    );
    const mailtoUrl = `mailto:${PORTFOLIO_CONFIG.personal.email}?subject=${mailSubject}&body=${mailBody}`;

    feedback.innerHTML =
      'No backend mailer is configured on this static site — opening your email client to compose this message directly to ' +
      `<a href="${mailtoUrl}">${PORTFOLIO_CONFIG.personal.email}</a>.`;
    feedback.className = 'contact-feedback is-info';
    window.location.href = mailtoUrl;
  });
}

function initPhoneVisibility() {
  const phoneEls = document.querySelectorAll('[data-phone-link]');
  phoneEls.forEach((el) => {
    if (!PORTFOLIO_CONFIG.personal.showPhone) {
      el.hidden = true;
    }
  });
}
