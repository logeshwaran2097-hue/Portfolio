// Scene four's 8-screen curved panoramic Project Multiverse layout.
// Every screen is positioned in distinct depth layers around the central
// rear-facing character with zero overlap against adjacent screens or PERSON.

export const FRAME = [1600, 900];

export const CARDS = [
  {
    id: 'quantummentor',
    image: 'public/assets/projects/quantummentor.webp',
    headline: 'Beyond Classical Computing',
    title: 'QuantumMentor',
    status: 'Prototype',
    side: 'center',
    curveY: 0,
    box: [590, 68, 420, 240],
    depth: 0.72,
    tint: [0.35, 0.55, 1.0],
  },
  {
    id: 'config-guard-ai',
    image: 'public/assets/projects/config-guard-ai.webp',
    headline: 'Intelligence Meets Security',
    title: 'Config-Guard-AI',
    status: 'Live App',
    side: 'left',
    curveY: 16,
    box: [175, 118, 355, 212],
    depth: 0.40,
    tint: [1.0, 0.22, 0.22],
  },
  {
    id: 'resolve-ai',
    image: 'public/assets/projects/resolve-ai.webp',
    headline: 'Intelligence Beyond Automation',
    title: 'Resolve-AI · CX Dispute Platform',
    status: 'Live App',
    side: 'right',
    curveY: -16,
    box: [1070, 118, 355, 212],
    depth: 0.40,
    tint: [1.0, 0.2, 0.2],
  },
  {
    id: 'one-click',
    image: 'public/assets/projects/one-click.webp',
    headline: 'Secure Before You Deploy',
    title: 'One-Click Security Scanner',
    status: 'Live App',
    side: 'left',
    curveY: 18,
    box: [110, 356, 330, 198],
    depth: 0.22,
    tint: [1.0, 0.32, 0.22],
  },
  {
    id: 'qb-studio',
    image: 'public/assets/projects/qb-studio.webp',
    headline: 'Build Together. Create Beyond.',
    title: 'QB-Studio',
    status: 'In Development',
    side: 'right',
    curveY: -18,
    box: [1160, 356, 330, 198],
    depth: 0.22,
    tint: [0.32, 0.52, 1.0],
  },
  {
    id: 'online-examination',
    image: 'public/assets/projects/online-examination.webp',
    headline: 'Transforming Digital Education',
    title: 'Online Examination System',
    status: 'Academic Build',
    side: 'left',
    curveY: 14,
    box: [200, 580, 330, 198],
    depth: 0.12,
    tint: [1.0, 0.25, 0.25],
  },
  {
    id: 'ai-robo-twin',
    image: 'public/assets/projects/ai-robo-twin.webp',
    headline: 'Engineering the Future',
    title: 'AI Robo Twin',
    status: 'Concept',
    side: 'right',
    curveY: -14,
    box: [1070, 580, 330, 198],
    depth: 0.12,
    tint: [0.83, 0.69, 0.22],
  },
  {
    id: 'lb-digital-creations',
    image: 'public/assets/projects/lb-digital-creations.webp',
    headline: 'Turning Moments into Memories',
    title: 'LB Digital Creations',
    status: 'Startup · Live',
    side: 'left',
    curveY: 8,
    box: [465, 378, 225, 140],
    depth: 0.85,
    tint: [0.83, 0.69, 0.22],
  },
];

// Central rear-facing character: ~49% of scene height, feet planted on the circular platform
export const PERSON = { x: 727, y: 322, w: 146, h: 446 };

export const FLOOR_OUT = [798, 735, 372, 80];
export const FLOOR_IN = [798, 741, 240, 57];
export const RING = [802, 34, 392, 148];

/** Cover-fit the reference frame onto a viewport. */
export function fitCover(w, h) {
  const s = Math.max(w / FRAME[0], h / FRAME[1]);
  return { s, ox: (w - FRAME[0] * s) / 2, oy: (h - FRAME[1] * s) / 2 };
}

// Curated portrait positions (3-page swipeable mobile carousel)
export const PORTRAIT = new Map([
  [0, { cx: 0.50, cy: 0.22, w: 0.84 }],
  [1, { cx: 0.26, cy: 0.46, w: 0.45 }],
  [2, { cx: 0.74, cy: 0.46, w: 0.45 }],
  [3, { cx: 0.26, cy: 0.46, w: 0.45 }],
  [4, { cx: 0.74, cy: 0.46, w: 0.45 }],
  [5, { cx: 0.26, cy: 0.46, w: 0.45 }],
  [6, { cx: 0.74, cy: 0.46, w: 0.45 }],
  [7, { cx: 0.50, cy: 0.22, w: 0.84 }],
]);
