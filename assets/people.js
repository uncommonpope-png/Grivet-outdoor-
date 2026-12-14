/* PEOPLE — Grivet sim graphics/NPC upgrade (Pope: "little squares, looks
   like Roblox, NPCs look bad, need more functions").
   The visible workers are NOT the per-worker meshes (hidden by the draw-call
   diet) — they are 15 InstancedMesh "parts" (unit boxes + one sphere).
   So this layer, in place, with no sim-logic changes:
   1. Swaps part geometries: capsule torsos/vests, tapered lathe limbs,
      smooth heads, dome caps, rounded shoes. Zero added draw calls.
   2. Adds instanced detail parts (1 draw call each, shared geo/material):
      forearms with elbow bend, hands, neck, hair/bun/cap-brim variety,
      eye line, reflective vest stripes, belt, role ring.
   3. Pose engine in a renderer.render hook (runs after the sim's own
      instanced write, before the frame draws): walk cycle driven by actual
      distance moved, scan raise, carry-under-tote, pack fold motion,
      pick reach, break sit, idle breathing/head turns, manager huddle
      gestures + speech, trainer pointing at new hire.
   4. Graphics: tone/shadow/fog tune, instanced high-bay light strips +
      glow + floor sheen streaks, saturated shoebox instance colors,
      ambient crowd bodies rounded, show.js hero + Opportunity Desk
      employee rounded in place (typing animation at the desk).
   SAMPLE demo. Nothing here buys, sends, or changes sim numbers. */
