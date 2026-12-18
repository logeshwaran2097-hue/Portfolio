import * as T from '../../public/vendor/three/three.module.min.js';
import {CARDS} from '../scene4/layout4.js';

const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const ease=(a,b,dt,k=8)=>a+(b-a)*(1-Math.exp(-k*dt));
const TAU=Math.PI*2;
export function makeSets(lib,environment){
  const {m,box,sphere,cylinder,torus,group,frame,line,logo,platform,arch,screen,laptop,phone,mesh,geo}=lib;
  const textures=new Map(), screenMaterials=new Map(), loader=new T.TextureLoader();
  const textureMaterial=url=>{
    if(screenMaterials.has(url))return screenMaterials.get(url);
    const material=new T.MeshBasicMaterial({color:0x28251f,toneMapped:false});
    const texture=loader.load(url,t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;material.map=t;material.color.set(0xffffff);material.needsUpdate=true;},undefined,()=>{});
    textures.set(url,texture);screenMaterials.set(url,material);return material;
  };
  function labelMaterial(text,color='#e8d1ac'){
    const c=document.createElement('canvas');c.width=512;c.height=256;const ctx=c.getContext('2d');
    ctx.fillStyle='#10100f';ctx.fillRect(0,0,512,256);ctx.strokeStyle='#775e3d';ctx.lineWidth=4;ctx.strokeRect(14,14,484,228);
    ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 86px Georgia, serif';ctx.fillText(text,256,128);
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;textures.set('label:'+text,tex);
    const material=new T.MeshBasicMaterial({map:tex,toneMapped:false});screenMaterials.set('label:'+text,material);return material;
  }
  function makeScene(){const scene=new T.Scene();scene.environment=environment;scene.add(new T.HemisphereLight(0xf5dfbb,0x27292c,1.6));
    const key=new T.DirectionalLight(0xffd6a0,3.4);key.position.set(-3,5,7);scene.add(key);
    const fill=new T.DirectionalLight(0xd2dcf0,1.3);fill.position.set(5,-1,3);scene.add(fill);
    const rim=new T.DirectionalLight(0xe1ad63,1.8);rim.position.set(2,3,-5);scene.add(rim);return scene;}
  const base=makeScene();base.background=new T.Color(0x050505);base.fog=new T.FogExp2(0x050505,.042);
  const corridor=group(base);
  const corridorFloor=new T.MeshStandardMaterial({color:0x060607,metalness:0,roughness:1,envMapIntensity:0});
  box(corridor,20,.18,54,corridorFloor,0,-2.65,-16);
  for(let k=0;k<11;k++){
    const z=3-k*4.7;
    for(const sign of [-1,1]){
      box(corridor,.68,5.4,.65,m.obsidian,sign*7.6,.15,z);
      box(corridor,.028,5.2,.07,m.brass,sign*7.24,.15,z+.35);
      box(corridor,.056,.025,4.7,m.brass,sign*4.7,-2.52,z-2.35);
      box(corridor,.052,.025,4.7,m.midnight,sign*2.3,-2.52,z-2.35);
    }
    box(corridor,15.5,.25,.42,m.obsidian,0,2.84,z);
    box(corridor,15.0,.022,.045,m.brass,0,2.69,z+.18);
  }
  const dustGeo=new T.BufferGeometry(),dust=new Float32Array(120*3);
  for(let i=0;i<120;i++){dust[i*3]=(Math.sin(i*17.31)*.5)*17;dust[i*3+1]=(Math.sin(i*31.77)*.5)*5;dust[i*3+2]=-((i*13.37)%37);}
  dustGeo.setAttribute('position',new T.BufferAttribute(dust,3));geo.push(dustGeo);
  const dustMat=new T.PointsMaterial({size:.022,color:0xd9b57e,transparent:true,opacity:.36,depthWrite:false});const particles=new T.Points(dustGeo,dustMat);base.add(particles);
  const baseCamera=new T.PerspectiveCamera(55,1,.1,80);
  function renderBase(renderer,w,h,c){
    baseCamera.aspect=w/h;baseCamera.fov=c.mobile?66:56;baseCamera.updateProjectionMatrix();
    // Move through repeated architecture continuously with the document.
    const travel=(c.scrollY*.0032)%4.7;corridor.position.z=travel;particles.position.z=(c.scrollY*.002)%4.7;
    baseCamera.position.set(c.px*.23,.28+c.py*.13,8);baseCamera.lookAt(c.px*.15,-.1,-16);renderer.render(base,baseCamera);
  }

  const cache=new Map();
  const make=(id)=>{
    if(cache.has(id))return cache.get(id);
    const scene=makeScene(),root=group(scene);
    const camera=new T.PerspectiveCamera(41,1,.1,100);
    let distance=7.8,fitWidth=4.8,targetX=0,targetY=0,closeup=false,update=()=>{};
    if(id==='gate'){
      distance=8.6;fitWidth=6.2;const entry=group(root,0,0,0);
      arch(entry,6.5,5.5,-.18,true);platform(entry,3.4,-2.76,0);
      const back=arch(entry,4.8,4.8,-2.4,true);arch(entry,4.3,4.3,-3.65,true);
      const doors=[];
      for(const side of [-1,1]){
        const hinge=group(entry,side*3.18,0,.15);const panel=group(hinge,-side*1.57,0,0);
        box(panel,3.1,5.4,.17,m.midnight);frame(panel,2.84,5.13,.09,m.gold,0,0,.12,.045);frame(panel,2.58,4.86,.06,m.brass,0,0,.15,.024);
        for(let k=0;k<9;k++)box(panel,.035,4.38,.065,m.brass,-1.18+k*.295,0,.125);
        box(panel,.10,.75,.15,m.gold,-side*1.10,0,.22);
        box(panel,2.73,.08,.08,m.edge,0,1.72,.16);
        doors.push({hinge,side});
      }
      const monogram=logo(root,1.30,0,.10,1.05);
      const halo=torus(monogram,1.37,.014,m.gold,0,0,-.16,TAU,100);
      const shaft=group(root,0,0,-1);
      for(let i=0;i<4;i++){const beam=box(shaft,.025,5,.03,m.edge,-1.4+i*.9,0,-1.7);beam.rotation.z=-.055+i*.035;}
      update=(c)=>{
        const e=c.introTime;
        const door=smooth((e-.95)/1.25);
        doors.forEach(({hinge,side})=>hinge.rotation.y=-side*door*Math.PI*.47);
        const k=smooth(e/.7),out=smooth((e-.86)/.65);
        monogram.scale.setScalar(Math.max(.001,1.30*(.60+.40*k)*(1-out)));monogram.rotation.y=(1-k)*Math.PI*1.3;monogram.visible=e<1.52;
        halo.rotation.z=c.t*.1;shaft.visible=e>1.1;
        entry.scale.x=c.mobile?.56:1;camera.position.z=distance*(c.mobile?1.04:1)-door*.75;
      };
      closeup=true;
    }else if(id==='identity'||id==='education'||id==='home'||id==='finale'){
      distance=8.6;fitWidth=3.8;const stage=group(root,0,0,-.45);
      arch(stage,3.75,5.45,-.6,true);arch(stage,3.48,5.14,-1.52,true);platform(stage,1.65,-2.45,.4);
      const orb=torus(stage,1.68,.020,m.brass,0,.18,-.55);orb.rotation.y=.18;
      // A second geometric ring is positioned behind the actual portrait.
      const rim=torus(stage,1.79,.018,m.gold,0,.17,-.44);rim.rotation.z=.2;
      for(const s of [-1,1])for(let i=0;i<3;i++)box(stage,.035,4.4,.05,m.brass,s*(1.83+i*.14),0,-.10+i*.18);
      if(id==='education'){
        // Five dimensional academic columns; the text timeline retains the
        // exact current/expected academic statuses.
        for(let i=0;i<5;i++){const height=.26+i*.14;box(stage,.46,height,.56,i===4?m.brass:m.midnight,-1.35+i*.67,-2.34+height/2,.58);box(stage,.43,.04,.53,i===4?m.edge:m.gold,-1.35+i*.67,-2.32+height,.58);}
      }
      if(id==='finale'){const mark=logo(stage,.49,0,2.3,-.25);mark.rotation.y=.05;}
      update=c=>{stage.rotation.y=c.px*.08;stage.position.z=-.45+c.progress*.30;orb.rotation.y=.16+Math.sin(c.t*.22)*.12;rim.rotation.z=c.t*.045;};
    }else if(id==='skills'){
      distance=8.2;fitWidth=5.7;
      const core=group(root,0,.05,-.35);const nucleus=mesh(core,new T.IcosahedronGeometry(.68,1),m.obsidian);geo.push(nucleus.geometry);
      const inner=torus(core,1.06,.032,m.gold);inner.rotation.y=.45;
      const orbits=[];const orbitNodes=[];
      for(let k=0;k<3;k++){
        const orbital=group(core);orbital.rotation.x=.96+k*.43;orbital.rotation.y=k*.65;
        const ring=torus(orbital,1.45+k*.48,.024,k===1?m.gold:m.brass);orbits.push(orbital);
        const n=k===2?5:6;
        for(let i=0;i<n;i++){const marker=group(orbital);const node=mesh(marker,new T.OctahedronGeometry(.11,0),m.gold);geo.push(node.geometry);orbitNodes.push({marker,node,k,i,n});}
      }
      platform(root,2.35,-2.35);
      update=c=>{
        core.rotation.y=c.t*.15+c.px*.15;core.rotation.z=c.py*.06;nucleus.rotation.y=c.t*.35;nucleus.rotation.x=c.t*.17;
        inner.rotation.x=c.t*.12;
        orbits.forEach((g,k)=>g.rotation.z=c.t*(.10+k*.024)*(k%2?-1:1));
        const active=[...document.querySelectorAll('.tech-node')].findIndex(e=>e.classList.contains('is-active')||e===document.activeElement||e.matches(':hover'));
        orbitNodes.forEach((o,index)=>{const a=o.i/o.n*TAU+c.t*.22*(o.k%2?-1:1);const r=1.45+o.k*.48;o.marker.position.set(Math.cos(a)*r,Math.sin(a)*r,0);o.node.rotation.set(c.t*.3,c.t*.4,0);o.node.scale.setScalar(active===index?2.3:1);});
      };
    }else if(id==='journey'){
      distance=7.2;fitWidth=4.2;
      const clock=group(root,0,0,0);
      cylinder(clock,1.95,.12,m.obsidian).rotation.x=Math.PI/2;
      torus(clock,1.97,.044,m.gold,0,0,.11);torus(clock,1.81,.012,m.brass,0,0,.14);
      for(let i=0;i<60;i++){const a=i/60*TAU,major=i%5===0,r=1.70;const tick=box(clock,major?.055:.022,major?.24:.12,.045,major?m.gold:m.brass,Math.sin(a)*r,Math.cos(a)*r,.17);tick.rotation.z=-a;}
      const gear=group(clock,0,0,.18);for(let i=0;i<24;i++){const a=i/24*TAU;const t=box(gear,.15,.16,.04,m.brass,Math.sin(a)*.95,Math.cos(a)*.95,0);t.rotation.z=-a;}
      torus(gear,.91,.033,m.brass);
      const hand=group(clock,0,0,.23);box(hand,.057,1.23,.052,m.gold,0,.57,0);sphere(hand,.105,m.pale,0,0,.04);
      const second=group(clock,0,0,.255);box(second,.015,1.51,.02,m.edge,0,.69,0);
      update=c=>{const n=[...document.querySelectorAll('.journey-step')].findIndex(e=>e.classList.contains('is-active'));hand.rotation.z=ease(hand.rotation.z,-(Math.max(n,0)/5)*TAU,c.dt);gear.rotation.z=c.t*.10;second.rotation.z=-c.t*.14;clock.rotation.y=c.px*.14;clock.rotation.x=c.py*.10;};
    }else if(id==='gallery'){
      distance=9.6;fitWidth=6.9;
      platform(root,2.75,-2.55,.3);const ring=torus(root,2.95,.026,m.gold,0,1.75,-1.6);ring.rotation.x=Math.PI*.36;
      for(let i=0;i<5;i++){const a=(i-2)*.33,archg=arch(root,1.1,3.0,-1.4-i*.11,true);archg.position.x=Math.sin(a)*5.0;archg.rotation.y=-a;}
      update=c=>{ring.rotation.z=c.t*.035;root.rotation.y=c.px*.05;};
    }else if(id==='museum'){
      distance=7.7;fitWidth=5.8;const deck=group(root,0,0,0),models=[];
      for(let i=0;i<CARDS.length;i++){const model=laptop(deck,textureMaterial(CARDS[i].image),.93);models.push(model);}
      platform(root,2.2,-1.5,.2);
      let selection=0;
      update=c=>{const s=Number(document.querySelector('#worldMuseum')?.dataset.selected||0);selection=ease(selection,s,c.dt,7);
        models.forEach((o,i)=>{const d=i-selection;const dist=Math.abs(d);o.position.x=d*3.8;o.position.z=-Math.min(dist,3)*1.25;o.position.y=-Math.min(dist,3)*.06+Math.sin(c.t*.8+i)*.055;o.rotation.y=-Math.tanh(d)*.32+c.px*.15;o.rotation.x=c.py*.09;o.visible=dist<2.4;o.scale.setScalar(.94-Math.min(dist,2)*.11);});
      };
    }else if(id==='arena'){
      distance=8.6;fitWidth=5.7;
      const awards=group(root);for(let i=0;i<3;i++){
        const x=(i-1)*1.55,h=i===1?1.0:.55;
        cylinder(awards,.65,h,m.obsidian,x,-1.2+h/2,0,24);cylinder(awards,.66,.055,m.gold,x,-1.17+h,0,24);
        const med=torus(awards,.50,.035,m.gold,x,.55+(i===1?.25:0),0);med.rotation.y=(i-1)*-.25;
        const number=screen(awards,.84,.54,labelMaterial(['06','16','10'][i]),x,.55+(i===1?.25:0),.03);number.rotation.y=(i-1)*-.25;
      }
      update=c=>{awards.rotation.y=c.px*.14;awards.position.y=Math.sin(c.t*.7)*.07;};
    }else if(id==='research'){
      distance=7.7;fitWidth=5.7;
      const lab=group(root);const cameraBody=group(lab,-1.85,.0,0);
      box(cameraBody,.96,.83,.77,m.midnight);
      const lens=cylinder(cameraBody,.32,.23,m.gold,0,0,.51,36);lens.rotation.x=Math.PI/2;const optic=cylinder(cameraBody,.24,.04,m.glass,0,0,.66,36);optic.rotation.x=Math.PI/2;
      const core=group(lab,0,0,0);box(core,.88,.88,.88,m.obsidian);frame(core,.88,.88,.04,m.gold,0,0,.46,.026);
      for(let i=0;i<5;i++){box(core,.022,.58,.02,m.brass,-.29+i*.145,0,.47);box(core,.58,.022,.02,m.brass,0,-.29+i*.145,.47);}
      const target=group(lab,1.8,0,0);const targetFrame=frame(target,1.12,1.4,.065,m.gold,0,0,.15,.036);
      sphere(target,.28,m.midnight,0,.23,0);box(target,.42,.55,.22,m.midnight,0,-.31,0);
      const scan=box(target,1.08,.024,.026,m.edge,0,0,.24);
      const links=[[-1.25,0,0],[-.52,0,0],[.52,0,0],[1.18,0,0]];
      line(lab,links[0],links[1],m.brass);line(lab,links[2],links[3],m.brass);
      const pulse=sphere(lab,.055,m.pale,0,0,.15);
      update=c=>{lab.rotation.y=c.px*.13;core.rotation.y=c.t*.16;scan.position.y=Math.sin(c.t*1.7)*.61;pulse.position.x=-1.2+(c.t*.95%2.4);};
    }else if(id==='startup'){
      distance=7.7;fitWidth=5.8;
      const devices=group(root,0,0,.1),material=textureMaterial('public/assets/projects/lb-digital-creations.webp');
      const computer=laptop(devices,material,.94);computer.position.set(-.63,0,-.03);
      const mobile=phone(devices,material,.81);mobile.position.set(1.45,-.02,1.0);mobile.rotation.y=-.30;
      const crest=screen(root,2.1,.63,labelMaterial('LBDC'),0,1.8,-.9);crest.scale.setScalar(.80);
      platform(root,2.4,-1.43,.15);
      update=c=>{devices.rotation.y=c.px*.23+Math.sin(c.t*.32)*.11;devices.rotation.x=c.py*.07;computer.position.y=Math.sin(c.t*.8)*.055;mobile.position.y=Math.sin(c.t*.73+1.6)*.11;crest.rotation.y=Math.sin(c.t*.42)*.12;};
    }else if(id==='network'){
      distance=8.3;fitWidth=5.4;
      const constellation=group(root);const emblem=logo(constellation,.58,0,0,.2);
      const orbit=torus(constellation,1.85,.026,m.brass,0,0,-.2);orbit.rotation.x=.3;
      const names=['GH','IN','LC','TL','AI','LB'];const nodes=[];
      names.forEach((name,i)=>{
        const a=i/6*TAU,g=group(constellation,Math.cos(a)*1.7,Math.sin(a)*1.7,-.4);
        const plate=screen(g,.55,.55,labelMaterial(name),0,0,0);line(constellation,[0,0,-.4],[g.position.x,g.position.y,-.4],m.brass,.009);
        nodes.push({g,plate,a});
      });
      update=c=>{constellation.rotation.y=c.px*.19;emblem.rotation.y=Math.sin(c.t*.55)*.19;orbit.rotation.z=c.t*.06;nodes.forEach((o,i)=>{o.g.position.z=-.36+Math.sin(c.t*.55+i)*.22;const a=document.querySelector('.id-node--'+(i+1));o.g.scale.setScalar(a?.matches(':hover,:focus-visible')?1.4:1);});};
    }
    const set={scene,root,camera,distance,fitWidth,targetX,targetY,closeup,update};cache.set(id,set);return set;
  };
  function renderSet(renderer,id,rect,c){
    const s=make(id);const aspect=rect.width/rect.height;
    s.camera.aspect=aspect;const fov=41;s.camera.fov=fov;s.camera.updateProjectionMatrix();
    const minDistance=s.fitWidth/(2*Math.tan(T.MathUtils.degToRad(fov/2))*Math.max(aspect,.15));
    s.camera.position.set(c.px*.25,c.py*.10,Math.max(s.distance,minDistance));
    s.update(c);s.camera.lookAt(s.targetX,s.targetY,0);renderer.render(s.scene,s.camera);
  }
  function dispose(){dustMat.dispose();corridorFloor.dispose();textures.forEach(t=>t.dispose());screenMaterials.forEach(m=>m.dispose());cache.clear();}
  return {renderBase,renderSet,make,dispose};
}
