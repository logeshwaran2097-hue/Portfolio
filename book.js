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
  const endpaper=document.createElement('aside');endpaper.className='leaf chapter-preview-leaf';endpaper.hidden=true;endpaper.setAttribute('aria-label','Next chapter preview');endpaper.innerHTML='<div class="leaf-inner"><div class="running-head"><span>THE NEXT CHAPTER</span><span>LG / 2027</span></div><div class="chapter-preview-content"><span class="next-chapter-kicker"></span><h2 class="next-chapter-title"></h2><figure class="next-chapter-figure" hidden><img class="next-chapter-image" alt="" decoding="async"></figure><p class="next-chapter-copy"></p><a class="next-chapter-button" href="#home">Open next chapter <span>↗</span></a></div><div class="folio"><span>LOGESHWARAN G</span><span>CONTINUE</span></div></div>';pagesEl.append(endpaper);
  function paintEndpaper(start,show){endpaper.hidden=!show;if(!show)return;const upcoming=pages[start+1]||pages[0],chapter=upcoming.querySelector('.running-head span')?.textContent.trim()||'THE PORTFOLIO',title=upcoming.querySelector('h2,h1')?.textContent.trim()||'Back to the cover';endpaper.querySelector('.next-chapter-kicker').textContent=upcoming===pages[0]?'THE END':'CHAPTER '+chapter;endpaper.querySelector('.next-chapter-title').textContent=title;const photo=upcoming.querySelector('.leaf-body img');const figure=endpaper.querySelector('.next-chapter-figure'),image=endpaper.querySelector('.next-chapter-image');figure.hidden=!photo;if(photo){image.src=photo.getAttribute('src');image.alt=photo.alt||'Next chapter illustration';}else image.removeAttribute('src');const desc=upcoming.querySelector('.deck,.large-lead,.case-intro p');endpaper.querySelector('.next-chapter-copy').textContent=desc?.textContent.trim()||'Turn the page to explore the next chapter in my journey.';const link=endpaper.querySelector('.next-chapter-button');link.href='#'+upcoming.id;link.textContent=upcoming===pages[0]?'Return to cover ↗':'Open next chapter ↗';}
  let cursor=0, lastStart=-1, oldSpread=[], animation=null, openingTimer=null;
  const opening=document.getElementById('chapterOpening');
  const chapterOf=n=>pages[n]?.querySelector('.running-head span')?.textContent.trim()||'';
  const firstPage=n=>{let i=n;while(i>1&&chapterOf(i-1)===chapterOf(n))i--;return i;};
  function resetOpening(){if(openingTimer){clearTimeout(openingTimer);openingTimer=null;}opening.hidden=true;opening.classList.remove('is-entering');}
  const chapterVisuals={
    '01':'public/assets/book/founder-opening.webp','02':'public/assets/editorial/coding.webp',
    '03':'public/assets/editorial/engineering.webp','04':'public/assets/editorial/future.webp',
    '05':'public/assets/editorial/campus.webp','06':'public/assets/editorial/software.webp',
    '07':'public/assets/editorial/software.webp','08':'public/assets/editorial/team.webp',
    '09':'public/assets/editorial/assistant.webp','10':'public/assets/brands/lb-digital-creations.jpg',
    '11':'public/assets/brands/al-technologies.webp','12':'public/assets/book/founder-opening.webp',
    '13':'public/assets/editorial/future.webp'
  };
  const brandProfiles={
    '10':{name:'LB Digital Creations',tagline:'Turning moments into memories.',left:'LB',right:'DIGITAL CREATIONS'},
    '11':{name:'AL Technologies',tagline:'Beyond Innovation. Towards Excellence.',left:'AL',right:'TECHNOLOGIES'}
  };
  // Prime only the two existing venture logos so the cinematic reveal stays smooth.
  for(const key of Object.keys(brandProfiles)){const logo=new Image();logo.src=chapterVisuals[key];}
  function revealChapter(n,isChapter){
    resetOpening();if(reduce.matches)return;
    const first=firstPage(n),label=chapterOf(n),num=label.split(' / ')[0];
    const current=pages[n],title=current.querySelector('h2,h1')?.textContent.trim()||'Welcome to my world';
    opening.querySelector('.chapter-opening__label').textContent=(isChapter?'CHAPTER '+label:'PAGE '+String(n+1).padStart(2,'0')+' · '+label.split(' / ')[1]);
    opening.querySelector('.chapter-opening__title').textContent=title;
    const profile=brandProfiles[num];
    const isBrandOpening=Boolean(profile&&isChapter);
    opening.dataset.chapter=num;
    opening.dataset.transition=isBrandOpening?'brand':isChapter?'chapter':'page';
    opening.querySelector('.chapter-opening__panel--left span').textContent=profile?.left||'LG.';
    opening.querySelector('.chapter-opening__panel--right span').textContent=profile?.right||'PORTFOLIO';
    opening.querySelector('.chapter-opening__paper small').textContent=profile?.tagline||'LOGESHWARAN G · THE PORTFOLIO';
    if(isBrandOpening){
      opening.querySelector('.chapter-opening__label').textContent='CHAPTER '+num+' · FOUNDER STORY';
      opening.querySelector('.chapter-opening__title').textContent=profile.name;
    }
    const brand=opening.querySelector('.chapter-opening__brand');
    const photo=current.querySelector('.case-photo img,.project-detail-visual img,.feature-photo img,.engineering-visual img,.portrait img,.support-photo img');
    brand.hidden=false;
    brand.src=(num==='10'||num==='11')?chapterVisuals[num]:(photo?.getAttribute('src')||chapterVisuals[num]||chapterVisuals['01']);
    brand.alt=''; 
    opening.hidden=false;opening.classList.add('is-entering');
    openingTimer=setTimeout(resetOpening,isBrandOpening?2600:profile?1350:isChapter?1450:1050);
  }
  const hashPage=()=>{let key='';try{key=decodeURIComponent(location.hash.slice(1));}catch{}const index=pages.findIndex(p=>p.id===key);return index<0?0:index;};
  function group(i){if(i===0||mq.matches)return i;const first=firstPage(i);return first+Math.floor((i-first)/2)*2;}
  function clearAnimation(){ if(animation){animation.remove(); animation=null;} }
  function render(want, {animate=false, hash=true, direction=1}={}) {
    const i=Math.max(0,Math.min(total-1,want)); const start=group(i);
    const spread=start===0||mq.matches?[start]:[start,start+1].filter(v=>v<total&&chapterOf(v)===chapterOf(start));
    const isChapterOpening=animate&&start>0&&(lastStart<=0||chapterOf(cursor)!==chapterOf(i));
    const priorStart=lastStart;
    clearAnimation();resetOpening();
    let ghost=null;
    if(animate&&start===0&&!reduce.matches&&priorStart>0&&priorStart!==start&&oldSpread.length){
      const source=pages[direction>0?oldSpread.at(-1):oldSpread[0]];
      ghost=source.cloneNode(true);ghost.classList.add('turning');if(direction<0)ghost.classList.add('back');
      ghost.setAttribute('aria-hidden','true');ghost.inert=true;ghost.removeAttribute('id');ghost.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
      ghost.removeAttribute('data-page');ghost.hidden=false;
    }
    cursor=i;lastStart=start;oldSpread=spread;
    pages.forEach((p,n)=>{p.hidden=!spread.includes(n);if(!p.hidden){p.inert=false;p.querySelector('.leaf-body').scrollTop=0;}else p.inert=true;});
    book.classList.toggle('is-closed',start===0);
    const singleChapter=start>0&&!mq.matches&&spread.length===1;
    book.classList.toggle('is-single',singleChapter);
    paintEndpaper(start,singleChapter);
    if(animate&&start>0&&(priorStart!==start||isChapterOpening))revealChapter(i,isChapterOpening);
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
  window.addEventListener('popstate',()=>render(hashPage(),{hash:false,animate:true}));
  window.addEventListener('hashchange',()=>{if(hashPage()!==cursor)render(hashPage(),{hash:false})});
  mq.addEventListener('change',()=>render(cursor,{hash:false}));reduce.addEventListener('change',()=>resetOpening());
  document.documentElement.classList.add('js');
  render(hashPage(),{hash:false,animate:hashPage()>0});
})();