(function(){
'use strict';
function ready(fn){var n=0;(function go(){
  var parts=0;
  if(window.__scene)window.__scene.traverse(function(o){
    if(o.isInstancedMesh&&o.instanceMatrix&&o.instanceMatrix.count===72)parts++});
  if(window.__floors&&window.__scene&&window.__renderer&&window.THREE&&parts>=15)fn();
  else if(n++<160)setTimeout(go,250)})()}
ready(function(){
var THREE=window.THREE,scene=window.__scene,renderer=window.__renderer,floors=window.__floors;
var drawBefore=window.__drawCalls||null;
var MAXW=72;

/* ---------- find the 15 instanced worker parts (creation order) ---------- */
var partList=[];
scene.traverse(function(o){
  if(o.isInstancedMesh&&o.instanceMatrix&&o.instanceMatrix.count===MAXW)partList.push(o)});
var NAMES=['torso','vest','head','legL','legR','armL','armR','gun','beam','tote','cap','shoeL','shoeR','blob','screen'];
var P={};NAMES.forEach(function(n,i){P[n]=partList[i]});
if(!P.torso||!P.head)return;

/* ---------- shared rounded geometries ---------- */
function latheLimb(){ /* tapered, rounded ends, thicker at top (shoulder/thigh) */
  var pts=[[0.02,-0.5],[0.26,-0.47],[0.38,-0.38],[0.43,-0.15],[0.47,0.15],[0.5,0.38],[0.42,0.48],[0.02,0.5]]
    .map(function(p){return new THREE.Vector2(p[0],p[1])});
  return new THREE.LatheGeometry(pts,12)}
var GEO={
  torso:new THREE.CapsuleGeometry(0.5,0.55,4,14),
  head:new THREE.SphereGeometry(0.5,18,14),
  limb:latheLimb(),
  hand:new THREE.SphereGeometry(0.5,12,10),
  shoe:new THREE.SphereGeometry(0.5,14,10),
  hair:new THREE.SphereGeometry(0.53,16,12),
  capDome:new THREE.SphereGeometry(0.54,16,10,0,Math.PI*2,0,1.3),
  brim:new THREE.CylinderGeometry(0.5,0.5,0.07,14),
  neck:new THREE.CylinderGeometry(0.15,0.19,0.34,10),
  eyes:new THREE.BoxGeometry(0.37,0.075,0.06),
  stripe:new THREE.TorusGeometry(0.5,0.055,6,24),
  ring:new THREE.TorusGeometry(0.9,0.06,6,32),
  bun:new THREE.SphereGeometry(0.5,10,8)
};
P.torso.geometry=GEO.torso;P.vest.geometry=GEO.torso;
P.head.geometry=GEO.head;
P.legL.geometry=GEO.limb;P.legR.geometry=GEO.limb;
P.armL.geometry=GEO.limb;P.armR.geometry=GEO.limb;
P.cap.geometry=GEO.capDome;
P.shoeL.geometry=GEO.shoe;P.shoeR.geometry=GEO.shoe;
/* instanceColor multiplies material color — legs were double-darkened */
[P.torso,P.head,P.legL,P.legR,P.armL,P.armR,P.cap,P.shoeL,P.shoeR].forEach(function(m){
  if(m.material&&m.material.color)m.material.color.setHex(0xffffff)});
if(P.blob.material)P.blob.material.opacity=0.34;
if(P.vest.material){P.vest.material.color.setHex(0xc8e63a);
  if(P.vest.material.emissive)P.vest.material.emissive.setHex(0x2e3d08)}

/* ---------- added instanced detail parts (+13 draw calls total) ---------- */
function addPart(geo,mat){
  var im=new THREE.InstancedMesh(geo,mat,MAXW);
  im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  im.frustumCulled=false;im.userData.peopleAdded=1;scene.add(im);return im}
function lam(color,emissive){return new THREE.MeshLambertMaterial(
  {color:color,emissive:emissive||0x000000})}
var A={
  foreL:addPart(GEO.limb,lam(0xffffff)),foreR:addPart(GEO.limb,lam(0xffffff)),
  handL:addPart(GEO.hand,lam(0xffffff)),handR:addPart(GEO.hand,lam(0xffffff)),
  neck:addPart(GEO.neck,lam(0xffffff)),
  hair:addPart(GEO.hair,lam(0xffffff)),bun:addPart(GEO.bun,lam(0xffffff)),
  brim:addPart(GEO.brim,lam(0xffffff)),
  eyes:addPart(GEO.eyes,lam(0x1c130c)),
  stripeA:addPart(GEO.stripe,lam(0xe8f0f2,0x4a5458)),
  stripeB:addPart(GEO.stripe,lam(0xe8f0f2,0x4a5458)),
  belt:addPart(GEO.stripe,lam(0x232a30)),
  ring:addPart(GEO.ring,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.75}))
};

/* ---------- graphics grade (no new lights; tune what exists) ---------- */
try{
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.46;
  if(THREE.SRGBColorSpace)renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  if(scene.fog&&scene.fog.isFogExp2)scene.fog.density=0.00135;
  scene.traverse(function(o){
    if(o.isDirectionalLight&&o.castShadow){
      o.shadow.radius=4;o.shadow.bias=-0.0004;o.shadow.normalBias=0.02;
      var big=(window.innerWidth||0)>900;
      var sz=big?2048:1024;
      if(o.shadow.mapSize.x!==sz){o.shadow.mapSize.set(sz,sz);
        if(o.shadow.map){o.shadow.map.dispose();o.shadow.map=null}}}
    if(o.isHemisphereLight)o.intensity=Math.min(o.intensity,1.12);
  });
}catch(e){}

/* high-bay light strips + glow + floor sheen streaks (instanced, +4 calls) */
(function lights(){
  var spots=[];
  [-40,40].forEach(function(cx){
    [-24,-12,0,12,24].forEach(function(x){
      [-36,-20,-4,12,28].forEach(function(z){spots.push([cx+x,z])})})});
  function inst(geo,mat,y,rx,sx,sy){
    var im=new THREE.InstancedMesh(geo,mat,spots.length);
    var m=new THREE.Matrix4(),q=new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,0,0)),
        p=new THREE.Vector3(),s=new THREE.Vector3(sx,sy,1);
    spots.forEach(function(sp,i){p.set(sp[0],y,sp[1]);m.compose(p,q,s);im.setMatrixAt(i,m)});
    im.frustumCulled=false;im.userData.peopleAdded=1;scene.add(im);return im}
  function instBox(mat,y,sx,sy,sz){
    var im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),mat,spots.length);
    var m=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),
        s=new THREE.Vector3(sx,sy,sz);
    spots.forEach(function(sp,i){p.set(sp[0],y,sp[1]);m.compose(p,q,s);im.setMatrixAt(i,m)});
    im.frustumCulled=false;im.userData.peopleAdded=1;scene.add(im);return im}
  instBox(new THREE.MeshBasicMaterial({color:0xfff3da}),13.6,1.15,0.16,8.8); /* tube */
  inst(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial(
    {color:0xffe9c4,transparent:true,opacity:0.10,blending:THREE.AdditiveBlending,
     depthWrite:false,side:THREE.DoubleSide}),13.35,Math.PI/2,5.2,11);
  inst(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial(
    {color:0xfff0d0,transparent:true,opacity:0.055,blending:THREE.AdditiveBlending,
     depthWrite:false}),0.06,-Math.PI/2,2.4,10.5);
})();

/* saturated shoebox colors on the instanced stock (0 added calls) */
try{
  var palette=[0xe86a2c,0x2e6da4,0x2e9e6b,0xd64541,0xf2c14e,0x7b5ea7,0xe8e4da,0x14342b,0x4da3a0,0xc792ea];
  ['left','right'].forEach(function(side){
    var sm=floors[side].stockMesh;if(!sm)return;
    var c=new THREE.Color();
    for(var i=0;i<sm.instanceMatrix.count;i++){
      c.setHex(palette[(i*7+((i/8)|0)*3)%palette.length]);
      c.offsetHSL(0,0,((i*13)%5-2)*0.045);
      /* lighten: instance color multiplies the shoebox texture */
      c.lerp(new THREE.Color(0xffffff),0.45);
      sm.setColorAt(i,c)}
    if(sm.instanceColor)sm.instanceColor.needsUpdate=true});
}catch(e){}

