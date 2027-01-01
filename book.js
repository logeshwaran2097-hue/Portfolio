(() => {
  'use strict';
  const book = document.getElementById('book');
  const pagesEl = document.getElementById('pages');
  const pages = Array.from(pagesEl.querySelectorAll('.leaf'));
  const prev = document.getElementById('prev'), next = document.getElementById('next');
  const contents = document.getElementById('contents');
  const mq = matchMedia('(max-width:760px)'); 
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const total = pages.length;
  let cursor=0, lastStart=-1, oldSpread=[], animation=null;
  const hashPage=()=>{const key=decodeURIComponent(location.hash.slice(1));const index=pages.findIndex(p=>p.id===key); return index<0?0:index;};
  function group(i){return i===0||mq.matches?i:1+Math.floor((i-1)/2)*2;}
  function clearAnimation(){ if(animation){animation.remove(); animation=null;} }
  function render(want, {animate=false, hash=true, direction=1}={}) {
    const i=Math.max(0,Math.min(total-1,want)); const start=group(i);
    const spread=start===0||mq.matches?[start]:[start,start+1].filter(v=>v<total);
    const priorStart=lastStart;
    clearAnimation();
    let ghost=null;
    if(animate&&!reduce.matches&&priorStart>0&&start>0&&priorStart!==start&&oldSpread.length){
      const source=pages[direction>0?oldSpread.at(-1):oldSpread[0]];
      ghost=source.cloneNode(true);ghost.classList.add('turning');if(direction<0)ghost.classList.add('back');
      ghost.setAttribute('aria-hidden','true');ghost.inert=true;ghost.removeAttribute('id');ghost.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
      ghost.removeAttribute('data-page');ghost.hidden=false;
    }
    cursor=i;lastStart=start;oldSpread=spread;
    pages.forEach((p,n)=>{p.hidden=!spread.includes(n);if(!p.hidden){p.inert=false;p.querySelector('.leaf-body').scrollTop=0;}else p.inert=true;});
    book.classList.toggle('is-closed',start===0);
    if(ghost){animation=ghost;pagesEl.append(ghost);ghost.addEventListener('animationend',()=>{if(animation===ghost)clearAnimation();},{once:true});setTimeout(()=>{if(animation===ghost)clearAnimation()},700);}
    document.getElementById('pageCount').textContent='PAGE '+String(start+1).padStart(2,'0')+(spread.length===2?'–'+String(spread.at(-1)+1).padStart(2,'0'):'')+' / '+total;
    document.getElementById('chapterName').textContent=pages[cursor].querySelector('.running-head span').textContent.split(' / ')[1];
    document.getElementById('progress').style.width=((spread.at(-1)+1)/total)*100+'%';
    prev.disabled=start===0;next.disabled=spread.at(-1)>=total-1;
    next.querySelector('span').textContent=start===0?'Open book':'Next page';
    if(hash){history.pushState(null,'','#'+pages[cursor].id);}
  }
  function move(dir){const target=dir>0?oldSpread.at(-1)+1:lastStart-1;if(target<0||target>=total)return;render(target,{animate:true,direction:dir});}
  prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-turn]');if(button){move(button.dataset.turn==='next'?1:-1);return;}
    const a=event.target.closest('a[href^="#"]');if(!a)return;
    const target=pages.findIndex(p=>p.id===a.getAttribute('href').slice(1));if(target<0)return;
    event.preventDefault(); if(contents.open)contents.close();
    render(target,{animate:true,direction:target>=cursor?1:-1});
    document.getElementById('pageCount').focus?.();
  });
  document.getElementById('contentsButton').addEventListener('click',()=>contents.showModal());
  document.getElementById('closeContents').addEventListener('click',()=>contents.close());
  contents.addEventListener('click',event=>{if(event.target===contents)contents.close()});
  document.addEventListener('keydown',event=>{if(contents.open||event.altKey||event.ctrlKey||event.metaKey||/INPUT|TEXTAREA|SELECT/.test(event.target.tagName))return;
    if(event.key==='ArrowRight'){event.preventDefault();move(1)}
    else if(event.key==='ArrowLeft'){event.preventDefault();move(-1)}
  });
  let touch=null;
  pagesEl.addEventListener('touchstart',e=>{const t=e.changedTouches[0];touch={x:t.clientX,y:t.clientY};},{passive:true});
  pagesEl.addEventListener('touchend',e=>{if(!touch)return;const t=e.changedTouches[0],x=t.clientX-touch.x,y=t.clientY-touch.y;touch=null;if(Math.abs(x)>68&&Math.abs(x)>Math.abs(y)*1.6)move(x<0?1:-1);},{passive:true});
  pagesEl.addEventListener('touchcancel',()=>touch=null,{passive:true});
  window.addEventListener('popstate',()=>render(hashPage(),{hash:false}));
  window.addEventListener('hashchange',()=>{if(hashPage()!==cursor)render(hashPage(),{hash:false})});
  mq.addEventListener('change',()=>render(cursor,{hash:false}));
  document.documentElement.classList.add('js');
  render(hashPage(),{hash:false});
})();
