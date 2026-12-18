// Journey: mathematical SVG rail + spring-driven DOM carousel. GSAP ScrollTrigger
// observes the native sticky pin (no double pinning or conflicting scroll engine).
import { YEARS } from './layout3.js';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const damp=(v,to,k,dt)=>v+(to-v)*(1-Math.exp(-k*dt));
const NS='http://www.w3.org/2000/svg';
// Quadratic Bézier rail matches the existing path: M105 245 Q600 -75 1095 245.
function pointAt(u){const t=clamp(u/5),iv=1-t;return {x:iv*iv*105+2*iv*t*600+t*t*1095,y:iv*iv*245+2*iv*t*(-75)+t*t*245};}
export async function initChrono(){
 const sec=document.getElementById('chrono'),stage=document.getElementById('journeyStage'),deck=document.getElementById('chronoDeck');if(!sec||!stage||!deck)return null;
 const cards=[...deck.querySelectorAll('.journey-card')],steps=[...sec.querySelectorAll('.journey-step')],prev=document.getElementById('chronoPrev'),next=document.getElementById('chronoNext'),counter=document.getElementById('journeyCounter'),status=document.getElementById('journeyStatusName'),bar=document.getElementById('journeyProgress'),hand=document.getElementById('journeyHand'),beam=document.getElementById('journeyBeam'),ripple=document.getElementById('journeyRipple'),group=document.getElementById('journeyNodes'),canvas=document.getElementById('journeyParticles'),ctx=canvas?.getContext('2d');
 if(cards.length!==6)return null;const reduced=matchMedia('(prefers-reduced-motion: reduce)'),small=matchMedia('(max-width:720px), (hover:none) and (pointer:coarse)');
 const nodes=YEARS.map((_,i)=>{const p=pointAt(i),el=document.createElementNS(NS,'circle');el.setAttribute('cx',p.x);el.setAttribute('cy',p.y);el.setAttribute('r','4');el.classList.add('jnode');group?.append(el);return el;});
 let current=0,target=0,velocity=0,active=-1,visible=false,raf=0,last=0,t=0,heat=0,px=0,py=0,tx=0,ty=0,width=1,height=1,dpr=1,navLock=null,trigger=null;
 const particles=Array.from({length:58},(_,i)=>({x:((i*119+9)%983)/983,y:((i*137+19)%977)/977,r:.6+i%4*.32,s:.4+i%5*.15}));
 const state=cards.map(el=>({el,x:0,y:0,z:0,rot:0,tilt:0,scale:1}));
 function updateStatus(i){if(i===active)return;active=i;heat=1;sec.dataset.activeMilestone=String(i);sec.dataset.scene=cards[i].dataset.effect;counter.textContent=`${String(i+1).padStart(2,'0')} / 06`;status.textContent=`${YEARS[i].year} · ${YEARS[i].key}`;prev.disabled=i===0;next.disabled=i===5;cards.forEach((c,k)=>{c.classList.toggle('is-active',i===k);c.setAttribute('aria-current',i===k?'step':'false');});steps.forEach((c,k)=>{c.classList.toggle('is-active',i===k);c.setAttribute('aria-current',i===k?'step':'false');});nodes.forEach((n,k)=>{n.classList.toggle('is-passed',k<i);n.classList.toggle('is-current',k===i);});}
 function scrollProgress(){const r=sec.getBoundingClientRect(),travel=Math.max(1,r.height-innerHeight);return clamp(-r.top/travel);}
 function follow(p){const v=clamp(p)*5;if(navLock){if(Math.abs(v-navLock.i)<.08||performance.now()>navLock.until)navLock=null;else return;}target=v;request();}
 function navigate(i){i=clamp(Math.round(i),0,5);target=i;updateStatus(i);request();const r=sec.getBoundingClientRect(),travel=Math.max(0,r.height-innerHeight);if(travel){navLock={i,until:performance.now()+1100};window.scrollTo({top:scrollY+r.top+travel*i/5,behavior:reduced.matches?'instant':'smooth'});}}
 function resize(){const r=stage.getBoundingClientRect();width=Math.max(1,r.width);height=Math.max(1,r.height);dpr=Math.min(devicePixelRatio||1,small.matches?1:1.4);if(canvas){let W=Math.round(width*dpr),H=Math.round(height*dpr);if(canvas.width!==W)canvas.width=W;if(canvas.height!==H)canvas.height=H;}request();}
 function renderParticles(){if(!ctx)return;const W=canvas.width,H=canvas.height;ctx.clearRect(0,0,W,H);const count=small.matches?23:particles.length;for(let i=0;i<count;i++){const q=particles[i],x=((q.x+t*.006*q.s+px*.02+1)%1)*W,y=((q.y-t*.011*q.s+py*.008)%1+1)%1*H;ctx.fillStyle=`rgba(248,193,112,${.2+q.s*.25+heat*.13})`;ctx.beginPath();ctx.arc(x,y,q.r*dpr,0,Math.PI*2);ctx.fill();}}
 function draw(now){raf=0;const dt=Math.min(.5,last?(now-last)/1000:.016);last=now;t+=dt;const still=reduced.matches;
   if(still){current=target;velocity=0;px=py=0;}else{const a=8.4,b=7.3,delta=current-target,B=(velocity+a*delta)/b,decay=Math.exp(-a*dt),cs=Math.cos(b*dt),sn=Math.sin(b*dt);const offset=decay*(delta*cs+B*sn);velocity=decay*(-a*(delta*cs+B*sn)+b*(-delta*sn+B*cs));current=clamp(target+offset,-.06,5.06);px=damp(px,tx,6,dt);py=damp(py,ty,6,dt);}
   heat=damp(heat,0,3,dt);const u=clamp(current,0,5),selected=clamp(Math.round(target),0,5);updateStatus(selected);
   const p=pointAt(u),angle=Math.atan2(p.x-600,-(p.y-12))*180/Math.PI;hand?.setAttribute('transform',`rotate(${angle.toFixed(2)} 150 150)`);beam?.setAttribute('x2',p.x.toFixed(1));beam?.setAttribute('y2',p.y.toFixed(1));if(ripple){ripple.setAttribute('cx',p.x);ripple.setAttribute('cy',p.y);ripple.setAttribute('r',(7+heat*16).toFixed(1));ripple.setAttribute('opacity',(.3+heat*.55).toFixed(2));}bar.style.width=(u/5*100).toFixed(1)+'%';stage.style.setProperty('--jx',(px*32).toFixed(1)+'px');stage.style.setProperty('--jy',(py*22).toFixed(1)+'px');stage.style.setProperty('--jzoom',(1+Math.sin(u/5*Math.PI)*.015+heat*.01).toFixed(3));
   const phone=small.matches,spacing=Math.min(width*.27,340);
   for(let i=0;i<state.length;i++){const s=state[i],d=i-u,a=Math.abs(d),sign=Math.sign(d),near=1-clamp(a),activeFloat=still?0:Math.sin(t*1.4)*2*near;const sx=phone?d*(width*.98):sign*(Math.min(a,1)*spacing+Math.max(0,a-1)*spacing*.63);const sy=phone?activeFloat:Math.min(2.6,a)*-19+activeFloat;const z=phone?0:-Math.min(3,a)*38,sc=phone?1:1-Math.min(2.5,a)*.15,rot=phone?0:-sign*Math.min(a,2.2)*12;
     const visibleCard=phone?a<1.15:a<1.55;const opacity=phone?1:1-Math.min(a,2.5)*.13;
     // The shared spring drives positions and the clock, with a tiny cursor parallax.
     const st=s.el.style;st.setProperty('--cx',(sx+(phone?0:px*(4+near*6))).toFixed(1)+'px');st.setProperty('--cy',(sy+(phone?0:py*3)).toFixed(1)+'px');st.setProperty('--cz',z.toFixed(1)+'px');st.setProperty('--cs',sc.toFixed(3));st.setProperty('--cr',(rot+px*near*2).toFixed(1)+'deg');st.setProperty('--ct',(-py*near*2).toFixed(1)+'deg');st.setProperty('--co',opacity.toFixed(2));st.setProperty('--cv',visibleCard?'visible':'hidden');st.zIndex=String(20-Math.round(a*4));s.el.tabIndex=visibleCard?0:-1;
   }
   renderParticles();if(visible&&!document.hidden&&!still)raf=requestAnimationFrame(draw);
 }
 function request(){if(!raf&&visible&&!document.hidden){last=0;raf=requestAnimationFrame(draw);}}
 function pause(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;}
 function visibility(v){visible=v;sec.classList.toggle('journey-visible',v);if(v){follow(scrollProgress());request();}else pause();}
 sec.classList.add('is-enhanced','has-webgl'); // native compatibility layout, no GPU dependency
 updateStatus(0);resize();
 const match=window.gsap&&window.ScrollTrigger;if(match){try{window.gsap.registerPlugin(window.ScrollTrigger);trigger=window.ScrollTrigger.create({trigger:sec,start:'top top',end:'bottom bottom',onUpdate:self=>follow(self.progress)});sec.dataset.scrollEngine='gsap-scrolltrigger';}catch(e){console.warn('[journey] native scroll:',e.message);}}
 if(!trigger){sec.dataset.scrollEngine='native';addEventListener('scroll',()=>follow(scrollProgress()),{passive:true});}
 prev?.addEventListener('click',()=>navigate(Math.round(target)-1));next?.addEventListener('click',()=>navigate(Math.round(target)+1));steps.forEach((b,i)=>b.addEventListener('click',()=>navigate(i)));cards.forEach((c,i)=>{c.addEventListener('click',()=>navigate(i));c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();navigate(i);}});});
 document.addEventListener('keydown',e=>{if(!visible||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const r=stage.getBoundingClientRect();if(r.top>innerHeight*.3||r.bottom<innerHeight*.7)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();navigate(Math.round(target)+(e.key==='ArrowRight'?1:-1));}});
 stage.addEventListener('pointermove',e=>{const r=stage.getBoundingClientRect();tx=clamp((e.clientX-r.left)/r.width*2-1,-1,1);ty=clamp((e.clientY-r.top)/r.height*2-1,-1,1);},{passive:true});stage.addEventListener('pointerleave',()=>{tx=ty=0;});
 stage.addEventListener('wheel',()=>{navLock=null;},{passive:true});let touch=null;deck.addEventListener('touchstart',e=>{navLock=null;const f=e.changedTouches[0];touch={x:f.clientX,y:f.clientY};},{passive:true});deck.addEventListener('touchend',e=>{if(!touch)return;const f=e.changedTouches[0],dx=f.clientX-touch.x,dy=f.clientY-touch.y;touch=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4)navigate(Math.round(target)+(dx<0?1:-1));},{passive:true});
 const oi=new IntersectionObserver(entries=>entries.forEach(e=>visibility(e.isIntersecting)),{threshold:0});oi.observe(sec);const ro=new ResizeObserver(resize);ro.observe(stage);addEventListener('resize',()=>{resize();trigger?.refresh();},{passive:true});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else request();});addEventListener('pagehide',()=>{trigger?.kill();oi.disconnect();ro.disconnect();pause();},{once:true});return{section:sec,navigate};
}