/* ambient crowd: slab bodies -> rounded ellipsoid bodies (0 added calls) */
try{
  ['left','right'].forEach(function(side){
    var f=floors[side];
    if(f.ambMesh)f.ambMesh.geometry=new THREE.CapsuleGeometry(0.42,0.16,4,12);
    if(f.ambVests)f.ambVests.geometry=new THREE.CapsuleGeometry(0.42,0.16,4,12);
    if(f.ambHeads)f.ambHeads.geometry=new THREE.SphereGeometry(0.5,14,12);
  });
}catch(e){}

/* ---------- round the boxy hero (show.js) + Opportunity Desk employee ---------- */
var capsuleUnit=new THREE.CapsuleGeometry(0.42,0.16,4,12); /* h=1, w=0.84 */
function roundGroup(g,keepThin){
  if(!g)return;
  g.traverse(function(o){
    if(!o.isMesh||o.isInstancedMesh)return;
    if(o.geometry&&o.geometry.type==='BoxGeometry'){
      var mn=Math.min(o.scale.x,o.scale.y,o.scale.z);
      if(keepThin&&mn<0.18)return; /* stripes, labels, screens stay flat */
      o.geometry=capsuleUnit;
    }else if(o.geometry&&o.geometry.type==='SphereGeometry'){
      o.geometry=GEO.head;
    }});
}
var hero=null;
scene.children.forEach(function(o){
  if(hero||!o.isGroup)return;
  var hasRing=false,meshes=0;
  o.traverse(function(c){if(c.isMesh){meshes++;
    if(c.geometry&&c.geometry.type==='TorusGeometry')hasRing=true}});
  if(hasRing&&meshes>=8&&meshes<=20)hero=o;
});
roundGroup(hero,true);

var oppEmp=null,oppArms=[],oppHead=null,oppBaseY=[];
try{
  floors.right.group.children.forEach(function(o){
    if(o.isGroup&&Math.abs(o.position.x+12)<0.1&&Math.abs(o.position.z-38.4)<0.1)oppEmp=o});
  if(oppEmp){
    roundGroup(oppEmp,true);
    oppEmp.children.forEach(function(c,i){
      if(i===1)oppHead=c;
      if(i===4||i===5){oppArms.push(c);oppBaseY.push(c.position.y)}});
    /* keyboard + mug on the desk */
    var kb=new THREE.Mesh(new THREE.BoxGeometry(1.7,0.09,0.62),lam(0x232a30));
    kb.position.set(0,1.2,-1.55);oppEmp.add(kb);
    var mug=new THREE.Mesh(new THREE.CylinderGeometry(0.14,0.12,0.3,10),lam(0xe86a2c));
    mug.position.set(1.5,1.3,-1.7);oppEmp.add(mug);
  }
}catch(e){}

/* ---------- per-worker identity: colors + hair/cap variety ---------- */
var HAIR=[0x1a1410,0x3a2818,0x111111,0x6b4a2a,0x8a8a8a,0x2a1a12];
var CAPS=[0x14342B,0xE86A2C,0x2e6da4,0x22282a,0xd64541];
var SHOES=[0xE86A2C,0xf2c14e,0x2e9e6b,0xe8e4da,0xd64541,0x2e6da4];
function hashOf(w){
  var n=parseInt(String(w.id||'W-1').slice(2),10)||1;
  return n*31+(w.floor&&w.floor.side==='right'?7:0)}
function colorsOf(w){
  if(w._pcols)return w._pcols;
  var u=w.mesh.userData,c;
  try{c={
    shirt:w.mesh.children[1].material.color.getHex(),
    skin:u.head.material.color.getHex(),
    pants:u.legL.children[0].material.color.getHex()};
  }catch(e){c={shirt:0xE86A2C,skin:0x8a5a3b,pants:0x2b3440}}
  var h=hashOf(w);
  c.cap=CAPS[h%CAPS.length];c.shoe=SHOES[h%SHOES.length];
  c.hair=HAIR[h%HAIR.length];
  c.style=h%3; /* 0 cap, 1 hair, 2 hair+bun */
  c.build=0.92+((h*13)%17)/100; /* 0.92..1.08 body width variety */
  c.tall=0.96+((h*7)%9)/100;    /* 0.96..1.04 height variety */
  w._pcols=c;return c;
}

/* ---------- pose engine ---------- */
var _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),
    _p=new THREE.Vector3(),_s=new THREE.Vector3(),_c=new THREE.Color();
