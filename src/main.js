// Boot, orchestration, immediate 55:45 Hero bookend loop, and all portfolio scenes.
import { initUniverse } from './scene2/boot2.js';
import { initChrono } from './scene3/boot3.js';
import { initGallery } from './scene4/boot4.js';
import { initFinale } from './scene6/boot6.js';
import { initPortfolioSections } from './sections.js';
import { initLuxuryIntro, initLuxuryChapters } from './scene/luxuryIntro.js';
import { initDeviceExperience } from './scene/deviceExperience.js';
import { initWorldMuseum } from './world/museum.js';
import { initCinematicWorld } from './world/world.js';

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

  initHeroBookendStage();
  initLuxuryIntro(reduced);
  initPortfolioSections();
  initLuxuryChapters(reduced);
  initDeviceExperience();
  initWorldMuseum();
  initCinematicWorld().catch(()=>{});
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
