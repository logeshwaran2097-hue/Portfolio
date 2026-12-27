// One persistent WebGL2 renderer. A continuous architectural camera is rendered
// first, then scene-local 3D sculptures use the DOM's actual viewport rectangles
// as scissor regions. This keeps all foreground text, links and portrait layers
// independent, and prevents visual spill between chapters.
export async function initCinematicWorld(){
  const html=document.documentElement;
  const reducedQuery=matchMedia('(prefers-reduced-motion: reduce)');
  if(reducedQuery.matches){html.dataset.worldRenderer='reduced-motion';return;}
  const canvas=document.getElementById('cinematicWorld');if(!canvas)return;
  let T,lib,sets,renderer,envTarget;
  let disposed=false,raf=0,frame=0,last=0,px=0,py=0,tx=0,ty=0,slow=0,quality=1;
  let width=0,height=0,ratio=1;
  const mobileQuery=matchMedia('(max-width:900px), (hover:none) and (pointer:coarse)');
  const compactSkills=matchMedia('(max-width:950px), (max-height:650px), (hover:none) and (pointer:coarse)');
  const controller=new AbortController(), signal=controller.signal;
  const views=[
    ['identity','#about .about-figure'],
    ['skills','#techStage'],
    ['museum','#worldMuseumView'],
    ['startup','#startupWorldView'],
  ];
  const targets=views.map(([id,selector])=>[id,document.querySelector(selector)]).filter(([,el])=>el);
  const canvasSupported=()=>{try{return !!window.WebGL2RenderingContext;}catch{return false;}};
  if(!canvasSupported()){html.dataset.worldRenderer='fallback';return;}
  function fallback(){html.classList.remove('world-ready','world-gate-ready');html.dataset.worldRenderer='fallback';canvas.hidden=true;
    document.querySelectorAll('.world-drawn').forEach(e=>e.classList.remove('world-drawn'));}
  function dispose(){
    if(disposed)return;disposed=true;cancelAnimationFrame(raf);raf=0;controller.abort();fallback();
    try{sets?.dispose();lib?.dispose();envTarget?.dispose();renderer?.dispose();}catch{}
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();dispose();},{signal});
  try{
    T=await import('../../public/vendor/three/three.module.min.js');
    const geom=await import('./geometry.js'), sc=await import('./sets.js');
    if(document.hidden||reducedQuery.matches){fallback();return;}
    const options={alpha:false,antialias:!mobileQuery.matches,powerPreference:mobileQuery.matches?'low-power':'high-performance',stencil:false,depth:true};
    const gl=canvas.getContext('webgl2',options);
    if(!gl){fallback();return;}
    renderer=new T.WebGLRenderer({canvas,context:gl,...options});
    renderer.autoClear=false;renderer.setClearColor(0x050505,1);renderer.outputColorSpace=T.SRGBColorSpace;
    renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
    // A small procedural photographic lighting rig provides real metallic
    // reflections, with no downloaded HDRI or remote dependency.
    const env=new T.Scene();env.background=new T.Color(0x151412);
    const g=new T.BoxGeometry(1,1,1);const materials=[];
    for(const [x,y,z,sx,sy,sz,color] of [[-3,3,2,1.2,5,.2,0xf5dbb1],[3,1,-2,1.0,3,.2,0xb9c4d8],[0,5,0,5,.3,3,0xf6e2cb],[0,-2,4,5,.5,.2,0xa77739]]){
      const mat=new T.MeshBasicMaterial({color});materials.push(mat);const panel=new T.Mesh(g,mat);panel.position.set(x,y,z);panel.scale.set(sx,sy,sz);env.add(panel);
    }
    // Touch devices use direct lights and avoid the expensive environment
    // convolution at startup. Desktop receives the metallic reflection map.
    if(!mobileQuery.matches){const pmrem=new T.PMREMGenerator(renderer);envTarget=pmrem.fromScene(env,.025);pmrem.dispose();}
    g.dispose();materials.forEach(m=>m.dispose());
    lib=geom.makeGeometryLibrary(envTarget?.texture||null);sets=sc.makeSets(lib,envTarget?.texture||null);
    canvas.hidden=false;
    function resize(){
      width=Math.max(1,innerWidth);height=Math.max(1,innerHeight);
      ratio=Math.max(.7,Math.min(devicePixelRatio||1,mobileQuery.matches?1:1.35)*quality);
      renderer.setPixelRatio(ratio);renderer.setSize(width,height,false);
    }
    resize();
    function pointer(e){if(e.pointerType==='touch')return;tx=(e.clientX/width-.5)*2;ty=(.5-e.clientY/height)*2;}
    addEventListener('pointermove',pointer,{passive:true,signal});addEventListener('pointerleave',()=>{tx=ty=0;},{passive:true,signal});
    // Dragging a device or project model on mobile rotates the same real
    // geometry. Vertical scrolling remains native (touch-action: pan-y).
    document.querySelectorAll('[data-world-drag]').forEach(el=>{
      let start=null;
      el.addEventListener('pointerdown',e=>{start={x:e.clientX,y:e.clientY};},{passive:true,signal});
      el.addEventListener('pointermove',e=>{if(start&&e.pointerType==='touch'){tx=Math.max(-1,Math.min(1,(e.clientX-start.x)/100));ty=Math.max(-1,Math.min(1,(start.y-e.clientY)/100));}},{passive:true,signal});
      ['pointerup','pointercancel','pointerleave'].forEach(type=>el.addEventListener(type,()=>{start=null;tx=ty=0;},{signal}));
    });
    addEventListener('resize',resize,{passive:true,signal});mobileQuery.addEventListener('change',resize,{signal});
    reducedQuery.addEventListener('change',e=>{if(e.matches)dispose();},{signal});
    addEventListener('pagehide',e=>{if(!e.persisted)dispose();else cancelAnimationFrame(raf);},{signal});
    addEventListener('pageshow',()=>{if(!disposed&&!document.hidden){last=0;raf=requestAnimationFrame(draw);}},{signal});
    document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(raf);raf=0;last=0;if(!document.hidden&&!disposed)raf=requestAnimationFrame(draw);},{signal});
    const home=document.getElementById('home');
    const state={};
    function draw(now){
      raf=0;if(disposed||document.hidden)return;
      if(html.classList.contains('lux-intro-active')){last=0;raf=requestAnimationFrame(draw);return;}
      const delta=last?now-last:16;if(mobileQuery.matches&&last&&delta<30){raf=requestAnimationFrame(draw);return;}
      last=now;const dt=Math.min(.075,delta/1000);
      if(delta>34)slow++;else slow=Math.max(0,slow-1);
      if(slow>45&&quality>.74){quality=.74;slow=0;resize();}
      px+=(tx-px)*Math.min(1,dt*5);py+=(ty-py)*Math.min(1,dt*5);
      const phase=home?.dataset.introPhase||'settled',introTime=Math.max(0,(now-Number(home?.dataset.introStarted||now))/1000);
      const gateActive=['logo','doors','welcome'].includes(phase)&&!home.classList.contains('lux-intro-gentle')&&home.dataset.introRenderer!=='css-kinetic';
      const ctx={t:now/1000,dt,px,py,mobile:mobileQuery.matches,scrollY,progress:0,introTime,phase};
      try {
        renderer.setScissorTest(false);renderer.setViewport(0,0,width,height);renderer.clear(true,true,true);
        sets.renderBase(renderer,width,height,ctx);
        renderer.setScissorTest(true);
        const rendered=[];
        for(const [id,el] of targets){
          if(id==='gate'&&!gateActive)continue;
          if(id==='home'&&gateActive)continue;
          if(id==='gallery'&&mobileQuery.matches)continue;
          let r=el.getBoundingClientRect();
          // Technology cards are independent of the global GPU world on
          // compact/touch screens, so a slow or missing context cannot hide
          // or delay their static CSS composition and tap targets.
          if(id==='skills'&&compactSkills.matches){el.classList.remove('world-drawn');continue;}
          if(r.width<10||r.height<10||r.bottom<0||r.top>height||r.right<0||r.left>width)continue;
          const left=Math.max(0,r.left),right=Math.min(width,r.right),top=Math.max(0,r.top),bottom=Math.min(height,r.bottom);
          if(right-left<5||bottom-top<5)continue;
          const sec=el.closest('main>section, #home, #fin');
          const srect=sec?.getBoundingClientRect()||r;
          ctx.progress=Math.max(0,Math.min(1,(height-srect.top)/(srect.height+height)));
          renderer.setViewport(r.left,height-r.bottom,r.width,r.height);
          renderer.setScissor(left,height-bottom,right-left,bottom-top);renderer.clearDepth();
          sets.renderSet(renderer,id,r,ctx);
          if(!el.classList.contains('world-drawn'))el.classList.add('world-drawn');
          rendered.push(id);
        }
        renderer.setScissorTest(false);renderer.setViewport(0,0,width,height);
        html.classList.add('world-ready');html.classList.toggle('world-gate-ready',gateActive&&rendered.includes('gate'));
        html.dataset.worldRenderer='three-webgl2';html.dataset.worldViews=rendered.join(',');
        if(++frame%45===0){html.dataset.worldDrawCalls=String(renderer.info.render.calls);html.dataset.worldQuality=String(ratio.toFixed(2));}
      }catch(error){console.warn('[cinematic-world] using stable HTML fallback:',error.message);dispose();return;}
      raf=requestAnimationFrame(draw);
    }
    raf=requestAnimationFrame(draw);
  }catch(error){console.warn('[cinematic-world] WebGL fallback:',error.message);dispose();}
}
