// Closing motion without a persistent ambient canvas or duplicated floor lighting.
export async function initFinale(){
  const section=document.getElementById('fin');if(!section)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced){section.classList.add('is-on');return;}
  const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){section.classList.add('is-on');io.disconnect();}},{threshold:.04});io.observe(section);
  section.querySelectorAll('.fin-mag').forEach(b=>{
    b.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=b.getBoundingClientRect();b.style.translate=`${(e.clientX-r.left-r.width/2)*.055}px ${(e.clientY-r.top-r.height/2)*.08}px`;},{passive:true});
    b.addEventListener('pointerleave',()=>b.style.translate='');
  });
}