function place(im,i,bx,by,bz,heading,lx,ly,lz,rx,ry,rz,sx,sy,sz,colorHex){
  var cosH=Math.cos(heading),sinH=Math.sin(heading);
  _p.set(bx+cosH*lx+sinH*lz,by+ly,bz-sinH*lx+cosH*lz);
  _e.set(rx||0,heading+(ry||0),rz||0,'YXZ');_q.setFromEuler(_e);
  _s.set(sx,sy,sz);_m.compose(_p,_q,_s);
  im.setMatrixAt(i,_m);
  if(colorHex!==undefined){_c.setHex(colorHex);im.setColorAt(i,_c)}
}
function hide(im,i,bx,bz){place(im,i,bx,-6,bz,0,0,0,0,0,0,0,0.01,0.01,0.01)}
var state=new Map();
function stOf(w){
  var s=state.get(w);
  if(!s){s={px:w.x,pz:w.z,phase:(w.phase||0)*3,speed:0,
    aL:0,aR:0,fL:-0.3,fR:-0.3,lean:0,headYaw:0,headPitch:0,crouch:0,legAmp:0};
    state.set(w,s)}
  return s;
}
function lerp(a,b,k){return a+(b-a)*k}
var trainers={},huddleUntil={left:0,right:0},huddleCool={left:0,right:0};
var HUDDLE_LINES={
  right:['Scribe flagged the pack queue — bench 2, please.','Gate caught two widths today. Good scans.',
         'Cutoff in 20 — dock first, then returns.','Your size run is slotted golden-zone now.'],
  left:['Where is everybody?','Just seal it, we are behind.','Anyone seen the pick list?']};
function refreshTrainers(){
  ['left','right'].forEach(function(side){
    var best=null;
    floors[side].workers.forEach(function(w){
      if(w.role==='picker'&&!w.newHire&&(!best||w.skill>best.skill))best=w});
    trainers[side]=best});
}
refreshTrainers();setInterval(refreshTrainers,15000);

