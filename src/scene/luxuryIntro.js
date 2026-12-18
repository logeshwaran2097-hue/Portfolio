// Section-owned cinematic opening. The original intact portrait appears via
// a camera-style reveal; no artificial gait or sliced body assets are used.
export function initLuxuryIntro(reduced) {
  let glyph=0;
  document.querySelectorAll('[data-letter-text]').forEach(line=>{
    if(line.closest('#fin'))glyph=0;
    const words=line.dataset.letterText.split(' ');
    line.replaceChildren(...words.map(word=>{
      const group=document.createElement('span');group.className='lux-letter-word';
      for(const char of word){const letter=document.createElement('span');letter.className='lux-letter';letter.textContent=char;letter.style.setProperty('--letter-i',glyph++);group.append(letter);}return group;
    }));
  });
  const hero=document.querySelector('#home');
  const opening=document.querySelector('#luxOpening');
  const skip=document.querySelector('#luxSkip');
  const replay=document.querySelector('#luxReplay');
  const replayTop=document.querySelector('#luxReplayTop');
  if(!hero||!opening||!skip||!replay)return;
  const locked=[hero.querySelector('.hdr'),hero.querySelector('.hero-bookend__grid')].filter(Boolean);
  let timers=[], running=false;
  function phase(name){hero.dataset.introPhase=name;}
  function finish(){
    timers.forEach(clearTimeout);timers=[];running=false;
    hero.classList.remove('lux-intro-running','lux-intro-gentle');document.documentElement.classList.remove('lux-intro-active');phase('settled');
    opening.hidden=true;skip.hidden=true;replay.disabled=false;if(replayTop)replayTop.disabled=false;locked.forEach(el=>el.inert=false);
  }
  function play(manual=false){
    const gentle=reduced||matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(gentle&&!manual){finish();return;}
    finish();
    window.scrollTo({top:0,behavior:'instant'});
    running=true;opening.hidden=false;skip.hidden=false;replay.disabled=true;if(replayTop)replayTop.disabled=true;document.documentElement.classList.add('lux-intro-active');locked.forEach(el=>el.inert=true);
    // Force a style boundary so replay restarts every gate and character track.
    hero.getBoundingClientRect();
    hero.dataset.introStarted=String(performance.now());
    hero.classList.add('lux-intro-running');phase('logo');
    if(gentle){hero.classList.add('lux-intro-gentle');phase('welcome');timers.push(setTimeout(finish,1700));return;}
    const queue=(ms,name)=>timers.push(setTimeout(()=>{if(running)phase(name);},ms));
    queue(350,'doors');
    queue(1250,'welcome');
    queue(3100,'approach');
    queue(3850,'identity');
    timers.push(setTimeout(finish,5050));
  }
  skip.addEventListener('click',()=>{finish();replay.focus({preventScroll:true});});
  replay.addEventListener('click',()=>play(true));
  replayTop?.addEventListener('click',()=>play(true));
  document.addEventListener('keydown',e=>{if(running&&e.key==='Escape')finish();});
  window.addEventListener('scroll',()=>{if(running&&scrollY>Math.min(innerHeight*.4,300))finish();},{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)finish();});
  window.addEventListener('pagehide',finish,{once:true});
  if((location.hash && location.hash!=='#home')||reduced){finish();return;}
  let played=false;try{played=sessionStorage.getItem('lg-cinematic-intro')==='1';}catch{}
  if(played){finish();return;}
  try{sessionStorage.setItem('lg-cinematic-intro','1');}catch{}
  play();
}

export function initLuxuryChapters(reduced) {
  const sections=[...document.querySelectorAll('[data-chapter]')];
  sections.forEach(section=>{
    const marker=document.createElement('div');
    marker.className='lux-chapter-marker';marker.setAttribute('aria-hidden','true');
    marker.innerHTML='<span>'+section.dataset.chapter+'</span><i></i><small>'+section.dataset.chapterLabel+'</small>';
    section.prepend(marker);
  });
  if(reduced)return;
  const observe=new IntersectionObserver(entries=>{
    for(const e of entries){if(e.isIntersecting){e.target.classList.add('lux-chapter-entered');observe.unobserve(e.target);}}
  },{threshold:0,rootMargin:'0px 0px -10% 0px'});
  sections.forEach(s=>observe.observe(s));
  // Local chapter progress and a subtle directional camera transform, one RAF
  // only while scrolling. Section foreground content is never made invisible.
  let raf=0, current=null;
  const active=new IntersectionObserver(entries=>{
    for(const e of entries){if(e.isIntersecting)current=e.target;else if(current===e.target)current=null;}
    tick();
  },{threshold:0,rootMargin:'-20% 0px -35% 0px'});
  sections.forEach(s=>active.observe(s));
  function tick(){if(raf)return;raf=requestAnimationFrame(()=>{
    raf=0;if(!current||document.hidden)return;
    const r=current.getBoundingClientRect();const p=Math.max(0,Math.min(1,(innerHeight*.8-r.top)/(r.height+innerHeight*.35)));
    current.style.setProperty('--chapter-progress',p.toFixed(3));
    current.style.setProperty('--chapter-depth',((p-.5)*12).toFixed(2)+'px');
  });}
  window.addEventListener('scroll',tick,{passive:true});window.addEventListener('resize',tick,{passive:true});
  window.addEventListener('pagehide',()=>{active.disconnect();observe.disconnect();cancelAnimationFrame(raf);window.removeEventListener('scroll',tick);window.removeEventListener('resize',tick);},{once:true});
}
