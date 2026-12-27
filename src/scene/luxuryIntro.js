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
  // One renderer-independent CSS perspective opening on every device; the background WebGL scene stays optional.
  hero.dataset.introRenderer='css-kinetic';
  const motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
  let timers=[], running=false, replayOrigin=null, runId=0, syncTimer=0;
  function phase(name){hero.dataset.introPhase=name;}
  function finish(restoreFocus=false){
    const focusedSkip=document.activeElement===skip, wasRunning=running;
    timers.forEach(clearTimeout);timers=[];clearInterval(syncTimer);syncTimer=0;running=false;runId++;
    hero.classList.remove('lux-intro-running','lux-intro-gentle');document.documentElement.classList.remove('lux-intro-active');phase('settled');
    opening.hidden=true;skip.hidden=true;replay.disabled=false;if(replayTop)replayTop.disabled=false;locked.forEach(el=>el.inert=false);
    if(restoreFocus||focusedSkip){const prior=replayOrigin;const restore=()=>{const target=[prior,replayTop,replay,hero.querySelector('.hdr__mark')].find(el=>el&&el.getClientRects().length&&!el.disabled&&getComputedStyle(el).visibility==='visible');target?.focus({preventScroll:true});};restore();const settledId=runId;requestAnimationFrame(()=>{if(!running&&runId===settledId&&(document.activeElement===document.body||document.activeElement===skip))restore();});}
    replayOrigin=null;
    if(wasRunning)window.dispatchEvent(new Event('portfolio:intro-settled'));
  }
  function play(manual=false,origin=null){
    const gentle=reduced||motionQuery.matches;
    if(gentle&&!manual){finish();return;}
    finish();replayOrigin=origin;
    window.scrollTo({top:0,behavior:'instant'});
    running=true;opening.hidden=false;skip.hidden=false;replay.disabled=true;if(replayTop)replayTop.disabled=true;document.documentElement.classList.add('lux-intro-active');locked.forEach(el=>el.inert=true);
    // Force a style boundary so replay restarts every gate and character track.
    hero.getBoundingClientRect();
    delete hero.dataset.introStarted;
    hero.classList.add('lux-intro-running');phase('logo');
    if(manual)skip.focus({preventScroll:true});
    if(gentle){hero.classList.add('lux-intro-gentle');phase('welcome');timers.push(setTimeout(()=>finish(true),1700));return;}
    const thisRun=runId;let started=false;
    // Anchor the sequence to the first rendered frame, rather than script boot.
    // Correct only material timeline drift on slow compositors, and stop the
    // bounded interval when the intro ends. Native animation handles normal frames.
    const startClock=()=>{
      if(started||!running||thisRun!==runId)return;
      started=true;const began=performance.now();hero.dataset.introStarted=String(began);
      let animations=[];
      try{animations=hero.getAnimations({subtree:true}).filter(a=>/^(opening-|premium-portrait-reveal|lux-identity-show|lux-name-show|lux-founder-show|heroRiseIn|lux-header|lux-rail)/.test(a.animationName||''));for(const a of animations){a.currentTime=0;}}catch{}
      syncTimer=setInterval(()=>{if(!running||thisRun!==runId)return;const elapsed=performance.now()-began;for(const a of animations){try{const t=Number(a.currentTime);if((a.playState==='running'||a.pending)&&(!Number.isFinite(t)||elapsed-t>140))a.currentTime=elapsed;}catch{}}},110);
      const queue=(ms,name)=>timers.push(setTimeout(()=>{if(running&&thisRun===runId)phase(name);},ms));
      queue(2990,'traverse');queue(6070,'welcome');queue(6950,'approach');queue(7500,'identity');
      timers.push(setTimeout(finish,8750));
    };
    requestAnimationFrame(startClock);timers.push(setTimeout(startClock,280));
  }
  skip.addEventListener('click',()=>finish(true));
  replay.addEventListener('click',()=>play(true,replay));
  replayTop?.addEventListener('click',()=>play(true,replayTop));
  document.addEventListener('keydown',e=>{if(running&&e.key==='Escape'){e.preventDefault();finish(true);}});
  motionQuery.addEventListener('change',e=>{if(e.matches&&running)finish();});
  window.addEventListener('scroll',()=>{if(running&&scrollY>Math.min(innerHeight*.4,300))finish();},{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)finish();});
  window.addEventListener('pagehide',()=>finish(),{once:true});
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
