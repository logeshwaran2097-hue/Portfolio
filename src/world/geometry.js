// Original, procedurally modelled cinematic set pieces. Geometry is shared;
// authenticated portfolio content remains in the accessible HTML.
import * as T from '../../public/vendor/three/three.module.min.js';

export function makeGeometryLibrary(environment) {
  const mat=(color,metalness=.3,roughness=.5,extra={})=>new T.MeshStandardMaterial({color,metalness:environment?metalness:Math.min(metalness,.48),roughness,envMap:environment,envMapIntensity:.8,...extra});
  const m={
    obsidian:mat(0x0c0d0e,.48,.31),
    midnight:mat(0x181716,.55,.38),
    gold:mat(0xd4af77,.86,.24),
    brass:mat(0x665036,.74,.36),
    edge:mat(0x9e855e,.54,.4,{emissive:0xa17c43,emissiveIntensity:.18}),
    pale:mat(0xf5ead6,.58,.28),
    glass:new T.MeshPhysicalMaterial({color:0x514b40,metalness:.1,roughness:.17,transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide,envMap:environment,envMapIntensity:.9}),
    stone:mat(0x070808,.15,.73),
  };
  const unitBox=new T.BoxGeometry(1,1,1), unitSphere=new T.SphereGeometry(1,16,12);
  const geo=[];
  const mesh=(parent,g,material,x=0,y=0,z=0)=>{const o=new T.Mesh(g,material);o.position.set(x,y,z);parent.add(o);return o;};
  const box=(p,w,h,d,material,x=0,y=0,z=0)=>{const o=mesh(p,unitBox,material,x,y,z);o.scale.set(w,h,d);return o;};
  const sphere=(p,r,material,x=0,y=0,z=0)=>{const o=mesh(p,unitSphere,material,x,y,z);o.scale.setScalar(r);return o;};
  const cylinder=(p,r,h,material,x=0,y=0,z=0,segments=48)=>{const g=new T.CylinderGeometry(r,r,h,segments);geo.push(g);return mesh(p,g,material,x,y,z);};
  const torus=(p,r,th,material,x=0,y=0,z=0,arc=Math.PI*2,segments=72)=>{const g=new T.TorusGeometry(r,th,8,segments,arc);geo.push(g);return mesh(p,g,material,x,y,z);};
  const group=(parent,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;};
  function frame(p,w,h,depth,material,x=0,y=0,z=0,th=.045){
    const g=group(p,x,y,z);box(g,w,th,depth,material,0,h/2);box(g,w,th,depth,material,0,-h/2);
    box(g,th,h,depth,material,-w/2,0);box(g,th,h,depth,material,w/2,0);return g;
  }
  function line(p,a,b,material,r=.014){
    const pa=new T.Vector3(...a),pb=new T.Vector3(...b),delta=pb.clone().sub(pa),len=delta.length(),g=new T.CylinderGeometry(r,r,len,6);geo.push(g);
    const o=mesh(p,g,material);o.position.copy(pa.add(pb).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return o;
  }
  function logo(p,scale=1,x=0,y=0,z=0){
    const g=group(p,x,y,z);g.scale.setScalar(scale);
    // Extruded metallic letter L and an open circular G with crossbar.
    box(g,.19,1.46,.22,m.gold,-.82,0,0);box(g,.86,.19,.22,m.gold,-.48,-.64,0);
    const glyph=torus(g,.55,.09,m.gold,.62,0,0,Math.PI*1.67,64);glyph.rotation.z=.23;
    box(g,.57,.16,.22,m.gold,.86,-.08,0);box(g,.15,.51,.22,m.gold,1.07,-.26,0);
    return g;
  }
  function platform(p,r=1.8,y=-1.95,z=0){
    const g=group(p,0,y,z);cylinder(g,r,.14,m.obsidian,0,0,0);cylinder(g,r*.985,.035,m.brass,0,.087,0);
    const ring=torus(g,r*.94,.018,m.gold,0,.115,0);ring.rotation.x=Math.PI/2;
    const band=torus(g,r*.70,.012,m.brass,0,.12,0);band.rotation.x=Math.PI/2;return g;
  }
  function arch(p,w=4.5,h=5.3,z=-.6,open=true){
    const g=group(p,0,0,z);
    box(g,.28,h,.50,m.midnight,-w/2,0);box(g,.28,h,.50,m.midnight,w/2,0);
    box(g,w+.28,.28,.50,m.midnight,0,h/2);
    frame(g,w-.04,h-.05,.06,m.brass,0,0,.27,.035);
    for(const side of [-1,1]){
      box(g,.045,h-.32,.07,m.gold,side*(w/2-.09),0,.29);
      box(g,.04,h-.5,.07,m.edge,side*(w/2+.12),0,.32);
    }
    if(!open)box(g,w,h,.12,m.obsidian,0,0,-.25);
    return g;
  }
  function screen(p,w,h,material,x=0,y=0,z=0){
    const g=group(p,x,y,z);box(g,w+.13,h+.13,.11,m.midnight);frame(g,w+.065,h+.065,.045,m.gold,0,0,.07,.027);
    const plane=new T.PlaneGeometry(w,h);geo.push(plane);mesh(g,plane,material,0,0,.071);return g;
  }
  function laptop(p,screenMat,scale=1){
    const g=group(p);g.scale.setScalar(scale);
    box(g,3.5,.12,2.1,m.midnight,0,-.94,.78);box(g,3.24,.022,1.68,m.obsidian,0,-.865,.87);
    // Keyboard relief and touchpad are true geometry.
    for(let row=0;row<4;row++)for(let col=0;col<9;col++)box(g,.25,.018,.18,m.brass,-1.28+col*.32,-.84,.33+row*.23);
    box(g,1.02,.018,.39,m.midnight,0,-.838,1.46);
    const panel=screen(g,3.32,1.91,screenMat,0,.05,-.23);panel.rotation.x=-.10;
    box(g,3.5,.055,.08,m.gold,0,-.96,1.83);return g;
  }
  function phone(p,screenMat,scale=1){
    const g=group(p);g.scale.setScalar(scale);
    box(g,1.28,2.55,.15,m.midnight);frame(g,1.27,2.54,.10,m.gold,0,0,.03,.025);
    const plane=new T.PlaneGeometry(1.17,2.33);geo.push(plane);mesh(g,plane,screenMat,0,.02,.086);
    box(g,.40,.035,.025,m.obsidian,0,1.17,.097);return g;
  }
  function dispose(){unitBox.dispose();unitSphere.dispose();geo.forEach(g=>g.dispose());Object.values(m).forEach(x=>x.dispose());}
  return {m,box,sphere,cylinder,torus,group,frame,line,logo,platform,arch,screen,laptop,phone,mesh,geo,dispose};
}
