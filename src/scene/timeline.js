// Centralized 10-second opening sequence timeline controller.
//
// 0.0 - 1.0s : Black screen, film grain, atmospheric red ambient lighting
// 1.0 - 3.0s : WELCOME TO MY WORLD text reveal, light sweep & hold
// 3.0 - 4.0s : Welcome text fades completely into darkness
// 4.0 - 7.0s : Full-body character emerges gracefully from darkness
// 7.0 - 8.0s : Character settles into standing pose with idle breathing
// 8.0 - 9.0s : Giant red LOGESHWARAN background typography materializes
// 9.0 - 10.0s: Header, side info panels, bottom CTA area & scroll cue reveal
// >= 10.0s   : Complete interactive homepage settled

import {
  clamp, span, lerp, easeOutCubic, easeOutExpo, easeOutQuint, smoothstep,
} from '../lib/ease.js';

export const T = {
  ambientIn: 0.0,
  welcomeIn: 0.10,
  welcomeOut: 1.15,
  heroIn: 1.5,
  heroInDur: 3.0,
  heroSettle: 4.5,
  letters: 5.5,
  letterStagger: 0.07,
  letterDur: 0.90,
  header: 7.0,
  panels: 7.2,
  bottomCta: 7.45,
  settled: 8.0,
};

/** Reveal order: centre outward behind the character. */
export function letterOrder(letters) {
  return letters
    .map((l, i) => ({ i, d: Math.abs((l.u0 + l.u1) / 2 - 0.5) }))
    .sort((a, b) => a.d - b.d)
    .map((x, rank) => ({ i: x.i, rank }))
    .reduce((acc, x) => { acc[x.i] = x.rank; return acc; }, []);
}

export function sample(t, nLetters, order) {
  // ---- Opening Sequence Classification (0-8s) -----------------------------
  let stateName = 'IDLE';
  if (t < 1.5) stateName = 'WELCOME';
  else if (t < 4.5) stateName = 'WALK_IN';
  else if (t < 5.5) stateName = 'STOP_WALKING';
  else if (t < 7.0) stateName = 'NAME_REVEAL';
  else if (t < 8.0) stateName = 'HOMEPAGE_REVEAL';

  // ---- Welcome text opacity & sweep (0.1s..1.5s) --------------------------
  const wIn = smoothstep(0, 1, span(t, T.welcomeIn, T.welcomeIn + 0.45));
  const wOut = 1 - smoothstep(0, 1, span(t, T.welcomeOut, 1.5));
  const welcomeOpacity = t >= T.welcomeIn && t <= 1.5 ? wIn * wOut : 0;
  const welcomeSweep = span(t, T.welcomeIn + 0.15, T.welcomeOut + 0.15);

  // ---- Character reveal (1.5s..5.5s, no fake static image scaling) --------
  const hp = span(t, T.heroIn, T.heroIn + T.heroInDur);
  const silhouette = 1 - smoothstep(0, 1, span(t, 1.7, 2.8));
  const lightSweep = t < 1.6 ? 0 : t < 3.0 ? span(t, 1.6, 3.0) : 1;
  const hero = {
    reveal: hp,
    opacity: smoothstep(0, 0.30, hp),
    scale: 1.0,
    dy: 0,
    shadow: smoothstep(0.25, 0.90, hp),
    silhouette,
    lightSweep,
  };

  // ---- Giant LOGESHWARAN background typography (8s..9s) -------------------
  const letters = [];
  for (let i = 0; i < nLetters; i++) {
    const t0 = T.letters + order[i] * T.letterStagger;
    const p = span(t, t0, t0 + T.letterDur);
    const e = easeOutExpo(p);
    letters.push({
      reveal: span(t, t0, t0 + T.letterDur * 0.82),
      opacity: smoothstep(0, 0.22, p),
      dy: lerp(0.28, 0, e),
      soften: lerp(1, 0, easeOutCubic(clamp(p * 1.15))),
      edge: smoothstep(0.35, 1, p),
    });
  }

  // ---- Atmosphere ---------------------------------------------------------
  const ember = smoothstep(0, 1, span(t, 0.2, 1.8));
  const flash = Math.max(
    0.14 * bell(span(t, T.letters + 0.2, T.letters + 1.0)),
    0.08 * bell(span(t, T.heroIn + 0.3, T.heroIn + 1.2)),
  );
  const grain = lerp(0.06, 0.032, smoothstep(0, 1, span(t, 0.2, 3.5)));

  return {
    stateName,
    welcomeOpacity,
    welcomeSweep,
    hero,
    letters,
    ember,
    flash,
    grain,
    settled: t >= T.settled,
    progress: clamp(t / T.settled),
  };
}

function bell(p) {
  if (p <= 0 || p >= 1) return 0;
  return Math.sin(p * Math.PI) ** 2;
}

export const CUES = [
  [T.header, 'header'],
  [T.panels, 'panels'],
  [T.bottomCta, 'arrows'],
  [T.bottomCta, 'dots'],
  [T.settled, 'settled'],
];
