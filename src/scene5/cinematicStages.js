// Unified 3D/Canvas Motion Controller for:
//   - Scene 07: Hackathon Exhibition Hall (#expCanvas)
//   - Scene 09a: Algorithm Intelligence Laboratory (#algoBgCanvas + real #algoCanvas)
//   - Scene 09b: 3D Orbital Professional Identity Network (#idNetCanvas + 6 orbital nodes)
//   - Scene 10: Futuristic Communication Universe (#contactCanvas)
//
// Pauses offscreen via IntersectionObserver and respects prefers-reduced-motion.

export function initCinematicStages(reduced = false) {
  initCanvasStage('expCanvas', 'experience', reduced, drawHackathonHall);
  initInnovationArenaScreens(reduced);
  initCanvasStage('algoBgCanvas', 'problem-solving', reduced, drawAlgoBg);
  initOrbitalIdentityNetwork(reduced);
  initCanvasStage('contactCanvas', 'contact', reduced, drawContactRadar);
  initRealAlgorithms(reduced);
}

function initInnovationArenaScreens(reduced) {
  const stage = document.getElementById('arenaStage');
  const canvases = [...document.querySelectorAll('.arena-screen__viz')];
  if (!stage || !canvases.length) return;

  stage.querySelectorAll('.arena-screen').forEach((card) => {
    card.addEventListener('pointerenter', () => stage.classList.add('is-hovering'));
    card.addEventListener('pointerleave', () => stage.classList.remove('is-hovering'));
  });

  let visible = false;
  let raf = 0;

  const drawOne = (canvas, kind, t) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    if (kind === 'ai-thinkers') {
      const pts = [[65, 85], [155, 45], [155, 125], [250, 85], [325, 85]];
      const labels = ['NLP', 'RAG', 'Agent', 'Core', 'Demo'];
      ctx.strokeStyle = 'rgba(255, 41, 41, 0.48)';
      ctx.lineWidth = 2;
      for (const [a, b] of [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]]) {
        ctx.beginPath();
        ctx.moveTo(pts[a][0], pts[a][1]);
        ctx.lineTo(pts[b][0], pts[b][1]);
        ctx.stroke();
      }
      const active = Math.floor(t * 1.5) % pts.length;
      pts.forEach(([x, y], i) => {
        ctx.fillStyle = i === active ? '#D4AF37' : '#180B0D';
        ctx.strokeStyle = i === active ? '#FFFFFF' : '#FF2929';
        ctx.beginPath();
        ctx.arc(x, y, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = i === active ? '#050505' : '#F5F1EA';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(labels[i], x - 11, y + 4);
      });
    } else if (kind === 'collab') {
      const boxes = [['UI', 45], ['API', 165], ['DB/AI', 285]];
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(95, 85);
      ctx.lineTo(285, 85);
      ctx.stroke();
      const px = 95 + ((t * 120) % 190);
      ctx.fillStyle = '#FF2929';
      ctx.beginPath();
      ctx.arc(px, 85, 5, 0, Math.PI * 2);
      ctx.fill();
      for (const [lbl, x] of boxes) {
        ctx.fillStyle = 'rgba(24, 10, 12, 0.92)';
        ctx.strokeStyle = '#D4AF37';
        ctx.fillRect(x, 60, 60, 50);
        ctx.strokeRect(x, 60, 60, 50);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 11px monospace';
        ctx.fillText(lbl, x + 14, 89);
      }
    } else if (kind === 'git') {
      ctx.strokeStyle = '#FF2929';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(45, 55);
      ctx.lineTo(335, 55);
      ctx.stroke();
      ctx.strokeStyle = '#D4AF37';
      ctx.beginPath();
      ctx.moveTo(105, 55);
      ctx.quadraticCurveTo(145, 120, 195, 120);
      ctx.lineTo(265, 120);
      ctx.quadraticCurveTo(295, 120, 315, 55);
      ctx.stroke();
      const active = Math.floor(t * 1.4) % 4;
      [[65, 55], [145, 108], [235, 120], [315, 55]].forEach(([x, y], i) => {
        ctx.fillStyle = i === active ? '#D4AF37' : '#FF2929';
        ctx.beginPath();
        ctx.arc(x, y, 6.5, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      const lines = ['const agent = initAI();', 'await rag.retrieve(q);', 'tests: 10 passed', 'build: ready ✓'];
      const active = Math.floor(t * 1.2) % lines.length;
      ctx.font = '12px monospace';
      lines.forEach((ln, i) => {
        ctx.fillStyle = i === active ? '#D4AF37' : 'rgba(245, 241, 234, 0.55)';
        ctx.fillText(`> ${ln}`, 36, 48 + i * 28);
      });
    }
  };

  const frame = (now) => {
    if (!visible && !reduced) { raf = 0; return; }
    const t = reduced ? 1.2 : now / 1000;
    canvases.forEach((c) => drawOne(c, c.dataset.arenaViz, t));
    if (!reduced) raf = requestAnimationFrame(frame);
  };

  if (reduced) {
    frame(1200);
    return;
  }
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) raf = requestAnimationFrame(frame);
  }, { threshold: 0.08 }).observe(stage);
}

