// The same source content, two intentionally different ways to explore it.
const CHAPTERS=[['home','01','Introduction'],['about','02','About me'],['universe','03','Skills'],['chrono','04','Engineering journey'],['education','05','Education'],['gallery','06','Project exhibition'],['projects-showcase','07','Featured projects'],['experience','08','Hackathons'],['research','09','Research'],['entrepreneurship','10','My startup'],['professional-network','11','Professional network'],['fin','12','Finale']];
export function initDeviceExperience(){
 const rail=document.querySelector('#desktopChapterRail'),list=document.querySelector('#mobileChapterList'),dock=document.querySelector('#mobileDock'),dialog=document.querySelector('#mobileChapters');
 if(!rail||!list||!dock||!dialog)return;
 CHAPTERS.forEach(([id,num,title])=>{
   const item=document.createElement('a');item.href='#'+id;item.dataset.chapterLink=id;item.innerHTML='<span>'+num+'</span><strong>'+title+'</strong>';item.setAttribute('aria-label',title);rail.append(item);
   const mobile=item.cloneNode(true);list.append(mobile);
   mobile.addEventListener('click',()=>dialog.close());
 });
 const open=document.querySelector('#mobileChaptersOpen'),close=document.querySelector('#mobileChaptersClose');
 open.addEventListener('click',()=>dialog.showModal());close.addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 const mobile=matchMedia('(max-width:900px), (hover:none) and (pointer:coarse)');
 const setDevice=()=>{document.documentElement.dataset.experience=mobile.matches?'mobile':'desktop';if(!mobile.matches&&dialog.open)dialog.close();};
 setDevice();mobile.addEventListener('change',setDevice);
 let current='home',raf=0;
 function update(){raf=0;const y=innerHeight*.35;for(const [id] of CHAPTERS){const el=document.getElementById(id);if(!el)continue;const r=el.getBoundingClientRect();if(r.top<=y&&r.bottom>y){current=id;break;}}
  rail.querySelectorAll('a').forEach(a=>a.classList.toggle('active',a.dataset.chapterLink===current));
  dock.querySelectorAll('a').forEach(a=>{const group=a.dataset.dock;const active=group===current||(group==='gallery'&&current==='projects-showcase')||(group==='chrono'&&current==='education')||(group==='home'&&current==='about');a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
 }
 const request=()=>{if(!raf)raf=requestAnimationFrame(update);};addEventListener('scroll',request,{passive:true});addEventListener('resize',request,{passive:true});request();
 // Wrap the same four engineering cards in a mobile swipe lane without copying
 // any content. On desktop display:contents keeps their original grid positions.
 const arena=document.querySelector('#arenaStage');
 if(arena){const lane=document.createElement('div');lane.id='mobileArenaLane';lane.className='arena-lane';const core=arena.querySelector('.arena-core');[...arena.querySelectorAll('.arena-screen')].forEach(card=>lane.append(card));arena.append(lane);const controls=document.createElement('div');controls.className='mobile-carousel-controls';controls.dataset.mobileControls=lane.id;arena.append(controls);}
 document.querySelectorAll('[data-mobile-controls]').forEach(container=>{
   const target=document.getElementById(container.dataset.mobileControls);if(!target)return;
   const prev=document.createElement('button'),next=document.createElement('button'),label=document.createElement('span');
   prev.type=next.type='button';prev.textContent='‹';next.textContent='›';prev.setAttribute('aria-label','Previous card');next.setAttribute('aria-label','Next card');label.setAttribute('aria-live','polite');container.append(prev,label,next);
   const children=()=>[...target.children].filter(e=>e.matches('.g-card,.proj-card,.arena-screen'));
   const position=()=>{const items=children();if(!items.length){label.textContent='0 / 0';return;}const index=Math.min(items.length-1,Math.max(0,items.reduce((best,e,i)=>Math.abs(e.getBoundingClientRect().left-target.getBoundingClientRect().left)<Math.abs(items[best].getBoundingClientRect().left-target.getBoundingClientRect().left)?i:best,0)));label.textContent=(index+1)+' / '+items.length;prev.disabled=target.scrollLeft<=4;next.disabled=target.scrollLeft+target.clientWidth>=target.scrollWidth-4;};
   const scroll=direction=>{const items=children(),step=items[0]?.getBoundingClientRect().width||target.clientWidth;target.scrollBy({left:direction*(step+12),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});};
   prev.addEventListener('click',()=>scroll(-1));next.addEventListener('click',()=>scroll(1));target.addEventListener('scroll',position,{passive:true});
   new ResizeObserver(position).observe(target);new MutationObserver(position).observe(target,{childList:true});position();
 });
}
