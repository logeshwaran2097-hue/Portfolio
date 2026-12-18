// Scene-owned interaction: one active cinematic frame, keyboard/touch support,
// pointer parallax, section-gated animation, and a reduced-motion fallback.
export function initEditorialScenes(reduced = false) {
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  document.querySelectorAll('[data-story]').forEach(story=>{
    const slides=[...story.querySelectorAll('[data-story-slide]')];
    const selectors=[...story.querySelectorAll('[data-story-select]')];
    const prev=story.querySelector('[data-story-prev]'), next=story.querySelector('[data-story-next]');
    const meter=story.querySelector('[data-story-meter]'), live=story.querySelector('[data-story-live]');
    if(!slides.length)return;
    let current=0;
    function activate(index){
      current=clamp(index,0,slides.length-1);
      slides.forEach((slide,i)=>{slide.classList.toggle('is-current',i===current);slide.hidden=i!==current;});
      selectors.forEach((button,i)=>{button.setAttribute('aria-pressed',String(i===current));});
      if(prev)prev.disabled=current===0;
      if(next)next.disabled=current===slides.length-1;
      if(meter)meter.style.width=`${(current+1)/slides.length*100}%`;
      const label=selectors[current]?.textContent.replace(/^\s*\d+\s*/,'').replace(/↗/g,'').trim();
      if(live)live.textContent=`${String(current+1).padStart(2,'0')} / ${String(slides.length).padStart(2,'0')} · ${label}`;
    }
    story.classList.add('story-ready');activate(0);
    selectors.forEach((button,i)=>button.addEventListener('click',()=>activate(i)));
    prev?.addEventListener('click',()=>activate(current-1));next?.addEventListener('click',()=>activate(current+1));
    story.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();activate(current+(e.key==='ArrowRight'?1:-1));}else if(e.key==='Home'||e.key==='End'){e.preventDefault();activate(e.key==='Home'?0:slides.length-1);}});
    let start=null;
    story.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!e.target.closest('button,a'))start={x:e.clientX,y:e.clientY};},{passive:true});
    story.addEventListener('pointerup',e=>{if(start){const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.abs(dx)>55&&Math.abs(dx)>1.5*Math.abs(dy))activate(current+(dx<0?1:-1));}},{passive:true});
    story.addEventListener('pointercancel',()=>{start=null;},{passive:true});
  });
  const research=document.querySelector('[data-research]');
  if(research){const steps=[['Capture the Scene','A camera provides visual input of the workplace environment for a computer vision system.'],['Analyse Protective Equipment','A proposed computer vision model would identify safety-related visual features, such as helmets and high-visibility vests.'],['Surface a Safety Alert','The proposed system would flag a potential violation for a responsible safety officer to review.']];
    const title=research.querySelector('#researchStepTitle'),desc=research.querySelector('#researchStepDesc');
    const buttons=[...research.querySelectorAll('[data-research-step]')];
    buttons.forEach((b,i)=>b.addEventListener('click',()=>{research.dataset.phase=String(i);title.textContent=steps[i][0];desc.textContent=steps[i][1];buttons.forEach((btn,k)=>btn.setAttribute('aria-pressed',String(i===k)));}));
    research.dataset.phase='0';
  }
  if(reduced||!('IntersectionObserver' in window))return;
  const sceneObserver=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('editorial-in-view',e.isIntersecting)),{threshold:.02});
  document.querySelectorAll('.editorial-scene').forEach(el=>sceneObserver.observe(el));
  for(const el of document.querySelectorAll('[data-pan]')){
    let raf=0,point=null;
    el.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;point={x:e.clientX,y:e.clientY};if(raf)return;raf=requestAnimationFrame(()=>{raf=0;if(!point)return;const r=el.getBoundingClientRect();el.style.setProperty('--pan-x',`${(point.x-r.left-r.width/2)/r.width*12}px`);el.style.setProperty('--pan-y',`${(point.y-r.top-r.height/2)/r.height*12}px`);el.style.setProperty('--spin-y',`${(point.x-r.left-r.width/2)/r.width*9}deg`);});},{passive:true});
    el.addEventListener('pointerleave',()=>{point=null;el.style.removeProperty('--pan-x');el.style.removeProperty('--pan-y');el.style.removeProperty('--spin-y');});
  }
}
