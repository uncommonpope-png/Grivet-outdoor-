/* GRAPHICS LEAP — Dec 13 2026 (Pope: "none of the graphics are better,
   same exact graphics"). Honest diagnosis of sim-before/after: closer
   camera, but giant rainbow stock blocks filled the frame, worker was a
   tiny top-down capsule, floor flat, walls/windows/lights out of frame,
   UI occluded the scene. Incremental dressing, not a leap.
   This layer, in place, nothing removed, no sim-logic changes:
   daylight interior (window bands, skylights, high-bays), polished
   concrete, stock blocks become muted labeled shoebox stacks, dense
   instanced shoeboxes on every rack level, orange rack beams, pallet
   wrap sheen, warm/cool grade, vignette, smaller camera buttons.
   Camera framing lives in show.js (closer, lower angle). */
(function(){
'use strict';
function ready(fn){var n=0;(function go(){
  if(window.__scene&&window.__floors&&window.__renderer&&window.THREE)fn();
  else if(n++<160)setTimeout(go,250)})()}
ready(function(){
var THREE=window.THREE,scene=window.__scene,renderer=window.__renderer,floors=window.__floors;

/* ---------- grade + daylight ---------- */
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.18;
scene.background=new THREE.Color(0xcfe0d8);
scene.fog=new THREE.Fog(0xd8e4da,130,420);
scene.traverse(function(o){
  if(o.isDirectionalLight&&o.castShadow){o.intensity=2.3;o.color.set(0xffe7c4);
    o.shadow.mapSize.set(2048,2048);
    if(o.shadow.map){o.shadow.map.dispose();o.shadow.map=null}}
  else if(o.isDirectionalLight){o.intensity=0.55;o.color.set(0xbcd9ff)}
  if(o.isHemisphereLight){o.color.set(0xeaf4ff);o.groundColor.set(0x8a7a5f);o.intensity=1.3}
});

/* ---------- canvas textures ---------- */
function ctex(w,h,fn,rx,ry){var c=document.createElement('canvas');c.width=w;c.height=h;
  fn(c.getContext('2d'),w,h);var t=new THREE.CanvasTexture(c);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||1,ry||1);
  if(THREE.SRGBColorSpace)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
function noise(g,w,h,n,a){for(var i=0;i<n;i++){
  g.fillStyle='rgba('+(Math.random()<0.5?'40,45,40':'255,255,255')+','+(Math.random()*a)+')';
  g.fillRect(Math.random()*w,Math.random()*h,2,2)}}
var concrete=ctex(512,512,function(g,w,h){
  var grad=g.createLinearGradient(0,0,w,h);
  grad.addColorStop(0,'#c9cdc4');grad.addColorStop(0.5,'#b7bcb0');grad.addColorStop(1,'#c4c9bc');
  g.fillStyle=grad;g.fillRect(0,0,w,h);noise(g,w,h,14000,0.07);
  for(var i=0;i<22;i++){g.fillStyle='rgba(90,95,85,'+(0.04+Math.random()*0.08)+')';
    g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,30+Math.random()*90,10+Math.random()*30,Math.random(),0,7);g.fill()}
  g.strokeStyle='rgba(70,76,68,.8)';g.lineWidth=4;
  g.strokeRect(0,0,w,h);
  g.strokeStyle='rgba(70,76,68,.35)';g.lineWidth=2;
  g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2,h);g.moveTo(0,h/2);g.lineTo(w,h/2);g.stroke();
  /* polished sheen streak */
  var sg=g.createLinearGradient(0,0,w,0);
  sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(0.45,'rgba(255,255,255,.20)');
  sg.addColorStop(0.6,'rgba(255,255,255,0)');g.fillStyle=sg;g.fillRect(0,0,w,h);
},6,9);
var shoeStack=ctex(256,256,function(g,w,h){
  var cols=['#e8e2d4','#31465e','#1d4a38','#c95f26','#8a8f8c','#5e2f2a','#d8c9a3','#243028'];
  for(var r=0;r<5;r++)for(var c=0;c<2;c++){
    g.fillStyle=cols[(r*2+c*3)%8];g.fillRect(c*128+2,r*51+2,124,47);
    g.fillStyle='rgba(0,0,0,.28)';g.fillRect(c*128+2,r*51+42,124,7);
    g.fillStyle='rgba(255,255,255,.94)';g.fillRect(c*128+10,r*51+9,58,28);
    g.fillStyle='#1c2226';g.font='800 15px ui-monospace,monospace';
    g.fillText('US '+(7+r)+'.5',c*128+15,r*51+29);
    g.fillStyle='rgba(255,255,255,.85)';g.font='900 14px system-ui';
    g.fillText('GRIVET',c*128+76,r*51+28);
    g.fillRect(c*128+76,r*51+33,38,4);}
  noise(g,w,h,900,0.05)});
var shoeFace=ctex(128,80,function(g,w,h){
  g.fillStyle='#f2eee4';g.fillRect(0,0,w,h);
  g.fillStyle='#14342B';g.fillRect(0,0,w,18);
  g.fillStyle='#fff';g.font='900 13px system-ui';g.fillText('GRIVET RUN',8,14);
  g.fillStyle='#fff';g.fillRect(8,26,62,42);g.strokeStyle='#999';g.strokeRect(8,26,62,42);
  g.fillStyle='#1c2226';g.font='800 17px ui-monospace,monospace';g.fillText('US 10.5',13,48);
  g.font='700 11px system-ui';g.fillText('M · WIDE',13,63);
  for(var i=0;i<14;i++){g.fillStyle='#111';if(i%3)g.fillRect(80+i*3,28,(i%2)+1,34)}
  g.fillStyle='#E86A2C';g.fillRect(0,h-8,w,8)});
var windowBand=ctex(512,128,function(g,w,h){
  var sky=g.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,'#bfe0f2');sky.addColorStop(0.6,'#e8f2e4');sky.addColorStop(1,'#f7ead0');
  g.fillStyle=sky;g.fillRect(0,0,w,h);
  g.fillStyle='rgba(255,255,255,.55)';
  for(var i=0;i<8;i++){g.beginPath();
    g.ellipse(40+i*64,30+(i%3)*16,34,10,0,0,7);g.fill()}
  g.fillStyle='#2c3a34';
  for(var x=0;x<=w;x+=64)g.fillRect(x-3,0,6,h);
  g.fillRect(0,0,w,7);g.fillRect(0,h-7,w,7);g.fillRect(0,h/2-3,w,6);
},8,1);
var wallTex=ctex(512,256,function(g,w,h){
  g.fillStyle='#dde2d4';g.fillRect(0,0,w,h);noise(g,w,h,5000,0.05);
  g.strokeStyle='rgba(110,120,108,.55)';g.lineWidth=2;
  for(var x=0;x<=w;x+=64){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}
  g.fillStyle='#14342B';g.fillRect(0,h-30,w,30);
  g.fillStyle='#E86A2C';g.fillRect(0,h-36,w,6);
},6,1);
var woodTex=ctex(128,128,function(g,w,h){
  g.fillStyle='#b08a54';g.fillRect(0,0,w,h);
  for(var y=0;y<h;y+=26){g.fillStyle='rgba(90,60,30,.55)';g.fillRect(0,y,w,4);
    g.fillStyle='rgba(255,230,190,.25)';g.fillRect(0,y+5,w,3)}
  noise(g,w,h,1200,0.08)});

/* static-merge diet: rack/shelf originals are hidden, merged slabs render.
   Hide merged rack+shelf meshes; leap rebuilds decks/beams/uprights/boxes. */
scene.traverse(function(o){
  if(o.isMesh&&o.scale&&o.scale.x===1&&o.scale.y===1&&o.scale.z===1&&
     o.position.x===0&&o.position.y===0&&o.position.z===0&&o.material&&o.material.color){
    var hex=o.material.color.getHexString();
    if(hex==='9fd8bb'||hex==='3d7a5e')o.visible=false}});
/* ---------- helpers ---------- */
function inst(geo,mat,items,parent,colors){
  var im=new THREE.InstancedMesh(geo,mat,items.length);
  var m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();
  items.forEach(function(it,i){e.set(it.rx||0,it.ry||0,it.rz||0);q.setFromEuler(e);
    m.compose(new THREE.Vector3(it.x,it.y,it.z),q,
      new THREE.Vector3(it.sx||1,it.sy||1,it.sz||1));
    im.setMatrixAt(i,m);
    if(colors)im.setColorAt(i,new THREE.Color(colors[i%colors.length]))});
  im.instanceMatrix.needsUpdate=true;
  if(im.instanceColor)im.instanceColor.needsUpdate=true;
  im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;
  parent.add(im);return im}
var unit=new THREE.BoxGeometry(1,1,1);
var RACK_X=[-18,-6,6,18];
var BRAND=[0xe8e2d4,0x31465e,0x1d4a38,0xc95f26,0x8a8f8c,0x5e2f2a,0xd8c9a3,0x243028,0x746a58,0x9a4a2a];

[floors.left,floors.right].forEach(function(f){
  if(!f)return;var g=f.group;
  /* polished concrete floor */
  g.children.forEach(function(o){
    if(o.isMesh&&o.scale&&Math.abs(o.scale.x-66)<0.1&&Math.abs(o.scale.z-92)<0.1){
      o.material=new THREE.MeshLambertMaterial({map:concrete});
      o.receiveShadow=true}});
  /* stock blocks -> muted labeled shoebox stacks, smaller footprint */
  if(f.stockMesh){
    f.stockMesh.geometry=new THREE.BoxGeometry(0.44,1,0.44);
    f.stockMesh.material=new THREE.MeshLambertMaterial({map:shoeStack});
    var c=new THREE.Color();
    for(var i=0;i<f.stockMesh.count;i++){
      c.setHex(BRAND[(i*7)%BRAND.length]).lerp(new THREE.Color(0xffffff),0.72);
      f.stockMesh.setColorAt(i,c)}
    if(f.stockMesh.instanceColor)f.stockMesh.instanceColor.needsUpdate=true;
    f.stockMesh.castShadow=true;f.stockMesh.receiveShadow=true;
  }
  g.traverse(function(o){if(!o.isMesh||!o.scale)return;
    if(Math.abs(o.scale.x-5.4)<0.1&&Math.abs(o.scale.z-58)<0.1)
      o.material=new THREE.MeshLambertMaterial({color:0x9aa79c});
    /* rack side walls (0.35 x 6.8 x 58) hide every shoebox: top rail only */
    if(Math.abs(o.scale.x-0.35)<0.05&&Math.abs(o.scale.y-6.8)<0.1&&Math.abs(o.scale.z-58)<0.1){
      o.scale.y=0.35;o.position.y=6.95}});
  /* dense labeled shoeboxes on every rack level, both faces */
  var boxes=[],cols=[];
  RACK_X.forEach(function(rx,ri){
    for(var lv=0;lv<3;lv++){
      var y=0.7+lv*2.1+0.62;
      for(var z=-58;z<=-6;z+=1.58){
        [-1.62,1.62].forEach(function(off,side){
          if(((z*10+lv*3+ri+side)%11)===0)return; /* gaps read real */
          boxes.push({x:rx+off,y:y,z:z+(side?0.12:-0.12),
            sx:1.6,sy:1.1,sz:1.45,ry:side?Math.PI:0});
          cols.push(new THREE.Color(BRAND[Math.abs(Math.round(z*3+lv*5+ri*7+side*3))%BRAND.length]).lerp(new THREE.Color(0xffffff),0.3).getHex());
        });
      }
    }
  });
  var shoeMat=new THREE.MeshLambertMaterial({map:shoeFace});
  inst(unit,shoeMat,boxes,g,cols);
  var decks=[];
  RACK_X.forEach(function(rx){for(var lv=0;lv<3;lv++)
    decks.push({x:rx,y:0.7+lv*2.1,z:-32,sx:5.4,sy:0.16,sz:56})});
  inst(unit,new THREE.MeshLambertMaterial({color:0x8f9a90}),decks,g);
  /* orange rack beams full length, both faces, every level */
  var beams=[];
  RACK_X.forEach(function(rx){for(var lv=0;lv<3;lv++){
    [-2.45,2.45].forEach(function(off){
      beams.push({x:rx+off,y:0.62+lv*2.1,z:-32,sx:0.3,sy:0.34,sz:56})})}});
  inst(unit,new THREE.MeshLambertMaterial({color:0xd95f1e}),beams,g);
  /* rack uprights with hole-strip look (dark green steel) */
  var ups=[];
  RACK_X.forEach(function(rx){for(var z=-59;z<=-5;z+=7.7){
    [-2.45,2.45].forEach(function(off){
      ups.push({x:rx+off,y:3.4,z:z,sx:0.34,sy:6.8,sz:0.34})})}});
  inst(unit,new THREE.MeshLambertMaterial({color:0x1d4a38}),ups,g);

  /* daylight window bands: back + both sides, high on wall */
  var winMat=new THREE.MeshBasicMaterial({map:windowBand});
  var back=new THREE.Mesh(new THREE.PlaneGeometry(64,4.6),winMat);
  back.position.set(0,11.6,-46.4);g.add(back);
  [-32.9,32.9].forEach(function(x){
    var side=new THREE.Mesh(new THREE.PlaneGeometry(90,4.6),winMat);
    side.rotation.y=x<0?Math.PI/2:-Math.PI/2;
    side.position.set(x,11.6,0);g.add(side)});
  /* repaint walls light */
  g.traverse(function(o){
    if(o.isMesh&&o.material&&o.material.map&&o.scale&&o.scale.y===14){
      o.material=new THREE.MeshLambertMaterial({map:wallTex})}});
  /* skylight strips + roof beams overhead */
  var sky=[],roof=[];
  for(var sx=-12;sx<=12;sx+=12)sky.push({x:sx,y:15.9,z:0,sx:4,sy:0.12,sz:88});
  var skyIm=inst(unit,new THREE.MeshBasicMaterial({color:0xdff0f7,transparent:true,opacity:0.4,depthWrite:false}),sky,g);
  skyIm.castShadow=false;
  for(var rz=-44;rz<=44;rz+=11)roof.push({x:0,y:15.5,z:rz,sx:66,sy:0.4,sz:0.4});
  inst(unit,new THREE.MeshLambertMaterial({color:0x3a4740}),roof,g);
  /* high-bay fixtures: dark shade cone + glowing disc + stem */
  var shades=[],discs=[],stems=[];
  for(var fx=-24;fx<=24;fx+=12)for(var fz=-36;fz<=36;fz+=18){
    shades.push({x:fx,y:13.6,z:fz,sx:2.2,sy:1.1,sz:2.2});
    discs.push({x:fx,y:13.05,z:fz,sx:1.7,sy:0.1,sz:1.7});
    stems.push({x:fx,y:14.6,z:fz,sx:0.12,sy:1.2,sz:0.12});
  }
  inst(new THREE.CylinderGeometry(0.28,0.5,1,14),
    new THREE.MeshLambertMaterial({color:0x243028}),shades,g);
  var discIm=inst(new THREE.CylinderGeometry(0.5,0.5,1,14),
    new THREE.MeshBasicMaterial({color:0xfff1cf}),discs,g);
  discIm.castShadow=false;
  inst(unit,new THREE.MeshLambertMaterial({color:0x333a36}),stems,g);
  /* shrink-wrapped pallet stacks near dock + receiving */
  var pallets=[],wrap=[];
  [[-27,-36],[-27,24],[27,38],[-14,42],[14,42],[28,-24]].forEach(function(p,pi){
    pallets.push({x:p[0],y:0.22,z:p[1],sx:4.4,sy:0.44,sz:4.4});
    for(var lv=0;lv<3;lv++)
      wrap.push({x:p[0],y:1.15+lv*1.35,z:p[1],sx:4.1,sy:1.28,sz:4.1,ry:(lv%2)*0.06});
  });
  inst(unit,new THREE.MeshLambertMaterial({map:woodTex}),pallets,g);
  var wrapIm=inst(unit,new THREE.MeshLambertMaterial({map:shoeStack}),wrap,g,
    [0xffffff,0xd8e2da,0xf2e6d4]);
  var sheen=[];
  wrap.forEach(function(w){sheen.push({x:w.x,y:w.y,z:w.z,sx:w.sx*1.02,sy:w.sy*1.02,sz:w.sz*1.02,ry:w.ry})});
  var sheenIm=inst(unit,new THREE.MeshBasicMaterial({
    color:0xffffff,transparent:true,opacity:0.13,depthWrite:false}),sheen,g);
  sheenIm.castShadow=false;
  /* yellow column guards */
  var guards=[];
  for(var cz=-40;cz<=40;cz+=20){guards.push({x:-31,y:0.9,z:cz,sx:1.35,sy:1.8,sz:1.35});
    guards.push({x:31,y:0.9,z:cz,sx:1.35,sy:1.8,sz:1.35})}
  inst(unit,new THREE.MeshLambertMaterial({color:0xf2c14e}),guards,g);
});

/* ---------- vignette + smaller camera buttons (scene gets frame back) ---------- */
var st=document.createElement('style');
st.textContent=
 '#leapVig{position:fixed;inset:0;pointer-events:none;z-index:3;'+
 'background:radial-gradient(ellipse at 50% 42%,transparent 58%,rgba(10,24,18,.34) 100%)}'+
 '#showCam button{padding:7px 10px!important;font-size:12px!important;'+
 'background:rgba(16,34,27,.72)!important;backdrop-filter:blur(3px)}';
document.head.appendChild(st);
var vig=document.createElement('div');vig.id='leapVig';document.body.appendChild(vig);

function restyleStock(){[floors.left,floors.right].forEach(function(f){if(!f||!f.stockMesh)return;
  f.stockMesh.geometry=new THREE.BoxGeometry(0.44,1,0.44);
  f.stockMesh.material=new THREE.MeshLambertMaterial({map:shoeStack});
  var c=new THREE.Color();
  for(var i=0;i<f.stockMesh.count;i++){
    c.setHex(BRAND[(i*7)%BRAND.length]).lerp(new THREE.Color(0xffffff),0.72);
    f.stockMesh.setColorAt(i,c)}
  if(f.stockMesh.instanceColor)f.stockMesh.instanceColor.needsUpdate=true})}
var _rs=0;var _rsi=setInterval(function(){restyleStock();if(++_rs>14)clearInterval(_rsi)},900);
window.__LEAP={done:true};
});
})();