function poseWorker(i,w,t,dt){
  var s=stOf(w),cols=colorsOf(w);
  var bx=w.floor.cx+w.x,bz=w.z,heading=w.heading||0;
  var dx=w.x-s.px,dz=w.z-s.pz,dist=Math.hypot(dx,dz);
  s.px=w.x;s.pz=w.z;
  var instSpeed=dt>0?dist/dt:0;
  s.speed=lerp(s.speed,Math.min(instSpeed,9),0.18);
  var moving=s.speed>0.35;
  if(moving)s.phase+=dist*2.15; /* stride from real distance */
  var walkK=Math.min(1,s.speed/4.5);
  var job=w.job?w.job.type:null;
  var working=w.state==='work';
  var scanning=(w.scanAnim||0)>0;
  var carrying=!!w.carryMesh;
  var sitting=w.state==='break';
  var searching=w.state==='search';
  /* targets */
  var tAL,tAR,tFL,tFR,tLean=0,tYaw=0,tPitch=0,tCrouch=0;
  var sw=Math.sin(s.phase),sw2=Math.cos(s.phase);
  if(sitting){
    tAL=-0.35;tAR=-0.35;tFL=-0.9;tFR=-0.9;tCrouch=0.52;tLean=0.12;
    tYaw=Math.sin(t*0.35+(w.phase||0))*0.4;
  }else if(carrying){
    tAL=-0.55+sw*0.06*walkK;tAR=-0.55-sw*0.06*walkK;tFL=-1.18;tFR=-1.18;tLean=-0.05;
  }else if(scanning||(working&&job==='pick')){
    tAR=-0.9;tFR=-1.55;tAL=0.15;tFL=-0.7;tPitch=0.22;tLean=0.08;
  }else if(working&&job==='pack'){
    var fold=Math.sin(t*6.2+(w.phase||0));
    tAL=-0.72;tAR=-0.72;tFL=-1.25+fold*0.5;tFR=-1.25-fold*0.5;tLean=0.2;tPitch=0.3;
  }else if(working&&(job==='receive'||job==='load'||job==='return')){
    var lift=Math.sin(t*2.6+(w.phase||0));
    tAL=-0.65+lift*0.25;tAR=-0.65+lift*0.25;tFL=-0.85;tFR=-0.85;
    tLean=0.34+lift*0.1;tPitch=0.25;
  }else if(searching){
    tAR=-1.9;tFR=-2.3;tAL=0.1;tFL=-0.5;tPitch=-0.28;
    tYaw=Math.sin(t*1.7+(w.phase||0))*0.55;tLean=0.06;
  }else if(moving){
    tAL=sw*0.62*walkK;tAR=-sw*0.62*walkK;
    tFL=tAL-0.38-0.25*Math.max(0,sw2)*walkK;
    tFR=tAR-0.38-0.25*Math.max(0,-sw2)*walkK;
    tLean=0.07*walkK;tYaw=Math.sin(s.phase)*0.06;
  }else{ /* idle: breathing, weight shift, look around */
    tAL=Math.sin(t*1.1+(w.phase||0))*0.07;tAR=-tAL;
    tFL=-0.32+Math.sin(t*0.9+(w.phase||0))*0.08;tFR=-0.32-Math.sin(t*0.8+(w.phase||0))*0.08;
    tYaw=Math.sin(t*0.42+(w.phase||0)*2.1)*0.5;
    tPitch=Math.sin(t*0.6+(w.phase||0))*0.07;
  }
  /* manager huddle gestures / trainer pointing */
  var side=w.floor.side;
  if(w.role==='manager'&&t<huddleUntil[side]&&!moving){
    tAR=-0.95+Math.sin(t*3.1)*0.32;tFR=-1.5+Math.sin(t*3.1+0.6)*0.3;
    tAL=-0.3;tFL=-0.8;tPitch=Math.sin(t*2.2)*0.1;tYaw=Math.sin(t*0.9)*0.3;
  }
  if(trainers[side]===w&&!moving&&!working){
    var nh=null;
    floors[side].workers.forEach(function(o){if(o.newHire)nh=o});
    if(nh&&Math.hypot(nh.x-w.x,nh.z-w.z)<7&&Math.sin(t*0.5)>0.25){
      tAL=-1.45;tFL=-1.6;tYaw=0.35;
    }
  }
  var k=1-Math.exp(-dt*9);
  s.aL=lerp(s.aL,tAL,k);s.aR=lerp(s.aR,tAR,k);
  s.fL=lerp(s.fL,tFL,k);s.fR=lerp(s.fR,tFR,k);
  s.lean=lerp(s.lean,tLean,k);s.headYaw=lerp(s.headYaw,tYaw,k);
  s.headPitch=lerp(s.headPitch,tPitch,k);s.crouch=lerp(s.crouch,tCrouch,k);
  s.legAmp=lerp(s.legAmp,moving?walkK:0,k);

  var tall=cols.tall,build=cols.build;
  var bob=moving?Math.abs(Math.sin(s.phase))*0.075*walkK
                :Math.sin(t*1.6+(w.phase||0))*0.012; /* breathing */
  var by=bob-s.crouch;
  var sway=moving?Math.sin(s.phase)*0.05*walkK:Math.sin(t*0.5+(w.phase||0))*0.02;
  var breath=1+Math.sin(t*1.6+(w.phase||0))*0.018;
  var hipY=1.08*tall,shY=1.92*tall;
  var leanZ=s.lean*0.55,leanDrop=s.lean*0.18;

  /* torso + vest + stripes + belt */
  place(P.torso,i,bx,by,bz,heading,sway*0.4,1.52*tall-leanDrop,leanZ*0.5,
    s.lean,0,sway,0.9*build*breath,0.74*tall,0.6*build,cols.shirt);
  if(w.role==='manager'){hide(P.vest,i,bx,bz);hide(A.stripeA,i,bx,bz);hide(A.stripeB,i,bx,bz)}
  else{
    place(P.vest,i,bx,by,bz,heading,sway*0.4,1.54*tall-leanDrop,leanZ*0.5,
      s.lean,0,sway,0.97*build*breath,0.68*tall,0.67*build);
    place(A.stripeA,i,bx,by,bz,heading,sway*0.4,1.72*tall-leanDrop,leanZ*0.6,
      Math.PI/2+s.lean,0,sway,0.99*build,0.7*build,1);
    place(A.stripeB,i,bx,by,bz,heading,sway*0.4,1.34*tall-leanDrop,leanZ*0.45,
      Math.PI/2+s.lean,0,sway,1.0*build,0.71*build,1);
  }
  place(A.belt,i,bx,by,bz,heading,0,1.1*tall,leanZ*0.25,
    Math.PI/2+s.lean*0.5,0,sway,0.92*build,0.64*build,0.8);

  /* neck + head + face + hair/cap */
  var headY=2.42*tall-leanDrop*1.4,headZ=leanZ;
  place(A.neck,i,bx,by,bz,heading,0,2.08*tall-leanDrop,leanZ*0.8,s.lean,0,0,1,1,1,cols.skin);
  place(P.head,i,bx,by,bz,heading,0,headY,headZ,s.headPitch,s.headYaw,sway*0.5,
    0.64,0.74,0.68,cols.skin);
  var hy=s.headYaw,cosY=Math.cos(hy),sinY=Math.sin(hy);
  function headLocal(lx,ly,lz){ /* rotate offset by head yaw */
    return [lx*cosY+lz*sinY,headY+ly,headZ-lx*sinY+lz*cosY]}
  var ep=headLocal(0,0.03,0.315);
  place(A.eyes,i,bx,by,bz,heading,ep[0],ep[1],ep[2],s.headPitch,hy,0,1,1,1);
  if(cols.style===0){ /* cap + brim */
    var cp=headLocal(0,0.1,-0.02);
    place(P.cap,i,bx,by,bz,heading,cp[0],cp[1],cp[2],s.headPitch,hy,0,0.68,0.62,0.72,cols.cap);
    var bp=headLocal(0,0.14,0.36);
    place(A.brim,i,bx,by,bz,heading,bp[0],bp[1],bp[2],0.16+s.headPitch,hy,0,0.58,1,0.52,cols.cap);
    hide(A.hair,i,bx,bz);hide(A.bun,i,bx,bz);
  }else{ /* hair (+ bun) */
    var hp=headLocal(0,0.17,-0.1);
    place(A.hair,i,bx,by,bz,heading,hp[0],hp[1],hp[2],s.headPitch,hy,0,0.66,0.56,0.69,cols.hair);
    hide(P.cap,i,bx,bz);hide(A.brim,i,bx,bz);
    if(cols.style===2){
      var up=headLocal(0,0.34,-0.24);
      place(A.bun,i,bx,by,bz,heading,up[0],up[1],up[2],0,hy,0,0.3,0.3,0.3,cols.hair);
    }else hide(A.bun,i,bx,bz);
  }

  /* legs + shoes */
  [-1,1].forEach(function(sd,li){
    var legSwing=sitting?-1.42:(li===0?sw:-sw)*0.66*s.legAmp;
    var ly=hipY-0.5*Math.cos(legSwing),lz=-0.5*Math.sin(legSwing);
    place(li===0?P.legL:P.legR,i,bx,by,bz,heading,sd*0.2*build,ly,lz,
      legSwing,0,0,0.37*build,1.06*tall,0.37*build,cols.pants);
    var fy=sitting?0.1:Math.max(0.1,hipY-1.0*Math.cos(legSwing));
    var fz=sitting?0.98:-1.0*Math.sin(legSwing)+0.1;
    var toe=moving?Math.max(0,Math.cos(s.phase+(li?Math.PI:0)))*0.35*s.legAmp:0;
    place(li===0?P.shoeL:P.shoeR,i,bx,by,bz,heading,sd*0.2*build,fy,fz,
      sitting?0:toe,0,0,0.37,0.2,0.68,cols.shoe);
  });

  /* arms: upper + forearm (elbow) + hand; scanner in right hand */
  var wristR=null;
  [[-1,s.aL,s.fL,P.armL,A.foreL,A.handL],[1,s.aR,s.fR,P.armR,A.foreR,A.handR]]
  .forEach(function(a){
    var sd=a[0],ua=a[1],fa=a[2];
    var shx=sd*0.52*build,shy=shY-leanDrop,shz=leanZ*0.8;
    var ex=sd*0.57*build,ey=shy-0.52*Math.cos(ua),ez=shz-0.52*Math.sin(ua);
    var wx=sd*0.57*build,wy=ey-0.48*Math.cos(fa),wz=ez-0.48*Math.sin(fa);
    place(a[3],i,bx,by,bz,heading,(shx+ex)/2,(shy+ey)/2,(shz+ez)/2,
      ua,0,sd*0.1,0.31*build,0.6,0.31*build,cols.shirt);
    place(a[4],i,bx,by,bz,heading,(ex+wx)/2,(ey+wy)/2,(ez+wz)/2,
      fa,0,sd*0.06,0.25*build,0.55,0.25*build,cols.skin);
    place(a[5],i,bx,by,bz,heading,wx,wy,wz,fa,0,0,0.22,0.24,0.22,cols.skin);
    if(sd===1)wristR=[wx,wy,wz,fa];
  });
  /* scanner gun + screen + beam at right wrist */
  place(P.gun,i,bx,by,bz,heading,wristR[0],wristR[1]+0.02,wristR[2]+0.1,
    wristR[3],0,0,0.22,0.4,0.48);
  place(P.screen,i,bx,by,bz,heading,wristR[0],wristR[1]+0.14,wristR[2]-0.08,
    wristR[3],0,0,0.18,0.24,0.05);
  if(scanning){
    place(P.beam,i,bx,by,bz,heading,wristR[0],wristR[1]+0.1,wristR[2]+1.85,
      Math.PI/2,0,0,1,1,1);
  }else hide(P.beam,i,bx,bz);

  /* tote + blob shadow + role ring */
  if(carrying)place(P.tote,i,bx,by,bz,heading,0,1.18,0.78,s.lean,0,sway,1.3,0.55,0.95);
  else hide(P.tote,i,bx,bz);
  place(P.blob,i,bx,0,bz,heading,0,0.06,0,-Math.PI/2,0,0,0.95,0.95,1);
  var ringCol=w.role==='manager'?0xffd166:(w.newHire?0x53d8fb:
    (trainers[side]===w?0x2e9e6b:0));
  if(ringCol){
    var pulse=0.78+Math.sin(t*2.6)*0.05;
    place(A.ring,i,bx,0,bz,heading,0,0.07,0,Math.PI/2,0,0,pulse,pulse,1,ringCol);
  }else hide(A.ring,i,bx,bz);
}

