// Technology Universe: progressive 3D DOM architecture, original environmental
// shader on capable desktops, and a lightweight Canvas/CSS atmosphere elsewhere.
// DOM panels and the original portrait never depend on GPU initialization.
import { createGL, program, unitQuad, texture, upload, bind, loadImage } from '../gl/renderer.js';
import { V2_FULL, F2_ENV, F2_RING } from '../gl/shaders2.js';
const clamp = (v, a=0, b=1) => Math.max(a,Math.min(b,v));
const smooth = v => {v=clamp(v);return v*v*(3-2*v);};
const damp = (v,to,dt,k=7) => v+(to-v)*(1-Math.exp(-dt*k));
const phaseNames=['01 / UNIVERSE ACTIVATION','02 / TECHNOLOGY FORMATION','03 / INTERACTIVE ORBIT','04 / ENERGY TRANSFORMATION','05 / SCENE TRANSITION'];

async function atmosphere(canvas, section) {
  let gl, pr, ring, quad, grain;
  try {
    gl=createGL(canvas); if(!gl) return null;
    pr=program(gl,V2_FULL,F2_ENV,'technology atmosphere');
    ring=program(gl,V2_FULL,F2_RING,'technology halo');
    quad=unitQuad(gl); grain=texture(gl,{wrap:'repeat'});
    upload(gl,grain,await loadImage('public/tex/grain.png'));
    if(gl.isContextLost()) return null;
    section.dataset.renderer='webgl2';
  } catch(e) { console.warn('[universe] using CSS atmosphere:',e.message); return null; }
  function draw(t,w,h,p,x,y,energy) {
    if(gl.isContextLost()) return;
    gl.viewport(0,0,w,h); gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.bindVertexArray(quad);
    gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(pr.p);
    gl.uniform1i(pr.u.uGrain,bind(gl,grain,0));gl.uniform2f(pr.u.uRes,w,h);
    gl.uniform1f(pr.u.uTime,t);gl.uniform1f(pr.u.uAspect,w/h);gl.uniform1f(pr.u.uWake,.75+.25*p);gl.uniform1f(pr.u.uBurst,energy);
    gl.uniform2f(pr.u.uCore,.5+x*.025,.47+y*.025);gl.uniform3f(pr.u.uStroke,.5+.36*Math.cos(t*.43),.65+.18*Math.sin(t*.43),energy*.65);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    gl.blendFunc(gl.ONE,gl.ONE);gl.useProgram(ring.p);gl.uniform2f(ring.u.uRes,w,h);
    gl.uniform1f(ring.u.uTime,t);gl.uniform1f(ring.u.uAspect,w/h);gl.uniform1f(ring.u.uLife,.75);gl.uniform1f(ring.u.uBurst,energy*.5);gl.uniform1f(ring.u.uScale,1.0);gl.uniform2f(ring.u.uCore,.5,.48);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.bindVertexArray(null);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  }
  return {draw};
}

