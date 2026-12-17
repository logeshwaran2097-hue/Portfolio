// Character-safe composition geometry for Scene 01.
// Keeps the full-body character centered in a dedicated safe zone above the
// bottom content area so no foreground text or buttons ever overlap his face,
// suit, or shoes on desktop, tablet, or mobile.

import { TARGET_RATIO } from './type.js';

export const REF = {
  wordWidth: 0.90,
  capHeight: 0.34,
  vCentre: 0.39,
  dotsBR: { x: 0.9844, y: 0.9500 },
  arrows: { left: 0.0181, right: 0.9750, top: 0.345, bottom: 0.625, count: 5 },
};

export function computeLayout(w, h) {
  const portrait = h / w > 1.05 || w < 860;
  const narrow = w < 760;

  const byWidth = (REF.wordWidth * w) / TARGET_RATIO;
  const byHeight = REF.capHeight * h;
  let capH = Math.min(byWidth, byHeight);

  if (portrait) capH = Math.min(byWidth * 1.0, h * 0.19);

  const wordW = capH * TARGET_RATIO;
  const cx = w * 0.5;
  const vCentre = portrait ? h * 0.31 : h * REF.vCentre;
  const capTop = vCentre - capH * 0.5;
  const baseline = vCentre + capH * 0.5;

  const word = {
    x: cx - wordW * 0.5,
    y: capTop,
    w: wordW,
    h: capH,
    capH,
    baseline,
  };

  // Character-safe vertical bounds:
  // Desktop: head at ~13% viewport height, shoes at ~68% (bottom 32% reserved for CTA)
  // Mobile/Portrait: head at ~12%, shoes at ~52% (bottom 48% reserved for stacked info + CTA)
  const heroH = portrait ? h * 0.40 : Math.min(h * 0.56, Math.max(capH * 1.65, h * 0.48));
  const feet = portrait ? h * 0.53 : h * 0.685;

  return {
    w,
    h,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    portrait,
    narrow,
    word,
    hero: { h: heroH, cx, feet },
    ember: { x: 0.5, y: vCentre / h },
  };
}

export function fitSubject(track, frameAspect, opts) {
  const [x0, y0, x1, y1] = track;
  const subH = Math.max(y1 - y0, 1e-3);
  const subCX = (x0 + x1) * 0.5;
  const wantH = opts.h;
  const quadH = wantH / subH;
  const quadW = quadH * frameAspect;
  return {
    x: opts.cx - quadW * subCX,
    y: opts.feet - quadH * y1,
    w: quadW,
    h: quadH,
  };
}
