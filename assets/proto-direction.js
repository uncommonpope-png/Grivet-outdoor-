/* PROTO DIRECTION INTEGRATION — Dec 14 2026 (Pope yes).
   CC0 Kenney Mini Characters + ambientCG concrete (licenses in assets/cc0/),
   thought bubbles, alert stack, ticking score, five testable scenarios,
   overlays, low follow camera, adaptive grade. Layer ON existing sim:
   142 skills, declutter primaries, honesty labels preserved. SAMPLE. */
(function(){
'use strict';
function ready(fn){var n=0;(function go(){
  if(window.__floors&&window.__scene&&window.__renderer&&window.THREE&&window.__cam)fn();
  else if(n++<160)setTimeout(go,250)})()}
ready(function(){
var THREE=window.THREE,scene=window.__scene,renderer=window.__renderer,
    floors=window.__floors,cam=window.__cam,camera=window.__camera;
var CX=40, V='?v=firstload20261214';
var BASE='../assets/cc0/';

/* ---------- CSS + UI ---------- */
var css=document.createElement('style');css.id='proto-css';css.textContent=[
'#protoScore{position:fixed;top:98px;left:8px;z-index:44;display:flex;gap:5px;flex-wrap:wrap;max-width:62vw;pointer-events:none}',
'#protoScore .pp{background:rgba(10,32,25,.92);color:#E8F3EC;border:1.5px solid rgba(242,177,131,.6);border-radius:999px;padding:5px 10px;font:800 12.5px system-ui}',
'#protoScore .late b{color:#ffb020}#protoScore .caught b{color:#7ee2a8}',
'#protoAlerts{position:fixed;top:186px;left:8px;z-index:44;display:flex;flex-direction:column;gap:5px;align-items:flex-start;pointer-events:none;max-width:56vw}',
'#protoAlerts .pa{background:rgba(58,36,0,.92);color:#ffe1a8;border:1.5px solid #ffb020;border-radius:12px;padding:6px 10px;font:800 12.5px system-ui}',
'#protoAlerts .pa.ok{background:rgba(10,46,32,.92);color:#b9f4d2;border-color:#2e9e6b}',
'.protoBub{position:fixed;z-index:43;transform:translate(-50%,-100%);background:#fff;color:#123527;font:800 12.5px system-ui;padding:5px 9px;border-radius:12px;pointer-events:none;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.35)}',
'.protoBub:after{content:"";position:absolute;left:50%;bottom:-6px;transform:translateX(-50%);border:6px solid transparent;border-top-color:#fff;border-bottom:0}',
'#protoPanel{position:fixed;left:6px;right:6px;bottom:212px;z-index:45;background:rgba(10,32,25,.96);border:2px solid rgba(242,177,131,.65);border-radius:16px;padding:9px;color:#E8F3EC;display:none}',
'#protoPanel.open{display:block}',
'#protoPanel h3{margin:0 0 6px;font:900 14px system-ui}',
'#protoScen{display:flex;gap:5px;flex-wrap:wrap}',
'#protoScen button{flex:1 1 30%;min-height:44px;border-radius:12px;font:800 12.5px system-ui;background:#173d30;color:#E8F3EC;border:1.5px solid #2e6b52}',
'#protoScen button.on{background:#2e9e6b;border-color:#7ee2a8}',
'#protoVar{display:flex;align-items:center;gap:8px;margin-top:8px;font:800 13px system-ui}',
'#protoVar input{flex:1;height:36px}',
'#protoCap{margin-top:6px;font:700 13px system-ui;color:#ffe1a8}',
'#protoBtns{display:flex;gap:5px;margin-top:7px}',
'#protoBtns button{flex:1;min-height:44px;border-radius:12px;font:800 12.5px system-ui;background:#0E2A22;color:#E8F3EC;border:1.5px solid #2e6b52}',
'#protoToggle{display:none;position:fixed;right:8px;bottom:196px;z-index:45;min-height:48px;border-radius:14px;padding:8px 12px;font:900 13px system-ui;background:rgba(10,32,25,.95);color:#ffe1a8;border:2px solid rgba(242,177,131,.7)}',
'#protoBar{position:fixed;left:6px;right:6px;bottom:calc(162px + env(safe-area-inset-bottom));z-index:46;display:flex;gap:5px;background:rgba(10,32,25,.96);border:2px solid #ffd166;border-radius:16px;padding:6px;box-shadow:0 6px 22px rgba(0,0,0,.45)}',
'#protoBar button{flex:1;min-height:48px;border-radius:12px;font:900 11.5px system-ui;background:#173d30;color:#E8F3EC;border:1.5px solid #2e6b52;padding:2px}',
'#protoBar button.on{background:#e86a2c;border-color:#ffd166;color:#fff}',
'#protoVig{position:fixed;inset:0;z-index:5;pointer-events:none;background:radial-gradient(ellipse at center,transparent 58%,rgba(4,16,12,.42) 100%)}'
].join('\n');document.head.appendChild(css);
function el(t,id,html){var e=document.createElement(t);if(id)e.id=id;if(html)e.innerHTML=html;document.body.appendChild(e);return e}
el('div','protoVig');
var score=el('div','protoScore',
 '<span class="pp">📦 Shipped <b id="psShip">0</b></span>'+
 '<span class="pp late">⏰ Late <b id="psLate">0</b></span>'+
 '<span class="pp caught">✓ Caught <b id="psCaught">0</b></span>'+
 '<span class="pp" style="background:#e86a2c;color:#fff">✨ NEW CREW</span><span class="pp">SAMPLE</span>');
var alertsEl=el('div','protoAlerts');
var toggle=el('button','protoToggle','🧪 Scenarios');toggle.type='button';
var panel=el('div','protoPanel',
 '<h3>🧪 Test the floor — five scenarios (SAMPLE, our floor)</h3>'+
 '<div id="protoScen"></div>'+
 '<div id="protoVar"><span id="protoVarLabel"></span>'+
 '<input id="protoRange" type="range"><b id="protoVarVal"></b></div>'+
 '<div id="protoCap"></div>'+
 '<div id="protoBtns"><button type="button" id="protoCam">🎥 Camera: Follow</button>'+
 '<button type="button" id="protoOv">🗺 Overlay: Off</button>'+
 '<button type="button" id="protoClose">✕ Close</button></div>');
toggle.addEventListener('click',function(){panel.classList.toggle('open')});
var bar=el('div','protoBar');bar.setAttribute('aria-label','Test scenarios');
panel.querySelector('#protoClose').addEventListener('click',function(){panel.classList.remove('open')});

/* ---------- CC0 concrete floor (our floor) ---------- */
try{
  var tl=new THREE.TextureLoader();
  function tex(f,srgb){var t=tl.load(BASE+f+V);t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.repeat.set(16,22);t.anisotropy=8;if(srgb&&THREE.SRGBColorSpace)t.colorSpace=THREE.SRGBColorSpace;return t}
  var floorMat=new THREE.MeshStandardMaterial({map:tex('floorColor.jpg',true),
    normalMap:tex('floorNormal.jpg',false),roughnessMap:tex('floorRough.jpg',false),
    roughness:.92,metalness:0});
  var fl=new THREE.Mesh(new THREE.PlaneGeometry(66,92),floorMat);
  fl.rotation.x=-Math.PI/2;fl.position.set(CX,0.015,0);fl.receiveShadow=true;
  fl.userData.protoFloor=1;scene.add(fl);
}catch(e){console.warn('proto floor',e)}

/* ---------- adaptive grade (filmic + vignette; governor steps down) ---------- */
var gradeLevel=0,fpsAcc=0,fpsN=0;
try{renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.34;
  if(renderer.domElement)renderer.domElement.style.filter='saturate(1.14) contrast(1.05)';
}catch(e){}
function governor(dt){
  fpsAcc+=dt;fpsN++;
  if(fpsAcc>=2.5){var fps=fpsN/fpsAcc;fpsAcc=0;fpsN=0;window.__protoFps=Math.round(fps);
    if(fps<30&&gradeLevel<2){gradeLevel++;
      if(gradeLevel===1&&renderer.domElement)renderer.domElement.style.filter='saturate(1.05)';
      if(gradeLevel===2){renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.25));
        if(renderer.domElement)renderer.domElement.style.filter='none';
        var v=document.getElementById('protoVig');if(v)v.style.display='none'}}}
}

/* ---------- CC0 cast following real right-floor workers ---------- */
var CAST=[['maya',0x7ac74f,'Maya'],['devon',0xf2c230,'Devon'],['priya',0x7ac74f,'Priya'],
 ['marcus',0xff8c42,'Marcus'],['ana',0x4fc3c7,'Ana'],['sam',0x7ac74f,'Sam'],['jo',0x7ac74f,'Jo']];
var cast=[],castReady=0;
var colormap=tl.load(BASE+'colormap.png'+V);
if(THREE.SRGBColorSpace)colormap.colorSpace=THREE.SRGBColorSpace;
colormap.flipY=false;
var castMat=new THREE.MeshStandardMaterial({map:colormap,roughness:.82});
function vestShell(torsoNode,color){
  var vm=new THREE.MeshStandardMaterial({color:color,roughness:.75,emissive:color,emissiveIntensity:.14});
  var stripe=new THREE.MeshStandardMaterial({color:0xeef4ea,roughness:.4,emissive:0xffffff,emissiveIntensity:.25});
  var g=new THREE.Group();torsoNode.add(g);
  var shell=new THREE.Mesh(new THREE.CylinderGeometry(.195,.225,.30,12),vm);
  shell.scale.set(1,1,.82);shell.position.set(0,.13,-.01);shell.castShadow=true;g.add(shell);
  var band=new THREE.Mesh(new THREE.CylinderGeometry(.222,.232,.045,12),stripe);
  band.scale.set(1,1,.82);band.position.set(0,.07,-.01);g.add(band);
}
var CAST_SCALE=3.4; /* mini ~0.72u -> ~2.45u, matches sim worker height */
function loadCast(i){
  var key=CAST[i][0];
  if(!THREE.GLTFLoader)return;
  new THREE.GLTFLoader().load(BASE+key+'.glb'+V,function(gltf){
    var model=gltf.scene;model.scale.setScalar(CAST_SCALE);
    model.traverse(function(o){if(o.isMesh){o.material=castMat;o.castShadow=true;
      o.receiveShadow=true;o.frustumCulled=false}});
    var nodes={};model.traverse(function(o){if(o.name)nodes[o.name]=o});
    if(nodes.torso)vestShell(nodes.torso,CAST[i][1]);
    var mixer=new THREE.AnimationMixer(model),actions={};
    gltf.animations.forEach(function(clip){var a=mixer.clipAction(clip);
      a.enabled=true;a.setEffectiveWeight(0);a.play();actions[clip.name]=a});
    var g=new THREE.Group();if(i===0)g.scale.setScalar(1.12);g.add(model);scene.add(g);
    var bub=document.createElement('div');bub.className='protoBub';document.body.appendChild(bub);
    cast[i]={g:g,model:model,mixer:mixer,actions:actions,bub:bub,
      weights:{idle:1,walk:0,'holding-both':0,'interact-right':0,'pick-up':0},
      px:0,pz:0,heading:0,loaded:true};
    castReady++;
  },undefined,function(e){console.warn('cast load failed',key,e)});
}
CAST.forEach(function(_,i){loadCast(i)});

/* hide capsule instances for cast workers (people.js instanced parts) */
var hideIdx={};
(function wrapParts(){
  var parts=[];scene.traverse(function(o){
    if(o.isInstancedMesh&&o.instanceMatrix&&o.instanceMatrix.count===72)parts.push(o)});
  var zero=new THREE.Matrix4().makeScale(0,0,0);
  parts.forEach(function(p){
    if(p.userData.protoWrapped)return;p.userData.protoWrapped=1;
    var orig=p.setMatrixAt.bind(p);
    p.setMatrixAt=function(idx,m){if(hideIdx[idx])return orig(idx,zero);return orig(idx,m)};
  });
})();

function rightWorkers(){return (floors.right&&floors.right.workers)||[]}
function thoughtFor(w){
  if(!w)return'';
  var job=w.job;
  if(job&&job.order)return '📦 '+(job.order.id||'order');
  if(w.state==='walk')return '🚶 on route';
  if(w.role==='packer')return '📦 packing';
  if(w.role==='receiver'||w.role==='loader')return '🚚 dock';
  if(w.role==='returns')return '↩ returns';
  if(w.role==='manager')return '👀 checking floor';
  return '🔍 picking';
}
var _v=new THREE.Vector3();
function project(elm,x,y,z){
  if(!camera){elm.style.display='none';return}
  _v.set(x,y,z).project(camera);
  if(_v.z>1||_v.x<-1.05||_v.x>1.05||_v.y<-1.05||_v.y>1.05){elm.style.display='none';return}
  elm.style.display='block';
  elm.style.left=Math.max(112,Math.min(innerWidth-112,(_v.x*0.5+0.5)*innerWidth))+'px';
  elm.style.top=((-_v.y*0.5+0.5)*innerHeight)+'px';
}

/* ---------- five testable scenarios: physical queue stacks on our floor ---------- */
function stack(x,z,n){
  var g=new THREE.Group();g.position.set(x,0,z);scene.add(g);var items=[];
  var mat=new THREE.MeshStandardMaterial({color:0xc9a06a,roughness:.85});
  for(var i=0;i<n;i++){var b=new THREE.Mesh(new THREE.BoxGeometry(1.5,1,1.5),mat);
    b.position.set((i%2)*.3-.15,.52+Math.floor(i/2)*1.04,(i%3-1)*.2);
    b.rotation.y=(i%3-1)*.12;b.castShadow=true;g.add(b);items.push(b)}
  return{set:function(k){items.forEach(function(b,i){b.visible=i<k})}};
}
var dockQ=stack(CX-24,34,12),packQ=stack(CX+24,10,12),retQ=stack(CX+24,-18,8);
var agvGroup=new THREE.Group();scene.add(agvGroup);var agvs=[];
for(var ai=0;ai<3;ai++){var ag=new THREE.Group();
  var body=new THREE.Mesh(new THREE.BoxGeometry(1.7,.6,2.5),
    new THREE.MeshStandardMaterial({color:0xf2c230,roughness:.4,metalness:.4}));
  body.position.y=.55;body.castShadow=true;ag.add(body);
  var load=new THREE.Mesh(new THREE.BoxGeometry(1.3,.9,1.3),
    new THREE.MeshStandardMaterial({color:0xc9a06a,roughness:.85}));
  load.position.y=1.35;load.castShadow=true;ag.add(load);
  var lamp=new THREE.Mesh(new THREE.BoxGeometry(.28,.18,.28),
    new THREE.MeshStandardMaterial({color:0x22ff88,emissive:0x11cc66,emissiveIntensity:2}));
  lamp.position.set(0,1,-1.1);ag.add(lamp);ag.visible=false;agvGroup.add(ag);agvs.push(ag)}
var golden=new THREE.Mesh(new THREE.BoxGeometry(4,7,20),
  new THREE.MeshBasicMaterial({color:0xffd75e,transparent:true,opacity:.15,depthWrite:false}));
golden.position.set(CX-14,3.5,-8);golden.visible=false;scene.add(golden);

var SCEN=[
 {id:'receiving',label:'🚚 Receiving',varLabel:'Dock crew',min:1,max:6,val:3,
  apply:function(v){var q=Math.max(0,14-v*3);dockQ.set(q);
    return{cap:'Dock crew '+v+' → dock queue '+q+' pallets (SAMPLE)',
      alerts:q>4?[['⚠ Dock queue '+q+' pallets']]:[['✓ Dock keeping pace',1]]}}},
 {id:'slotting',label:'🗂 Slotting',varLabel:'Golden-zone %',min:0,max:100,val:40,
  apply:function(v){golden.visible=v>0;golden.material.opacity=.06+v/100*.2;
    var travel=Math.round(180-v*1.1);
    return{cap:'Golden-zone '+v+'% → travel ~'+travel+'m/order (SAMPLE)',
      alerts:[['Travel/order ~'+travel+'m',v>60]]}}},
 {id:'pickpack',label:'📦 Pick/Pack',varLabel:'Packers',min:1,max:6,val:3,
  apply:function(v){var q=Math.max(0,15-v*3);packQ.set(q);
    return{cap:'Packers '+v+' → pack queue '+q+' (SAMPLE)',
      alerts:q>4?[['⚠ Pack queue '+q]]:[['✓ Pack flowing',1]]}}},
 {id:'automation',label:'🤖 Automation',varLabel:'AGVs',min:0,max:3,val:1,
  apply:function(v){agvs.forEach(function(a,i){a.visible=i<v});
    var q=Math.max(0,10-v*4);retQ.set(q);
    return{cap:v+' AGV running → transport queue '+q+', human taps buy, never auto (SAMPLE)',
      alerts:v?[['✓ '+v+' AGV running',1]]:[['⚠ Manual transport']]}}},
 {id:'labor',label:'👥 Labor/Peak',varLabel:'Orders/hr',min:40,max:320,val:140,step:20,
  apply:function(v){var need=Math.max(2,Math.round(v/28));
    return{cap:'Peak '+v+' orders/hr → need ~'+need+' pickers (SAMPLE)',
      alerts:[['Peak '+v+'/hr · need ~'+need+' pickers',v<=180]]}}}
];
var scen=SCEN[2],scenCap='';
var scenEl=panel.querySelector('#protoScen'),range=panel.querySelector('#protoRange'),
    varLabel=panel.querySelector('#protoVarLabel'),varVal=panel.querySelector('#protoVarVal'),
    capEl=panel.querySelector('#protoCap');
function setAlerts(list){
  alertsEl.innerHTML=list.map(function(a){
    return '<div class="pa'+(a[1]?' ok':'')+'">'+a[0]+'</div>'}).join('');
}
function applyScen(){
  var v=+range.value;scen.val=v;varVal.textContent=v;
  var r=scen.apply(v);scenCap=r.cap;capEl.textContent=r.cap;setAlerts(r.alerts);
}
SCEN.forEach(function(sc){
  var b=document.createElement('button');b.type='button';b.textContent=sc.label;
  b.setAttribute('data-scen',sc.id);
  b.addEventListener('click',function(){
    scen=sc;varLabel.textContent=sc.varLabel;
    range.min=sc.min;range.max=sc.max;range.step=sc.step||1;range.value=sc.val;
    scenEl.querySelectorAll('button').forEach(function(x){
      x.classList.toggle('on',x.getAttribute('data-scen')===sc.id)});
    bar.querySelectorAll('button').forEach(function(x){
      x.classList.toggle('on',x.getAttribute('data-scen')===sc.id)});
    applyScen();
  });
  scenEl.appendChild(b);
  var bb=document.createElement('button');bb.type='button';
  bb.textContent=sc.label;bb.setAttribute('data-scen',sc.id);
  bb.addEventListener('click',function(){b.click();panel.classList.add('open')});
  bar.appendChild(bb);
});
range.addEventListener('input',applyScen);
varLabel.textContent=scen.varLabel;range.min=scen.min;range.max=scen.max;range.value=scen.val;
scenEl.querySelectorAll('button').forEach(function(x){
  x.classList.toggle('on',x.getAttribute('data-scen')===scen.id)});
bar.querySelectorAll('button').forEach(function(x){
  x.classList.toggle('on',x.getAttribute('data-scen')===scen.id)});
applyScen();

/* ---------- overlays + three camera distances ---------- */
var overlayGroup=new THREE.Group();overlayGroup.visible=false;scene.add(overlayGroup);
var heatMats=[0x22c55e,0xfacc15,0xef4444].map(function(c){
  return new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.34,depthWrite:false})});
