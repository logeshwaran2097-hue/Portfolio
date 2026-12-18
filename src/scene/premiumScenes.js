import { CARDS } from '../scene4/layout4.js';
import { openGalleryProject } from '../scene4/boot4.js';

/* New presentation layer: all project content stays in the existing model.
 * Each interactive card uses its original illustration and accessible detail modal.
 * Pointer tracking controls restrained 3D tilt only; no webcam is requested. */
export function initPremiumScenes(reduced = false) {
  const deck = document.getElementById('premiumGalleryDeck');
  if (deck) {
    // Rendered in HTML first so the project imagery cannot disappear while
    // scripts/assets initialize. Enhance each link into the existing modal.
    deck.querySelectorAll('[data-gallery-index]').forEach(card => {
      const i=Number(card.dataset.galleryIndex);
      if (!CARDS[i]) return;
      card.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault(); openGalleryProject(i, card);
      });
    });
    const prev = document.getElementById('premiumGalleryPrev'), next = document.getElementById('premiumGalleryNext');
    const refresh = () => {
      prev.disabled = deck.scrollLeft <= 2;
      next.disabled = deck.scrollLeft + deck.clientWidth >= deck.scrollWidth - 3;
    };
    const scroll = direction => deck.scrollBy({ left: direction * ((deck.firstElementChild?.offsetWidth || deck.clientWidth) + 14), behavior: reduced ? 'instant' : 'smooth' });
    prev.addEventListener('click', () => scroll(-1)); next.addEventListener('click', () => scroll(1));
    deck.addEventListener('scroll', refresh, {passive:true}); if('ResizeObserver' in window)new ResizeObserver(refresh).observe(deck); else addEventListener('resize',refresh,{passive:true}); refresh();
  }
  const tiles = [...document.querySelectorAll('[data-premium-tilt]')];
  if (reduced || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let pending = 0, active = null, nextPoint = null;
  const reset = el => {
    for (const name of ['--tilt-x','--tilt-y','--glint-x','--glint-y']) el.style.removeProperty(name);
  };
  function frame() {
    pending = 0;
    if (!active || !nextPoint || document.hidden) return;
    const r = active.getBoundingClientRect();
    const x = Math.max(0,Math.min(1,(nextPoint.x-r.left)/r.width)), y = Math.max(0,Math.min(1,(nextPoint.y-r.top)/r.height));
    active.style.setProperty('--tilt-x', ((.5-y)*8).toFixed(2)+'deg');
    active.style.setProperty('--tilt-y', ((x-.5)*10).toFixed(2)+'deg');
    active.style.setProperty('--glint-x', (x*100).toFixed(1)+'%');
    active.style.setProperty('--glint-y', (y*100).toFixed(1)+'%');
  }
  for (const tile of tiles) {
    tile.addEventListener('pointermove', e => {
      if(e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      if(active && active !== tile) reset(active);
      active=tile; nextPoint={x:e.clientX,y:e.clientY};
      if(!pending)pending=requestAnimationFrame(frame);
    }, {passive:true});
    tile.addEventListener('pointerleave', () => { reset(tile); if(active===tile)active=null; });
  }
  if(!('IntersectionObserver' in window))return;
  const observer = new IntersectionObserver(entries => {
    for(const entry of entries) if(entry.isIntersecting){
      entry.target.classList.add('premium-arrived'); observer.unobserve(entry.target);
    }
  }, {threshold:.08});
  tiles.forEach(tile=>observer.observe(tile));
}
