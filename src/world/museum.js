import {CARDS} from '../scene4/layout4.js';
import {openGalleryProject} from '../scene4/boot4.js';

export function initWorldMuseum(){
 const el=document.getElementById('worldMuseum');if(!el)return;
 const image=el.querySelector('.world-museum-fallback'),title=el.querySelector('#museumProjectTitle'),status=el.querySelector('#museumProjectStatus'),index=el.querySelector('#museumProjectIndex');
 const prev=el.querySelector('[data-museum-prev]'),next=el.querySelector('[data-museum-next]'),details=el.querySelector('[data-museum-details]'),view=el.querySelector('#worldMuseumView');
 let current=0,touch=null;
 function select(i){current=(i+CARDS.length)%CARDS.length;const c=CARDS[current];el.dataset.selected=String(current);
   title.textContent=c.title;status.textContent=c.status;index.textContent=String(current+1).padStart(2,'0')+' / '+String(CARDS.length).padStart(2,'0');
   image.src=c.image;image.alt=c.title+' illustrative project visual';
   el.querySelectorAll('[data-museum-index]').forEach(b=>{const on=Number(b.dataset.museumIndex)===current;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
 }
 prev.addEventListener('click',()=>select(current-1));next.addEventListener('click',()=>select(current+1));details.addEventListener('click',()=>openGalleryProject(current,details));
 const steps=el.querySelector('#museumSteps');
 CARDS.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.dataset.museumIndex=String(i);b.textContent=String(i+1).padStart(2,'0');b.setAttribute('aria-label','Select '+c.title);b.addEventListener('click',()=>select(i));steps.append(b);});
 el.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();select(current+(e.key==='ArrowRight'?1:-1));}});
 view.addEventListener('touchstart',e=>{const f=e.changedTouches[0];touch={x:f.clientX,y:f.clientY};},{passive:true});
 view.addEventListener('touchend',e=>{if(!touch)return;const f=e.changedTouches[0],dx=f.clientX-touch.x,dy=f.clientY-touch.y;touch=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4)select(current+(dx<0?1:-1));},{passive:true});
 select(0);
}