var heat=[];
for(var hi=0;hi<16;hi++){var hm=new THREE.Mesh(new THREE.PlaneGeometry(9,5),heatMats[hi%3]);
  hm.rotation.x=-Math.PI/2;hm.position.set(CX+(hi%4-1.5)*13,.04,-32+Math.floor(hi/4)*19);
  overlayGroup.add(hm);heat.push(hm)}
var OV=['Off','Congestion','Errors','Late'],ovI=0;
panel.querySelector('#protoOv').addEventListener('click',function(){
  ovI=(ovI+1)%OV.length;this.textContent='🗺 Overlay: '+OV[ovI];
  overlayGroup.visible=ovI>0;
  heat.forEach(function(m,i){m.material=heatMats[(i+ovI)%3]});
});
var CAMS=['Follow','Floor','Overview'],camI=0;
panel.querySelector('#protoCam').addEventListener('click',function(){
  camI=(camI+1)%CAMS.length;this.textContent='🎥 Camera: '+CAMS[camI];
  if(CAMS[camI]==='Overview'&&window.__SHOW)window.__SHOW.setMode('overview');
  if(CAMS[camI]==='Floor'){if(window.__SHOW)window.__SHOW.setMode('free');
    cam.mode='orbit';cam.tx=CX;cam.ty=2;cam.tz=0;cam.dist=52;cam.phi=1.02}
  if(CAMS[camI]==='Follow'&&window.__SHOW)window.__SHOW.setMode('follow');
});

