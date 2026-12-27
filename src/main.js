// Boot, orchestration, immediate 55:45 Hero bookend loop, and all portfolio scenes.
import { initUniverse } from './scene2/boot2.js';
import { initFinale } from './scene6/boot6.js';
import { initPortfolioSections } from './sections.js';
import { initLuxuryIntro, initLuxuryChapters } from './scene/luxuryIntro.js';
import { initDeviceExperience } from './scene/deviceExperience.js';
import { initWorldMuseum } from './world/museum.js';
import { initCinematicWorld } from './world/world.js';
import { initPremiumScenes } from './scene/premiumScenes.js';
import { initEditorialScenes } from './scene/editorialScenes.js';

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const app = {
  heroOnScreen: true,
  rafId: 0,
};

async function main() {
  root.classList.add('js-ready');

  // Reveal navigation & staggered hero bookend immediately (0-1.8s)
  root.classList.remove('is-booting');
  root.classList.add('is-header', 'is-settled');

  // Feature boot isolation: one failed animation cannot hide the rest of the site.
  const boot = (name, fn) => {
    try {
      const result = fn();
      if (result?.catch) result.catch(error => console.warn('[portfolio] '+name+':', error.message));
    } catch (error) { console.warn('[portfolio] '+name+':', error.message); }
  };
  boot('navigation', initHeroBookendStage);
  boot('opening', () => initLuxuryIntro(reduced));
  boot('portfolio content', initPortfolioSections);
  boot('premium exhibits', () => initPremiumScenes(reduced));
  boot('editorial scenes', () => initEditorialScenes(reduced));
  boot('chapter motion', () => initLuxuryChapters(reduced));
  boot('device navigation', initDeviceExperience);
  boot('3D project museum', initWorldMuseum);
  // Keep GPU initialization out of the first cinematic door/letter reveal.
  // Direct chapter links and reduced motion still initialize independently.
  const startWorld = () => {
    if(root.classList.contains('lux-intro-active')){window.addEventListener('portfolio:intro-settled',startWorld,{once:true});return;}
    boot('3D world',initCinematicWorld);
  };
  if(root.classList.contains('lux-intro-active')){window.addEventListener('portfolio:intro-settled',()=>requestAnimationFrame(()=>setTimeout(startWorld,150)),{once:true});}
  else startWorld();
  for (const id of ['universe', 'chrono']) {
    const section = document.getElementById(id);
    section?.querySelectorAll('canvas').forEach(canvas => canvas.addEventListener('webglcontextlost', () => section.classList.add('is-fallback')));
  }
  boot('universe', () => initUniverse().catch((e) => { document.getElementById('universe')?.classList.add('is-fallback'); console.warn('[logesh] universe:', e.message); }));
  boot('finale', initFinale);
}

function initHeroBookendStage() {
  const hero = document.getElementById('home');
  const portrait = document.getElementById('homeChar');
  const burger = document.getElementById('burger'), menu = document.getElementById('menu');
  const close = () => {menu.hidden = true;root.classList.remove('is-menu');burger.setAttribute('aria-expanded','false');};
  burger?.addEventListener('click', () => {if(menu.hidden){menu.hidden=false;root.classList.add('is-menu');burger.setAttribute('aria-expanded','true');}else close();});
  menu?.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){close();burger.focus();}});
  if(!hero||!portrait||reduced)return;
  hero.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch')return;
    const r=hero.getBoundingClientRect();
    portrait.style.setProperty('--px',((r.width/2-e.clientX)*.018)+'px');
    portrait.style.setProperty('--py',((r.height/2-(e.clientY-r.top))*.015)+'px');
  },{passive:true});
  hero.addEventListener('pointerleave',()=>{portrait.style.removeProperty('--px');portrait.style.removeProperty('--py');});
}

main().catch((err) => console.error(err));
