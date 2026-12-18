import {initAlgorithmLab} from './algorithmLab.js';
const NS='http://www.w3.org/2000/svg';
const svg=(tag,attrs={})=>{const el=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));return el;};
export function initCinematicStages(reduced=false){
  initArena(reduced);initIdentity(reduced);initAlgorithmLab(reduced);
  const sections=[...document.querySelectorAll('main > section, #home, #fin')];
  const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>target.classList.toggle('scene-active',isIntersecting)),{threshold:0});
  sections.forEach(s=>observer.observe(s));
  if(reduced)return;
  document.querySelectorAll('#contact .btn-cinematic').forEach(b=>magnetic(b));
  const edu=document.querySelector('#education'),portrait=edu?.querySelector('.edu-portrait img');
  const educationNodes=[...edu.querySelectorAll('.edu-node')];
  const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('node-revealed');io.unobserve(e.target);}}),{threshold:.15});
  educationNodes.forEach(n=>io.observe(n));
  let raf=0;
  const onScroll=()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;const r=edu.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const p=Math.max(-1,Math.min(1,(innerHeight/2-r.top-r.height/2)/innerHeight));portrait.style.setProperty('--edu-y',(p*18).toFixed(1)+'px');});};
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();
  window.addEventListener('pagehide',()=>{observer.disconnect();io.disconnect();window.removeEventListener('scroll',onScroll);cancelAnimationFrame(raf);},{once:true});
}
function magnetic(b){b.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=b.getBoundingClientRect();b.style.translate=`${(e.clientX-r.left-r.width/2)*.045}px ${(e.clientY-r.top-r.height/2)*.07}px`;},{passive:true});b.addEventListener('pointerleave',()=>b.style.translate='');}
function initArena(reduced){
  const stage=document.querySelector('#arenaStage');if(!stage)return;
  const cards=[...stage.querySelectorAll('.arena-screen')];
  const diagrams={
    'ai-thinkers':{nodes:[[40,83,'INPUT'],[130,42,'RAG'],[130,124,'AGENT'],[238,83,'CORE'],[337,83,'OUTPUT']],paths:[[0,1],[0,2],[1,3],[2,3],[3,4]]},
    collab:{nodes:[[45,83,'UI'],[155,83,'API'],[285,45,'DB'],[285,124,'AI']],paths:[[0,1],[1,2],[1,3]]}
  };
  const make=(kind)=>{
    const s=svg('svg',{viewBox:'0 0 380 170',class:'arena-screen__viz arena-svg','aria-hidden':'true'});
    if(kind==='git'){
      [['M35 55H345','#ff514c'],['M95 55Q135 115 170 115H245Q285 115 315 55','#d4af37']].forEach(([d,c],i)=>{const p=svg('path',{d,fill:'none',stroke:c,'stroke-width':2.5,pathLength:1,class:'git-draw',style:`--delay:${i*.5}s`});s.append(p);});
      [[50,55],[95,55],[170,115],[245,115],[315,55],[345,55]].forEach(([cx,cy],i)=>s.append(svg('circle',{cx,cy,r:5,fill:i>1&&i<4?'#d4af37':'#ff514c',class:'git-dot',style:`--delay:${i*.18}s`})));
      for(const [x,y,label] of [[35,32,'main'],[170,145,'feature branch'],[292,32,'merge']]){const t=svg('text',{x,y,fill:'#ccc','font-size':11});t.textContent=label;s.append(t);}
    }else if(diagrams[kind]){
      const {nodes,paths}=diagrams[kind];paths.forEach(([a,b],i)=>{const [x1,y1]=nodes[a],[x2,y2]=nodes[b],d=`M${x1} ${y1}L${x2} ${y2}`;s.append(svg('path',{d,fill:'none',stroke:'#555048','stroke-width':2}));s.append(svg('path',{d,fill:'none',stroke:i%2?'#d4af37':'#ff514c','stroke-width':3,pathLength:1,class:'data-pulse',style:`--delay:${i*.35}s`}));});
      nodes.forEach(([x,y,label])=>{s.append(svg('rect',{x:x-28,y:y-14,width:56,height:28,rx:3,fill:'#15171a',stroke:'#9c813c'}));const t=svg('text',{x,y:y+4,'text-anchor':'middle',fill:'#f4f4f4','font-size':10});t.textContent=label;s.append(t);});
    }
    return s;
  };
  cards.forEach((card,i)=>{
    card.style.setProperty('--card-i',i);const old=card.querySelector('canvas'),kind=old.dataset.arenaViz;
    if(kind==='ide'){const terminal=document.createElement('div');terminal.className='arena-terminal arena-screen__viz';const lines=['> initialize AI assistant','> retrieve context','> run workspace tests','> build complete ✓'];lines.forEach((line,i)=>{const span=document.createElement('span');span.textContent=line;span.style.setProperty('--delay',(i*.85)+'s');terminal.append(span)});old.replaceWith(terminal);}else old.replaceWith(make(kind));
    if(!reduced){card.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=card.getBoundingClientRect();card.style.setProperty('--tilt-x',((.5-(e.clientY-r.top)/r.height)*9)+'deg');card.style.setProperty('--tilt-y',(((e.clientX-r.left)/r.width-.5)*10)+'deg');},{passive:true});card.addEventListener('pointerleave',()=>{card.style.removeProperty('--tilt-x');card.style.removeProperty('--tilt-y');});card.querySelectorAll('a').forEach(magnetic);}
  });
  const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('arena-arrived');io.unobserve(e.target);}}),{threshold:.1});cards.forEach(c=>io.observe(c));
}
function initIdentity(reduced){
  const stage=document.querySelector('#idNetStage'),core=stage?.querySelector('.id-net-core'),old=stage?.querySelector('canvas'),nodes=[...stage.querySelectorAll('.id-node')];if(!stage||!core||!old)return;
  const net=svg('svg',{class:'id-net-canvas id-svg','aria-hidden':'true'});old.replaceWith(net);
  const lines=nodes.map((node,i)=>{const path=svg('path',{fill:'none',stroke:'#705b3c','stroke-width':1.25,class:'id-connection',pathLength:1});const pulse=svg('path',{fill:'none',stroke:'#d4af37','stroke-width':2.4,pathLength:1,class:'data-pulse',style:`--delay:${i*.22}s`});net.append(path,pulse);node.style.setProperty('--node-i',i);
    const focus=()=>{path.classList.add('selected');node.classList.add('is-focus');};const blur=()=>{path.classList.remove('selected');node.classList.remove('is-focus');};
    node.addEventListener('pointerenter',focus);node.addEventListener('pointerleave',blur);node.addEventListener('focus',focus);node.addEventListener('blur',blur);return {path,pulse,node};});
  const resize=()=>{const r=stage.getBoundingClientRect(),c=core.getBoundingClientRect(),cx=c.left+c.width/2-r.left,cy=c.top+c.height/2-r.top;net.setAttribute('viewBox',`0 0 ${r.width} ${r.height}`);lines.forEach(({path,pulse,node})=>{const n=node.getBoundingClientRect(),x=n.left+n.width/2-r.left,y=n.top+n.height/2-r.top;const d=`M${cx} ${cy} Q${cx} ${y} ${x} ${y}`;path.setAttribute('d',d);pulse.setAttribute('d',d);});};
  const ro=new ResizeObserver(resize);ro.observe(stage);resize();
  const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){stage.classList.add('network-ready');resize();io.disconnect();}},{threshold:.05});io.observe(stage);
  if(!reduced){stage.addEventListener('pointermove',e=>{const r=stage.getBoundingClientRect();stage.style.setProperty('--id-x',((e.clientX-r.left-r.width/2)/r.width*3)+'deg');stage.style.setProperty('--id-y',((e.clientY-r.top-r.height/2)/r.height*-3)+'deg');},{passive:true});stage.addEventListener('pointerleave',()=>{stage.style.removeProperty('--id-x');stage.style.removeProperty('--id-y');});}
}