function initCanvasStage(canvasId, sectionId, reduced, drawFn) {
  const canvas = document.getElementById(canvasId);
  const section = document.getElementById(sectionId);
  if (!canvas || !section) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  const pts = Array.from({ length: 48 }, () => ({
    x: Math.random(),
    y: Math.random(),
    z: 0.2 + Math.random() * 0.8,
    r: 0.8 + Math.random() * 2.0,
    gold: Math.random() > 0.55,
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
  }

  let visible = false;
  let raf = 0;
  const frame = (now) => {
    if (!visible && !reduced) { raf = 0; return; }
    ptr.x += (ptr.tx - ptr.x) * 0.08;
    ptr.y += (ptr.ty - ptr.y) * 0.08;
    const t = reduced ? 1.2 : now / 1000;
    drawFn(ctx, canvas.width, canvas.height, t, ptr, pts);
    if (!reduced) raf = requestAnimationFrame(frame);
  };

  if (reduced) {
    frame(1200);
    return;
  }

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) raf = requestAnimationFrame(frame);
  }, { threshold: 0.06 }).observe(section);
}

function drawHackathonHall(ctx, W, H, t, ptr, pts) {
  ctx.clearRect(0, 0, W, H);
  const cx = W * 0.5 + ptr.x * 28;
  const cy = H * 0.78 + ptr.y * 14;

  // Reflective circular exhibition floor rings
  for (let i = 1; i <= 4; i++) {
    const rx = W * (0.14 + i * 0.11);
    const ry = H * (0.04 + i * 0.032);
    ctx.strokeStyle = i === 2
      ? `rgba(212, 175, 55, ${0.28 + 0.1 * Math.sin(t + i)})`
      : `rgba(255, 41, 41, ${0.22 - i * 0.03})`;
    ctx.lineWidth = i === 2 ? 2 : 1.2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Overhead rotating ceiling rings
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.16)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(W * 0.5 - ptr.x * 16, H * 0.1, W * 0.34, H * 0.07, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Golden energy arc linking Offline (left) -> Total (center) -> Online (right)
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W * 0.22, H * 0.33);
  ctx.quadraticCurveTo(W * 0.5, H * 0.25 + Math.sin(t * 1.4) * 14, W * 0.78, H * 0.33);
  ctx.stroke();

  // Drifting golden & crimson particles
  for (const p of pts) {
    const px = ((p.x + t * 0.012 * p.z + ptr.x * 0.03 * p.z) % 1 + 1) % 1;
    const py = ((p.y - t * 0.018 * p.z + ptr.y * 0.02 * p.z) % 1 + 1) % 1;
    ctx.fillStyle = p.gold ? 'rgba(212, 175, 55, 0.42)' : 'rgba(255, 41, 41, 0.34)';
    ctx.beginPath();
    ctx.arc(px * W, py * H, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawAlgoBg(ctx, W, H, t, ptr, pts) {
  ctx.clearRect(0, 0, W, H);
  const cx = W * 0.5 + ptr.x * 20;
  const cy = H * 0.5 + ptr.y * 16;

  // Holographic rings behind 100+ counter & algo lab
  for (let i = 1; i <= 3; i++) {
    ctx.strokeStyle = i === 2 ? 'rgba(212, 175, 55, 0.22)' : 'rgba(255, 41, 41, 0.18)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.min(W, H) * (0.18 + i * 0.11), t * 0.2 * (i % 2 ? 1 : -1), t * 0.2 * (i % 2 ? 1 : -1) + Math.PI * 1.65);
    ctx.stroke();
  }

  for (const p of pts) {
    const px = ((p.x + t * 0.01 * p.z) % 1 + 1) % 1;
    const py = ((p.y - t * 0.014 * p.z) % 1 + 1) % 1;
    ctx.fillStyle = p.gold ? 'rgba(212, 175, 55, 0.35)' : 'rgba(255, 41, 41, 0.30)';
    ctx.beginPath();
    ctx.arc(px * W, py * H, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawContactRadar(ctx, W, H, t, ptr, pts) {
  ctx.clearRect(0, 0, W, H);
  const cx = W * 0.28 + ptr.x * 22;
  const cy = H * 0.52 + ptr.y * 18;

  // Rotating radar rings & expanding communication signal waves
  for (let i = 1; i <= 4; i++) {
    const r = Math.min(W, H) * (0.09 * i);
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(212, 175, 55, 0.20)' : 'rgba(255, 41, 41, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const pulseR = ((t * 58) % (Math.min(W, H) * 0.42));
  ctx.strokeStyle = `rgba(255, 41, 41, ${Math.max(0, 0.38 - pulseR / 420)})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
  ctx.stroke();

  // Radar sweep line
  const ang = t * 0.65;
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(ang) * 210, cy + Math.sin(ang) * 210);
  ctx.stroke();

  for (const p of pts) {
    const px = ((p.x + t * 0.015 * p.z) % 1 + 1) % 1;
    const py = ((p.y + Math.sin(t + p.x * 6) * 0.02) % 1 + 1) % 1;
    ctx.fillStyle = p.gold ? 'rgba(212, 175, 55, 0.36)' : 'rgba(255, 41, 41, 0.32)';
    ctx.beginPath();
    ctx.arc(px * W, py * H, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function initOrbitalIdentityNetwork(reduced) {
  const stage = document.getElementById('idNetStage');
  const canvas = document.getElementById('idNetCanvas');
  const nodes = [...document.querySelectorAll('#idNetStage .id-node')];
  if (!stage || !canvas || !nodes.length) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let hovered = -1;
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  nodes.forEach((n, idx) => {
    n.addEventListener('pointerenter', () => {
      hovered = idx;
      stage.classList.add('is-hovering');
      nodes.forEach((el, j) => el.classList.toggle('is-focus', j === idx));
    });
    n.addEventListener('pointerleave', () => {
      hovered = -1;
      stage.classList.remove('is-hovering');
      nodes.forEach((el) => el.classList.remove('is-focus'));
    });
  });

  if (!reduced) {
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      ptr.tx = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
      ptr.ty = ((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1;
    }, { passive: true });
    stage.addEventListener('pointerleave', () => { ptr.tx = 0; ptr.ty = 0; });
  }

  const resize = () => {
    canvas.width = stage.clientWidth || 960;
    canvas.height = stage.clientHeight || 460;
  };
  resize();
  window.addEventListener('resize', resize);

  let visible = false;
  let raf = 0;
  let orbitAngle = 0;
  let last = 0;

  const frame = (now) => {
    if (!visible && !reduced) { raf = 0; return; }
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    const mobile = window.innerWidth <= 760;

    ptr.x += (ptr.tx - ptr.x) * 0.08;
    ptr.y += (ptr.ty - ptr.y) * 0.08;
    // Pause rotation when hovering a node
    if (!reduced && hovered < 0 && !mobile) {
      orbitAngle += dt * 0.22;
    }

    const W = canvas.width;
    const H = canvas.height;
    const cx = W * 0.5 + ptr.x * 16;
    const cy = H * 0.5 + ptr.y * 10;
    ctx.clearRect(0, 0, W, H);

    // Three rotating orbital rings around central LG monogram
    for (let r = 1; r <= 3; r++) {
      ctx.strokeStyle = r === 2 ? 'rgba(212, 175, 55, 0.34)' : 'rgba(255, 41, 41, 0.26)';
      ctx.lineWidth = r === 2 ? 1.8 : 1.2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, W * (0.14 + r * 0.085), H * (0.14 + r * 0.085), orbitAngle * (r % 2 ? 0.3 : -0.25), 0, Math.PI * 2);
      ctx.stroke();
    }

    if (!mobile) {
      const rx = W * 0.34;
      const ry = H * 0.33;
      nodes.forEach((el, i) => {
        const a = orbitAngle + (i / nodes.length) * Math.PI * 2;
        const x = cx + Math.cos(a) * rx;
        const y = cy + Math.sin(a) * ry;
        const depth = (Math.sin(a) + 1) * 0.5; // 0..1
        const scale = hovered === i ? 1.12 : 0.88 + depth * 0.20;
        el.style.left = `${x.toFixed(1)}px`;
        el.style.top = `${y.toFixed(1)}px`;
        el.style.zIndex = hovered === i ? '20' : String(5 + Math.round(depth * 10));
        el.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(3)})`;

        // Draw animated energy line + traveling pulse from LG core to each orbital node
        ctx.strokeStyle = hovered === i ? 'rgba(212, 175, 55, 0.85)' : 'rgba(255, 41, 41, 0.32)';
        ctx.lineWidth = hovered === i ? 2.2 : 1.2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(x, y);
        ctx.stroke();

        const pf = ((now / 1600 + i * 0.16) % 1);
        const px = cx + (x - cx) * pf;
        const py = cy + (y - cy) * pf;
        ctx.fillStyle = hovered === i ? '#D4AF37' : '#FF2929';
        ctx.beginPath();
        ctx.arc(px, py, hovered === i ? 3.5 : 2.3, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      nodes.forEach((el) => {
        el.style.left = '';
        el.style.top = '';
        el.style.transform = '';
      });
    }

    if (!reduced) raf = requestAnimationFrame(frame);
  };

  if (reduced) {
    visible = true;
    frame(0);
    return;
  }

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }, { threshold: 0.08 }).observe(stage);
}

function initRealAlgorithms(reduced) {
  const canvas = document.getElementById('algoCanvas');
  const tabs = [...document.querySelectorAll('#algoTabs .algo-pill')];
  const titleEl = document.getElementById('algoTitle');
  const captionEl = document.getElementById('algoCaption');
  if (!canvas || !tabs.length) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const meta = {
    'binary-search': ['Binary Search', 'Target = 72 · Narrowing [lo, mid, hi]'],
    arrays: ['Arrays & Bubble Sort', 'Real step-by-step compare & swap'],
    'two-pointers': ['Two Pointers', 'Converging Left & Right indices'],
    strings: ['Strings', 'Sliding window substring scan'],
    'linked-lists': ['Linked Lists', 'Node -> next pointer traversal'],
    'stacks-queues': ['Stacks & Queues', 'LIFO push/pop & FIFO enqueue/dequeue'],
    trees: ['Binary Tree', 'Preorder / Inorder traversal illumination'],
    graphs: ['Graph BFS / DFS', 'Level-by-level connected edge traversal'],
    dp: ['Dynamic Programming', 'Tabulating dp[i][j] optimal subproblems'],
  };

  // Precompute deterministic real Bubble Sort frames
  const sortFrames = [];
  const arr = [68, 24, 92, 41, 15, 83, 52, 34];
  for (let i = 0; i < arr.length; i++) {
    for (let j = 0; j < arr.length - i - 1; j++) {
      sortFrames.push({ arr: [...arr], a: j, b: j + 1 });
      if (arr[j] > arr[j + 1]) [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
    }
  }
  sortFrames.push({ arr: [...arr], a: -1, b: -1 });

  let mode = 'binary-search';
  let visible = false;
  let playing = true;
  let speed = 1;
  let simTime = 0;
  let lastNow = 0;
  let raf = 0;

  const playBtn = document.getElementById('algoPlayPause');
  const replayBtn = document.getElementById('algoReplay');
  const speedBtn = document.getElementById('algoSpeed');
  playBtn?.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Pause' : 'Play';
  });
  replayBtn?.addEventListener('click', () => {
    simTime = 0;
    playing = true;
    if (playBtn) playBtn.textContent = 'Pause';
  });
  speedBtn?.addEventListener('click', () => {
    speed = speed === 1 ? 2 : speed === 2 ? 0.5 : 1;
    speedBtn.textContent = `${speed}x`;
  });

  tabs.forEach((btn) => {
    const activate = () => {
      mode = btn.dataset.algo || 'binary-search';
      simTime = 0;
      tabs.forEach((b) => b.classList.toggle('is-active', b === btn));
      const [t, c] = meta[mode] || meta['binary-search'];
      if (titleEl) titleEl.textContent = t;
      if (captionEl) captionEl.textContent = c;
    };
    btn.addEventListener('click', activate);
    btn.addEventListener('pointerenter', activate);
  });

  const draw = (now) => {
    if (!visible && !reduced) { raf = 0; return; }
    const dt = Math.min(0.05, (now - lastNow) / 1000 || 0.016);
    lastNow = now;
    if (playing && !reduced) simTime += dt * speed;
    const t = reduced ? 1.5 : simTime;
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    if (mode === 'arrays') {
      const f = sortFrames[Math.floor(t * 3.2) % sortFrames.length];
      for (let i = 0; i < f.arr.length; i++) {
        const bw = 38;
        const x = 44 + i * 50;
        const bh = (f.arr[i] / 100) * 160;
        const y = 215 - bh;
        const hot = i === f.a || i === f.b;
        ctx.fillStyle = hot ? '#D4AF37' : 'rgba(255, 41, 41, 0.8)';
        ctx.fillRect(x, y, bw, bh);
        ctx.fillStyle = '#F5F1EA';
        ctx.font = '11px monospace';
        ctx.fillText(String(f.arr[i]), x + 11, 234);
      }
    } else if (mode === 'binary-search' || mode === 'two-pointers') {
      const vals = [12, 24, 31, 45, 56, 63, 72, 81, 89, 96];
      const step = Math.floor(t * 1.1) % 4;
      const lo = mode === 'binary-search' ? [0, 5, 5, 6][step] : step;
      const hi = mode === 'binary-search' ? [9, 9, 7, 6][step] : 9 - step;
      const mid = Math.floor((lo + hi) / 2);
      for (let i = 0; i < vals.length; i++) {
        const bw = 34;
        const x = 32 + i * 42;
        const bh = (vals[i] / 100) * 165;
        const y = 215 - bh;
        const inRange = i >= lo && i <= hi;
        const isMid = i === mid && mode === 'binary-search';
        ctx.fillStyle = isMid ? '#D4AF37' : inRange ? 'rgba(255, 41, 41, 0.85)' : 'rgba(255, 255, 255, 0.14)';
        ctx.fillRect(x, y, bw, bh);
        ctx.fillStyle = '#F5F1EA';
        ctx.font = '11px monospace';
        ctx.fillText(String(vals[i]), x + 8, 234);
      }
    } else if (mode === 'trees' || mode === 'graphs') {
      const pts = [[240, 48], [140, 120], [340, 120], [85, 200], [195, 200], [290, 200], [395, 200]];
      const edges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
      if (mode === 'graphs') edges.push([1, 2], [4, 5]);
      const order = mode === 'trees' ? [0, 1, 3, 4, 2, 5, 6] : [0, 1, 2, 3, 4, 5, 6];
      const step = Math.floor(t * 1.5) % order.length;
      const activeNode = order[step];
      ctx.strokeStyle = 'rgba(255, 41, 41, 0.45)';
      ctx.lineWidth = 2;
      for (const [a, b] of edges) {
        ctx.beginPath();
        ctx.moveTo(pts[a][0], pts[a][1]);
        ctx.lineTo(pts[b][0], pts[b][1]);
        ctx.stroke();
      }
      pts.forEach(([x, y], i) => {
        const visited = order.indexOf(i) < step;
        ctx.fillStyle = i === activeNode ? '#D4AF37' : visited ? '#FF2929' : '#1E1A1B';
        ctx.strokeStyle = i === activeNode ? '#FFFFFF' : '#FF2929';
        ctx.beginPath();
        ctx.arc(x, y, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    } else if (mode === 'strings') {
      // Sliding window over A B C A B C B B
      const chars = ['A', 'B', 'C', 'A', 'B', 'C', 'B', 'B'];
      const winL = Math.floor(t * 1.2) % 5;
      const winR = winL + 2;
      chars.forEach((ch, i) => {
        const x = 44 + i * 50;
        const y = 105;
        const inWin = i >= winL && i <= winR;
        ctx.fillStyle = inWin ? 'rgba(212, 175, 55, 0.28)' : 'rgba(255, 255, 255, 0.06)';
        ctx.strokeStyle = inWin ? '#D4AF37' : 'rgba(255, 41, 41, 0.4)';
        ctx.lineWidth = 2;
        ctx.fillRect(x, y, 40, 48);
        ctx.strokeRect(x, y, 40, 48);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 15px monospace';
        ctx.fillText(ch, x + 15, y + 30);
      });
    } else if (mode === 'stacks-queues' || mode === 'linked-lists') {
      const count = 2 + (Math.floor(t * 1.4) % 4);
      for (let i = 0; i < count; i++) {
        const x = 46 + i * 102;
        const y = 105;
        ctx.fillStyle = i === count - 1 ? 'rgba(212, 175, 55, 0.28)' : 'rgba(255, 41, 41, 0.22)';
        ctx.strokeStyle = i === count - 1 ? '#D4AF37' : '#FF2929';
        ctx.lineWidth = 2;
        ctx.fillRect(x, y, 68, 54);
        ctx.strokeRect(x, y, 68, 54);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 12px monospace';
        ctx.fillText(mode === 'linked-lists' ? `N${i + 1}` : `EL${i + 1}`, x + 20, y + 32);
        if (i < count - 1) {
          ctx.strokeStyle = '#D4AF37';
          ctx.beginPath();
          ctx.moveTo(x + 68, y + 27);
          ctx.lineTo(x + 102, y + 27);
          ctx.stroke();
        }
      }
    } else {
      const step = Math.floor(t * 2.4) % 16;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const idx = r * 4 + c;
          const x = 140 + c * 52;
          const y = 38 + r * 50;
          ctx.fillStyle = idx === step ? '#D4AF37' : idx < step ? 'rgba(255, 41, 41, 0.45)' : 'rgba(255, 255, 255, 0.08)';
          ctx.fillRect(x, y, 44, 42);
          ctx.fillStyle = idx === step ? '#050505' : '#F5F1EA';
          ctx.font = '12px monospace';
          ctx.fillText(String(idx + 1), x + 16, y + 25);
        }
      }
    }
    if (!reduced) raf = requestAnimationFrame(draw);
  };

  if (reduced) {
    visible = true;
    draw(0);
    return;
  }
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) raf = requestAnimationFrame(draw);
  }, { threshold: 0.1 }).observe(canvas);
}