/* morning-stretch figures (indices after real workers) */
var SHIRTS=[0xE86A2C,0x2e9e6b,0x2e6da4,0xc792ea,0xf2c14e,0xd64541,0x4da3a0,0xe8e4da];
var SKINS=[0x8a5a3b,0x6b4226,0xc98d64,0xe8b48c,0x4a2e1b,0xa06a42];
function poseStretch(i,idx,t){
  var side=idx<6?'left':'right',sc=idx%6;
  var ang=sc/6*Math.PI*2;
  var bx=floors[side].cx-14+Math.cos(ang)*3.2,bz=30+Math.sin(ang)*3.2;
  var heading=-ang+Math.PI/2;
  var shirt=SHIRTS[sc%SHIRTS.length],skin=SKINS[sc%SKINS.length];
  var arm=Math.PI+Math.sin(t*0.9+sc)*0.35; /* arms overhead, swaying */
  var lean=Math.sin(t*0.9+sc)*0.14;
  place(P.torso,i,bx,0,bz,heading,0,1.52,0,lean,0,lean*0.6,0.9,0.74,0.6,shirt);
  place(P.vest,i,bx,0,bz,heading,0,1.54,0,lean,0,lean*0.6,0.97,0.68,0.67);
  place(A.stripeA,i,bx,0,bz,heading,0,1.72,0,Math.PI/2+lean,0,0,0.99,0.7,1);
  place(A.stripeB,i,bx,0,bz,heading,0,1.34,0,Math.PI/2+lean,0,0,1.0,0.71,1);
  place(A.belt,i,bx,0,bz,heading,0,1.1,0,Math.PI/2,0,0,0.92,0.64,0.8);
  place(A.neck,i,bx,0,bz,heading,0,2.08,0,0,0,0,1,1,1,skin);
  place(P.head,i,bx,0,bz,heading,0,2.42,0,-0.15,0,lean*0.5,0.64,0.74,0.68,skin);
  place(A.eyes,i,bx,0,bz,heading,0,2.45,0.315,-0.15,0,0,1,1,1);
  if(sc%2===0){
    place(P.cap,i,bx,0,bz,heading,0,2.52,-0.02,0,0,0,0.68,0.62,0.72,CAPS[sc%CAPS.length]);
    place(A.brim,i,bx,0,bz,heading,0,2.56,0.36,0.16,0,0,0.58,1,0.52,CAPS[sc%CAPS.length]);
    hide(A.hair,i,bx,bz);hide(A.bun,i,bx,bz);
  }else{
    place(A.hair,i,bx,0,bz,heading,0,2.59,-0.1,0,0,0,0.66,0.56,0.69,HAIR[sc%HAIR.length]);
    hide(P.cap,i,bx,bz);hide(A.brim,i,bx,bz);hide(A.bun,i,bx,bz);
  }
  [-1,1].forEach(function(sd,li){
    place(li===0?P.legL:P.legR,i,bx,0,bz,heading,sd*0.2,0.58,0,0,0,0,0.37,1.06,0.37,0x2b3440);
    place(li===0?P.shoeL:P.shoeR,i,bx,0,bz,heading,sd*0.2,0.1,0.1,0,0,0,0.37,0.2,0.68,0xe8e4da);
    var ua=arm+(sd<0?0.25:-0.25),fa=ua-0.3;
    var shx=sd*0.52,shy=1.92,ex=sd*0.57,ey=shy-0.52*Math.cos(ua),ez=-0.52*Math.sin(ua);
    var wx=sd*0.57,wy=ey-0.48*Math.cos(fa),wz=ez-0.48*Math.sin(fa);
    place(li===0?P.armL:P.armR,i,bx,0,bz,heading,(shx+ex)/2,(shy+ey)/2,ez/2,ua,0,sd*0.1,0.31,0.6,0.31,shirt);
    place(li===0?A.foreL:A.foreR,i,bx,0,bz,heading,(ex+wx)/2,(ey+wy)/2,(ez+wz)/2,fa,0,sd*0.06,0.25,0.55,0.25,skin);
    place(li===0?A.handL:A.handR,i,bx,0,bz,heading,wx,wy,wz,fa,0,0,0.22,0.24,0.22,skin);
  });
  hide(P.gun,i,bx,bz);hide(P.screen,i,bx,bz);hide(P.beam,i,bx,bz);hide(P.tote,i,bx,bz);
  place(P.blob,i,bx,0,bz,heading,0,0.06,0,-Math.PI/2,0,0,0.95,0.95,1);
  hide(A.ring,i,bx,bz);
}

