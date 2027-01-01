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
  // A physical book on a desk, lifted into reading position before the prologue.
  const intro=document.createElement('div');
  intro.className='book-intro-stage';intro.hidden=true;intro.setAttribute('role','dialog');intro.setAttribute('aria-label','Cinematic book opening');
  intro.innerHTML='<div class="book-intro-desk"></div><div class="book-intro-light"></div><div class="book-intro-object"><div class="book-intro-shadow"></div><div class="book-intro-volume"><div class="book-intro-back"></div><div class="book-intro-pages"></div><div class="book-intro-open-page"><span>01 / PROLOGUE</span><strong>Welcome to<br>my world.</strong><small>LOGESHWARAN G</small></div><div class="book-intro-fan">'+Array.from({length:7},(_,i)=>'<span style="--sheet:'+i+'"><i></i><i></i><i></i></span>').join('')+'</div><div class="book-intro-cover"><div class="book-intro-cover-inset"><span class="book-intro-cover-seal">LG.</span><small>THE PORTFOLIO</small><strong><span class="intro-cover-name">Logeshwaran</span>G.</strong><i></i><small>BEYOND CODE INTO CREATION</small></div></div><div class="book-intro-spine"></div></div></div><div class="book-intro-heading"><span>THE DIGITAL EXPERIENCE / 2027</span><strong>A book of creation</strong><small>Every page, a new story.</small></div><button type="button" class="book-intro-skip">Skip intro ↗</button>';
  document.body.append(intro);
  let introTimer=null,introTarget=null,priorFocus=null;
  function cancelIntro(){if(introTimer!==null)clearTimeout(introTimer);introTimer=null;introTarget=null;intro.hidden=true;intro.classList.remove('is-playing');document.body.classList.remove('book-intro-playing');}
  function finishIntro(){if(introTarget===null)return;const target=introTarget;cancelIntro();render(target,{animate:true,direction:1,skipIntro:true});next.focus({preventScroll:true});}
  function playBookIntro(target){
    if(reduce.matches){render(target,{animate:false,direction:1,skipIntro:true});return;}
    if(introTarget!==null)return;introTarget=target;priorFocus=document.activeElement;intro.hidden=false;intro.classList.add('is-playing');document.body.classList.add('book-intro-playing');
    intro.querySelector('.book-intro-skip').focus({preventScroll:true});
    introTimer=setTimeout(finishIntro,3700);
  }
  intro.querySelector('.book-intro-skip').addEventListener('click',finishIntro);
  intro.addEventListener('keydown',e=>{if(e.key==='Escape'||e.key===' '){if(e.key==='Escape'){e.preventDefault();finishIntro();}}if(e.key==='Tab'){e.preventDefault();intro.querySelector('.book-intro-skip').focus();}});


  // The first visit plays an actual cinematic film; the next step remains the interactive book.
  const arrival=document.createElement('div');
  arrival.className='reader-arrival';arrival.hidden=true;arrival.setAttribute('role','dialog');arrival.setAttribute('aria-modal','true');arrival.setAttribute('aria-label','The story begins: enter the study');
  arrival.innerHTML='<div class="arrival-stage"><video class="arrival-video" muted playsinline preload="none" aria-label="Cinematic introduction: a reader enters the study, picks up a book and reads"></video><div class="arrival-loading" role="status">Opening the study…</div></div><button class="arrival-skip" type="button">Skip introduction ↗</button>';
  document.body.append(arrival);
  let arrivalActive=false,arrivalTimer=null,arrivalLoadTimer=null;
  const arrivalVideo=arrival.querySelector('video');
  function finishArrival(){
    if(!arrivalActive)return;arrivalActive=false;clearTimeout(arrivalTimer);clearTimeout(arrivalLoadTimer);
    arrivalVideo.pause();arrival.hidden=true;arrival.classList.remove('is-playing','is-leaving','is-revealing');document.body.classList.remove('arrival-playing','cover-reveal');
    if(cursor===0)document.querySelector('#home [data-turn]')?.focus({preventScroll:true});
  }
  function playArrival(){
    if(reduce.matches||arrivalActive)return;arrivalActive=true;arrival.hidden=false;document.body.classList.add('arrival-playing');
    arrival.querySelector('.arrival-skip').focus({preventScroll:true});arrivalVideo.muted=true;
    arrivalVideo.src='public/assets/book/reader-real-intro.mp4';arrivalVideo.preload='auto';
    arrivalLoadTimer=setTimeout(finishArrival,6500);
    arrivalVideo.play().catch(finishArrival);
  }
  arrivalVideo.addEventListener('playing',()=>{if(!arrivalActive)return;clearTimeout(arrivalLoadTimer);arrival.classList.add('is-playing');if(!arrivalTimer){const length=Number.isFinite(arrivalVideo.duration)?arrivalVideo.duration:15;arrivalTimer=setTimeout(finishArrival,(length+5)*1000);}});
  arrivalVideo.addEventListener('ended',()=>{if(!arrivalActive)return;clearTimeout(arrivalTimer);if(reduce.matches){finishArrival();return;}arrival.classList.add('is-revealing');document.body.classList.add('cover-reveal');arrivalTimer=setTimeout(finishArrival,1900);});arrivalVideo.addEventListener('error',finishArrival);
  arrival.querySelector('.arrival-skip').addEventListener('click',finishArrival);
  arrival.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();finishArrival();}if(event.key==='Tab'){event.preventDefault();arrival.querySelector('.arrival-skip').focus();}});

  const openingPaper=opening.querySelector('.chapter-opening__paper');
  const cinematicStage=document.createElement('div');
  cinematicStage.className='cinematic-visuals';cinematicStage.setAttribute('aria-hidden','true');cinematicStage.hidden=true;
  for(let index=0;index<2;index++){
    const frame=document.createElement('div');frame.className='cinematic-visual';
    const img=document.createElement('img');img.alt='';img.decoding='async';img.className='cinematic-visual__image';
    frame.append(img);cinematicStage.append(frame);
  }
  openingPaper.prepend(cinematicStage);
  const visualFrames=Array.from(cinematicStage.children);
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
  const technologyVisuals=['coding','software','engineering','assistant','git','studio','safety','future'];
  function visualFor(page){
    if(!page)return null;
    const image=page.querySelector('.case-photo img,.project-detail-visual img,.feature-photo img,.engineering-visual img,.portrait img,.support-photo img,.venture-app-phone img,.project-image img,.milestones img,.venture-app-visual img');
    const num=page.querySelector('.running-head span')?.textContent.trim().split(' / ')[0];
    let src=image?.getAttribute('src');
    if(!src&&/^skills-\d+$/.test(page.id)){const k=Number(page.id.split('-')[1])-1;src='public/assets/editorial/'+technologyVisuals[k%technologyVisuals.length]+'.webp';}
    if(!src&&num==='10')src='public/assets/projects/lb-digital-creations.webp';
    if(!src&&num==='11')src='public/assets/projects/al-technologies-venture.webp';
    if(!src)src=chapterVisuals[num]||chapterVisuals['01'];
    const title=page.querySelector('h2,h1')?.textContent.trim()||'The portfolio';
    const projectName=page.querySelector('.case-number span')?.textContent.trim().replace(/^\/\s*/,'');
    const caption=projectName&&title==='Inside the build'?projectName+' · Inside the build':title;
    const portrait=Boolean(image?.closest('.portrait,.venture-app-phone')||src.includes('/poses/')||src.includes('portrait')||src.includes('customer-home')||src.includes('customer-feedback')||src.includes('customer-services')||src.includes('founder-opening'));
    return {src,caption,portrait};
  }
  function setVisuals(n,spread){
    const main=visualFor(pages[n]);
    const other=spread.find(i=>i!==n);
    const secondary=other===undefined?null:visualFor(pages[other]);
    const dual=Boolean(secondary&&secondary.src!==main.src);
    cinematicStage.hidden=false;cinematicStage.classList.toggle('is-dual',dual);
    for(const [i,frame] of visualFrames.entries()){
      const visual=i===0?main:dual?secondary:null;
      frame.hidden=!visual;
      if(!visual)continue;
      const img=frame.querySelector('img');img.src=visual.src;img.alt='';
      frame.style.setProperty('--visual-bg','url("'+visual.src+'")');
      frame.dataset.portrait=String(visual.portrait);
      frame.dataset.caption=visual.caption;
    }
    return main;
  }
  const chapterThemes={
    '01':{short:'PROLOGUE',tagline:'The story begins.',accent:'#e2ba76',motion:'dolly'},
    '02':{short:'ABOUT ME',tagline:'The person behind the code.',accent:'#e7bd86',motion:'iris'},
    '03':{short:'TECHNOLOGY',tagline:'A universe of tools and ideas.',accent:'#7de0e9',motion:'scan'},
    '04':{short:'JOURNEY',tagline:'Every milestone tells a story.',accent:'#f0c97e',motion:'dolly'},
    '05':{short:'EDUCATION',tagline:'Building a foundation for the future.',accent:'#b8e0b0',motion:'iris'},
    '06':{short:'PROJECTS',tagline:'Ideas into reality.',accent:'#9ccaff',motion:'scan'},
    '07':{short:'PROJECT FILES',tagline:'Inside the engineering.',accent:'#b2d7ff',motion:'scan'},
    '08':{short:'EXPERIENCE',tagline:'Learning through collaboration.',accent:'#bee2ae',motion:'iris'},
    '09':{short:'RESEARCH',tagline:'Intelligence in action.',accent:'#d8b9ff',motion:'scan'},
    '12':{short:'NETWORK',tagline:'Beyond the portfolio.',accent:'#c9deeb',motion:'iris'},
    '13':{short:'FINALE',tagline:'The next chapter is unwritten.',accent:'#f5dba4',motion:'dolly'}
  };
  function revealChapter(n,isChapter,spread=[n]){
    resetOpening();if(reduce.matches)return;
    const first=firstPage(n),label=chapterOf(n),num=label.split(' / ')[0];
    const current=pages[n],title=current.querySelector('h2,h1')?.textContent.trim()||'Welcome to my world';
    opening.querySelector('.chapter-opening__label').textContent=(isChapter?'CHAPTER '+label:'PAGE '+String(n+1).padStart(2,'0')+' · '+label.split(' / ')[1]);
    opening.querySelector('.chapter-opening__title').textContent=title;
    const profile=brandProfiles[num];
    const isBrandOpening=Boolean(profile&&isChapter);
    opening.dataset.chapter=num;
    opening.dataset.transition=isBrandOpening?'brand':'chapter';
    const theme=chapterThemes[num];
    opening.dataset.chapterMotion=theme?.motion||'dolly';
    opening.style.setProperty('--chapter-glow',theme?.accent||'#d7b578');
    opening.querySelector('.chapter-opening__panel--left span').textContent=profile?.left||num;
    opening.querySelector('.chapter-opening__panel--right span').textContent=profile?.right||theme?.short||'PORTFOLIO';
    opening.querySelector('.chapter-opening__paper small').textContent=profile?.tagline||theme?.tagline||'LOGESHWARAN G · THE PORTFOLIO';
    if(isBrandOpening){
      opening.querySelector('.chapter-opening__label').textContent='CHAPTER '+num+' · FOUNDER STORY';
      opening.querySelector('.chapter-opening__title').textContent=profile.name;
    }
    const brand=opening.querySelector('.chapter-opening__brand');
    if(isBrandOpening){
      cinematicStage.hidden=true;
      brand.hidden=false;brand.src=chapterVisuals[num];brand.alt='';
      opening.dataset.mode='brand';
    }else{
      brand.hidden=true;
      // Chapter divider: the first page supplies a full-bleed editorial visual.
      const main=setVisuals(first,[first]);
      opening.dataset.mode='cinematic';
      opening.querySelector('.chapter-opening__label').textContent='CHAPTER '+num+' · '+(theme?.short||label.split(' / ')[1]);
      opening.querySelector('.chapter-opening__title').textContent=main.caption;
    }
    opening.hidden=false;opening.classList.add('is-entering');
    openingTimer=setTimeout(resetOpening,isBrandOpening?2600:2600);
  }
  const hashPage=()=>{let key='';try{key=decodeURIComponent(location.hash.slice(1));}catch{}const index=pages.findIndex(p=>p.id===key);return index<0?0:index;};
  function group(i){if(i===0||mq.matches)return i;const first=firstPage(i);return first+Math.floor((i-first)/2)*2;}
  function clearAnimation(){ if(animation){animation.remove(); animation=null;} }
  function render(want, {animate=false, hash=true, direction=1,skipIntro=false}={}) {
    const i=Math.max(0,Math.min(total-1,want));
    if(introTarget!==null)return;
    if(animate&&i===1&&lastStart===0&&!skipIntro&&!reduce.matches){playBookIntro(i);return;}
    const start=group(i);
    const spread=start===0||mq.matches?[start]:[start,start+1].filter(v=>v<total&&chapterOf(v)===chapterOf(start));
    const isChapterOpening=animate&&start>0&&(lastStart<=0||chapterOf(cursor)!==chapterOf(i));
    const priorStart=lastStart;
    clearAnimation();resetOpening();
    let ghost=null;
    if(animate&&!isChapterOpening&&!reduce.matches&&priorStart>0&&start>0&&priorStart!==start&&oldSpread.length){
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
    if(isChapterOpening)revealChapter(i,true,spread);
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
  document.addEventListener('keydown',event=>{if(arrivalActive||introTarget!==null||contents.open||event.altKey||event.ctrlKey||event.metaKey||/INPUT|TEXTAREA|SELECT/.test(event.target.tagName))return;
    if(event.key==='ArrowRight'){event.preventDefault();move(1)}
    else if(event.key==='ArrowLeft'){event.preventDefault();move(-1)}
  });
  let touch=null;
  pagesEl.addEventListener('touchstart',e=>{const t=e.changedTouches[0];touch={x:t.clientX,y:t.clientY};},{passive:true});
  pagesEl.addEventListener('touchend',e=>{if(!touch)return;const t=e.changedTouches[0],x=t.clientX-touch.x,y=t.clientY-touch.y;touch=null;if(Math.abs(x)>68&&Math.abs(x)>Math.abs(y)*1.6)move(x<0?1:-1);},{passive:true});
  pagesEl.addEventListener('touchcancel',()=>touch=null,{passive:true});
  window.addEventListener('popstate',()=>render(hashPage(),{hash:false,animate:true}));
  window.addEventListener('hashchange',()=>{if(hashPage()!==cursor)render(hashPage(),{hash:false})});
  mq.addEventListener('change',()=>render(cursor,{hash:false}));reduce.addEventListener('change',()=>{resetOpening();if(reduce.matches&&introTarget!==null)finishIntro();if(reduce.matches&&arrivalActive)finishArrival();});
  document.documentElement.classList.add('js');
  const initialPage=hashPage();render(initialPage,{hash:false,animate:initialPage>0});
  if(initialPage===0&&!reduce.matches)playArrival();
})();