/* low follow default: tighten show.js follow distance/angle */
var lowCam=setInterval(function(){
  if(window.__SHOW&&window.__SHOW.state().mode==='follow'){
    if(cam.dist>13.5)cam.dist=13;
    if(cam.phi<1.06)cam.phi=1.12;
  }
},600);
setTimeout(function(){clearInterval(lowCam)},45000);

/* hide old orange capsule hero worker — Maya IS the hero now; keep shoebox+ring */
(function hideCapsuleHero(){
  var tries=0;
  var iv=setInterval(function(){
    tries++;
    var heroG=null;
    scene.traverse(function(o){
      if(o.isMesh&&o.geometry&&o.geometry.parameters&&
        o.geometry.parameters.radius===2.5&&o.geometry.parameters.tube===0.13
        &&o.parent&&o.parent.children.length>=8)heroG=o.parent});
    if(heroG){
      heroG.children.forEach(function(m){
        if(!m.isMesh)return;
        var keep=(m.geometry.type==='TorusGeometry')||Math.abs(m.position.y-1.55)<.01||
          Math.abs(m.position.y-1.95)<.01||Math.abs(m.position.y-1.62)<.01;
        if(!keep)m.visible=false;
      });
      window.__capsuleHeroHidden=1;
    }
    if(window.__capsuleHeroHidden||tries>40)clearInterval(iv);
  },500);
})();