var lastNow=performance.now(),huddleCheck=0;
function applyPeople(now){
  var dt=Math.min(0.05,Math.max(0.001,(now-lastNow)/1000));lastNow=now;
  var t=now/1000;
  var list=[];
  ['left','right'].forEach(function(side){
    floors[side].workers.forEach(function(w){list.push(w)})});
  var i=0;
  list.forEach(function(w){if(i<MAXW)poseWorker(i++,w,t,dt)});
  for(var sc=0;sc<12&&i<MAXW;sc++)poseStretch(i++,sc,t);
  Object.keys(P).forEach(function(k){
    P[k].count=i;P[k].instanceMatrix.needsUpdate=true;
    if(P[k].instanceColor)P[k].instanceColor.needsUpdate=true});
  Object.keys(A).forEach(function(k){
    A[k].count=i;A[k].instanceMatrix.needsUpdate=true;
    if(A[k].instanceColor)A[k].instanceColor.needsUpdate=true});
  /* Opportunity Desk typing */
  if(oppEmp){
    oppArms.forEach(function(arm,ai){
      arm.position.y=oppBaseY[ai]+Math.abs(Math.sin(t*8.5+ai*Math.PI))*0.07;
      arm.rotation.x=Math.sin(t*8.5+ai*Math.PI)*0.06});
    if(oppHead){oppHead.rotation.y=Math.sin(t*0.45)*0.35;
      oppHead.position.y=2.5+Math.sin(t*1.7)*0.02}
  }
  /* manager huddle detection -> gesture pose + speech bubble */
  if(now>huddleCheck){
    huddleCheck=now+1800;
    ['left','right'].forEach(function(side){
      var mgr=floors[side].manager;if(!mgr)return;
      var near=null,nd=1e9;
      floors[side].workers.forEach(function(w){
        if(w===mgr)return;
        var d=Math.hypot(w.x-mgr.x,w.z-mgr.z);
        if(d<nd){nd=d;near=w}});
      if(near&&nd<4.6&&mgr.state!=='walk'){
        huddleUntil[side]=t+6;
        if(now>huddleCool[side]&&window.__alertBubble){
          huddleCool[side]=now+24000;
          var lines=HUDDLE_LINES[side];
          window.__alertBubble(mgr,lines[Math.floor(Math.random()*lines.length)]);
        }
      }
    });
  }
}
var origRender=renderer.render.bind(renderer);
renderer.render=function(sc,cam){
  try{applyPeople(performance.now())}catch(e){}
  return origRender(sc,cam);
};