export async function initUniverse(){
  const section=document.getElementById('universe'), stage=document.getElementById('techStage'), camera=document.getElementById('techCamera');
  const canvas=document.getElementById('techParticles'), webgl=document.getElementById('uniCanvas');
  if(!section||!stage||!camera)return null;
  const phaseEl=document.getElementById('techPhase'), meter=document.getElementById('techMeter'), readout=document.getElementById('techReadout');
  const cards=[...section.querySelectorAll('.tech-node')];
  const narrow=matchMedia('(max-width:950px), (max-height:650px), (hover:none) and (pointer:coarse)'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const ctx=null; // no ambient particle/halo rendering
  const particles=Array.from({length:72},(_,i)=>({x:((i*71+13)%997)/997,y:((i*137+37)%991)/991,s:.25+(i%7)/8,r:.65+(i%4)*.5,gold:i%3===0}));
  let env=null,visible=false,frameId=0,last=0,time=0,progress=0,px=0,py=0,tx=0,ty=0,active=null,phaseIndex=-1,width=1,height=1,dpr=1;
  const defaultReadout=() => cards.length+' TECHNOLOGIES & TOOLS / HOVER OR TAP TO EXPLORE';
  const updateMode=()=>{section.dataset.renderer=narrow.matches||reduced.matches?'css-static':'css-depth';};
  updateMode();
  // Foreground DOM nodes and SVG data paths render on the solid section base.
  webgl?.addEventListener('webglcontextlost',()=>{env=null;updateMode();});
  // Resize the rendering surfaces, while all panels stay in CSS grid layout.
  function resize(){const rect=stage.getBoundingClientRect();width=Math.max(1,rect.width);height=Math.max(1,rect.height);dpr=Math.min(devicePixelRatio||1,narrow.matches?1:1.35);
    // This section's visible DOM never depends on canvas. Do not allocate a
    // full-page GPU/particle surface for a taller technology card grid.
    for(const c of [canvas,webgl].filter(Boolean)){const used=c===canvas?!!ctx:!!env;const w=used?Math.round(width*dpr):1,h=used?Math.round(height*dpr):1;if(c.width!==w)c.width=w;if(c.height!==h)c.height=h;}
    updateMode();requestFrame();}
  const obsResize=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;obsResize?.observe(stage);addEventListener('resize',resize,{passive:true});resize();
  const setActive=(card)=>{active=card;camera.classList.toggle('is-focused',!!card);cards.forEach(c=>c.classList.toggle('is-active',c===card));if(readout)readout.textContent=card?card.querySelector('strong').textContent+' / '+card.dataset.description:defaultReadout();requestFrame();};
  const modal=document.getElementById('uniModal'), modalBody=document.getElementById('uniModalBody'), modalClose=document.getElementById('uniModalClose');let previous=null;
  function openDetail(card){if(!modal||!modalBody)return;previous=card;setActive(card);card.setAttribute('aria-expanded','true');modalBody.replaceChildren();const head=document.createElement('div');head.className='uni-modal__head';const icon=card.querySelector('img');if(icon){const img=icon.cloneNode();img.width=54;img.height=54;head.append(img);}const text=document.createElement('div'),label=document.createElement('p'),title=document.createElement('h3'),body=document.createElement('p');label.className='proj-modal__eyebrow';label.textContent=card.dataset.category;title.className='proj-modal__title';title.id='uniModalTitle';title.textContent=card.querySelector('strong').textContent;body.textContent=card.dataset.description;body.className='c-lead';text.append(label,title);head.append(text);modalBody.append(head,body);modal.hidden=false;modalClose?.focus();}
  function closeDetail(){if(!modal||modal.hidden)return;modal.hidden=true;previous?.setAttribute('aria-expanded','false');setActive(null);previous?.focus();}
  modalClose?.addEventListener('click',closeDetail);modal?.addEventListener('click',e=>{if(e.target===modal)closeDetail();});document.addEventListener('keydown',e=>{if(!modal||modal.hidden)return;if(e.key==='Escape'){e.preventDefault();closeDetail();}else if(e.key==='Tab'){e.preventDefault();modalClose?.focus();}});
  for(const c of cards){c.setAttribute('aria-expanded','false');c.addEventListener('pointerenter',()=>setActive(c));c.addEventListener('pointerleave',()=>{if(!modal||modal.hidden)setActive(null);});c.addEventListener('focus',()=>setActive(c));c.addEventListener('blur',()=>{if(!modal||modal.hidden)setActive(null);});c.addEventListener('click',()=>openDetail(c));}
  stage.addEventListener('pointermove',e=>{if(narrow.matches||reduced.matches||e.pointerType==='touch')return;const r=stage.getBoundingClientRect();tx=clamp((e.clientX-r.left)/r.width*2-1,-1,1);ty=clamp((e.clientY-r.top)/r.height*2-1,-1,1);},{passive:true});stage.addEventListener('pointerleave',()=>{tx=ty=0;},{passive:true});
  function paintParticles(t,p,energy){if(!ctx)return;const W=canvas.width,H=canvas.height;ctx.clearRect(0,0,W,H);const count=narrow.matches?28:particles.length;for(let i=0;i<count;i++){const q=particles[i],x=((q.x+t*.008*q.s+px*.016+1)%1)*W,y=((q.y-t*.014*q.s+py*.008)%1+1)%1*H;ctx.fillStyle=q.gold?`rgba(232,169,87,${.28+energy*.27})`:`rgba(255,62,43,${.16+energy*.27})`;ctx.beginPath();ctx.arc(x,y,q.r*dpr,0,Math.PI*2);ctx.fill();} // An understated cursor-responsive light trail.
    if(!narrow.matches&&!reduced.matches){const x=W*(.5+px*.33),y=H*(.5+py*.30);const halo=ctx.createRadialGradient(x,y,0,x,y,W*.16);halo.addColorStop(0,'rgba(255,88,33,.095)');halo.addColorStop(1,'rgba(255,88,33,0)');ctx.fillStyle=halo;ctx.fillRect(0,0,W,H);}}
  function paint(now){frameId=0;const dt=Math.min(.05,last?Math.max(0,(now-last)/1000):.016);last=now;time+=dt;
    const mobile=narrow.matches,staticMotion=reduced.matches||mobile,r=section.getBoundingClientRect();const travel=Math.max(1,r.height-innerHeight);const target=staticMotion?.52:clamp(-r.top/travel);
    progress=staticMotion?.52:damp(progress,target,dt,9);px=staticMotion||mobile?0:damp(px,tx,dt,6);py=staticMotion||mobile?0:damp(py,ty,dt,6);
    const p=progress,formation=smooth(p/.26),exit=smooth((p-.83)/.17),energy=.22+.68*smooth((p-.45)/.34);const phase=Math.min(4,Math.floor(target*5));
    if(phase!==phaseIndex){phaseIndex=phase;if(phaseEl)phaseEl.textContent=phaseNames[phase];}if(meter)meter.style.width=(Math.max(4,target*100)).toFixed(1)+'%';
    stage.style.setProperty('--mx',(px*35).toFixed(1)+'px');stage.style.setProperty('--my',(py*25).toFixed(1)+'px');stage.style.setProperty('--wake',(.68+.32*formation).toFixed(3));stage.style.setProperty('--flare',energy.toFixed(3));stage.style.setProperty('--ring-scale',(.84+.18*formation+.12*exit).toFixed(3));stage.style.setProperty('--zoom',staticMotion||mobile?'1':(1+.025*formation-.018*exit).toFixed(3));
    // Keep card hit targets stationary; real 3D movement belongs to the
    // portrait/orbit, not to interactive buttons or their keyboard focus.
    if(env&&!mobile)env.draw(time,webgl.width,webgl.height,p,px,py,energy);paintParticles(time,p,energy);
    if(visible&&!document.hidden&&!staticMotion)frameId=requestAnimationFrame(paint);}
  function requestFrame(){if(!frameId&&visible&&!document.hidden){last=0;frameId=requestAnimationFrame(paint);}}
  function pause(){if(frameId)cancelAnimationFrame(frameId);frameId=0;last=0;}
  function setVisible(v){visible=v;section.classList.toggle('tech-visible',v);if(v)requestFrame();else pause();}
  if('IntersectionObserver'in window){const io=new IntersectionObserver(entries=>entries.forEach(e=>setVisible(e.isIntersecting)),{threshold:0});io.observe(section);}else setVisible(true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else requestFrame();});narrow.addEventListener('change',resize);reduced.addEventListener('change',()=>{updateMode();requestFrame();});addEventListener('scroll',()=>{if(reduced.matches)requestFrame();},{passive:true});
  return {section,renderer:section.dataset.renderer};
}