/* ---------- main proto tick ---------- */
var last=performance.now(),scoreT=0;
function tick(now){
  requestAnimationFrame(tick);
  var dt=Math.min(.05,(now-last)/1000);last=now;governor(dt);
  var workers=rightWorkers(),leftN=(floors.left&&floors.left.workers.length)||0;
  hideIdx={};
  for(var i=0;i<CAST.length;i++){
    var w=workers[i],c=cast[i];
    if(w&&c&&c.loaded)hideIdx[leftN+i]=1;
    if(!w||!c||!c.loaded)continue;
    var wx=CX+w.x,wz=w.z;
    if(i<3&&window.__SHOW){var hs=window.__SHOW.state();
      var off=[[0,0.4],[2.5,1.4],[-2.5,1.8]][i];
      wx=hs.hero[0]+off[0];wz=hs.hero[1]+off[1]}
    var dx=wx-c.px,dz=wz-c.pz,speed=dt>0?Math.hypot(dx,dz)/dt:0;
    if(c.px===0&&c.pz===0){c.px=wx;c.pz=wz}
    c.px+=(wx-c.px)*Math.min(1,dt*7);c.pz+=(wz-c.pz)*Math.min(1,dt*7);
    c.g.position.set(c.px,0,c.pz);
    if(Math.hypot(dx,dz)>.04){
      var target=Math.atan2(dx,dz);
      var diff=((target-c.heading+Math.PI*3)%(Math.PI*2))-Math.PI;
      c.heading+=diff*Math.min(1,dt*6);
    }
    c.model.rotation.y=c.heading;
    var walking=speed>1.2?1:0;
    var carrying=(w.carry||(w.job&&w.job.order))?1:0;
    var scanning=(!walking&&w.state!=='idle')?1:0;
    var tgt={idle:walking?0:1,walk:walking,'holding-both':carrying,
      'interact-right':scanning&&!carrying?1:0,'pick-up':0};
    var k=Math.min(1,dt*7);
    for(var name in c.weights){c.weights[name]+=(tgt[name]-c.weights[name])*k;
      var a=c.actions[name];if(a)a.setEffectiveWeight(c.weights[name])}
    if(c.actions.walk)c.actions.walk.timeScale=1.15;
    c.mixer.update(dt);
    c.bub.textContent=CAST[i][2]+' · '+(i===0?'📦 carrying the order':i<3?'👋 on the crew':thoughtFor(w));
    project(c.bub,c.px,i===0?4.1:3.3,c.pz);
  }
  agvs.forEach(function(a,i){if(a.visible){
    var t=now/1000*.25+i*2.1;
    a.position.set(CX+18+Math.sin(t)*8,0,Math.cos(t)*26);
    a.rotation.y=Math.cos(t)>0?0:Math.PI}});
  scoreT-=dt;
  if(scoreT<=0){scoreT=.6;var m=floors.right&&floors.right.metrics;
    if(m){document.getElementById('psShip').textContent=m.shipped;
      document.getElementById('psLate').textContent=m.late;
      document.getElementById('psCaught').textContent=m.caught}}
}
requestAnimationFrame(tick);

window.__PROTO={state:function(){return{castReady:castReady,scen:scen.id,
  scenCap:scenCap,overlay:OV[ovI],camera:CAMS[camI],gradeLevel:gradeLevel,
  fps:window.__protoFps||null,drawCalls:window.__drawCalls||null,
  panelOpen:panel.classList.contains('open')}},
  setScen:function(id){var b=scenEl.querySelector('[data-scen="'+id+'"]');if(b)b.click()},
  setVar:function(v){range.value=v;applyScen()},
  openPanel:function(){panel.classList.add('open')}};
});
})();