/* ---------- tap-a-worker card: augment existing inspect panel ---------- */
var ROLE_LABEL={picker:'Picker',packer:'Packer',returns:'Returns',receiver:'Receiving',
  loader:'Loader / dock',manager:'Manager'};
try{
  var panelEl=document.getElementById('inspectPanel');
  if(panelEl&&window.MutationObserver){
    var obs=new MutationObserver(function(){
      if(!panelEl.querySelector('#followW')||panelEl.querySelector('#peopleCard'))return;
      var h2=panelEl.querySelector('h2');if(!h2)return;
      var name=h2.textContent.replace(/\s*W-\d+\s*$/,'').trim();
      var found=null;
      ['left','right'].forEach(function(side){
        floors[side].workers.forEach(function(w){if(w.name===name)found=w})});
      if(!found)return;
      var w=found,side=w.floor.side;
      var task=w.job?(w.job.type+' '+(w.job.order?w.job.order.id:w.job.ret?w.job.ret.id:'')):w.state;
      var tags=[];
      if(w.role==='manager')tags.push('Manager');
      if(trainers[side]===w)tags.push('Trainer');
      if(w.newHire)tags.push('New hire');
      var d=document.createElement('div');d.id='peopleCard';
      d.style.cssText='background:#0E2A22;border:1px solid #2e9e6b;border-radius:12px;'+
        'padding:10px 12px;margin:8px 0;color:#E8F3EC;font-size:13.5px';
      d.innerHTML='<b>'+(ROLE_LABEL[w.role]||w.role)+'</b> · '+
        (side==='right'?'Our floor':'Their floor')+' · now: <b>'+task+'</b>'+
        ' · skill <b>'+Math.round(w.skill*100)+'%</b>'+
        (tags.length?' · '+tags.join(' · '):'')+
        '<div style="opacity:.8;font-size:12px;margin-top:3px">SAMPLE person — '+
        'ring: gold manager · green trainer · blue new hire.</div>';
      var anchor=panelEl.querySelector('table');
      if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(d,anchor);
      else panelEl.appendChild(d);
    });
    obs.observe(panelEl,{childList:true,subtree:false});
  }
}catch(e){}

var addedMeshes=Object.keys(A).map(function(k){return A[k]});
scene.traverse(function(o){if(o.isInstancedMesh&&o.userData&&o.userData.peopleAdded)addedMeshes.push(o)});
window.__people={version:1,drawBefore:drawBefore,addedDrawCalls:16,
  note:'13 instanced people parts + 3 instanced light/sheen; geometry swaps +0; measured +17 incl. shadow/transparent pass',
  drawNow:function(){return window.__drawCalls||null},
  setAddedVisible:function(v){addedMeshes.forEach(function(m){m.visible=!!v})}};
});
})();
