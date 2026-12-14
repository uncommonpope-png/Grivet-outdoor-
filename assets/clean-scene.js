/* CLEAN SCENE — Dec 14 2026 (Pope: strip it back, clean fast scene only).
   First screen = ONE scene: Maya + aisle + hero order journey.
   Minimal UI: score strip + 5 primaries only. Everything else stays
   accessible behind More / Skills — nothing deleted from the site.
   Overview / Free camera restores the full twin. SAMPLE data. */
(function(){
'use strict';
function ready(fn){var n=0;(function go(){
  if(window.__floors&&window.__scene&&window.__renderer&&window.THREE&&
     window.__cam&&window.__SHOW&&document.getElementById('primaryBar'))fn();
  else if(n++<200)setTimeout(go,250)})()}
ready(function(){
var THREE=window.THREE,scene=window.__scene,renderer=window.__renderer,
    floors=window.__floors,cam=window.__cam,camera=window.__camera;
var clean=true,hidden=[],lightsOff=[];

/* ---------- minimal UI: score strip + 5 primaries only ---------- */
var css=document.createElement('style');css.id='clean-css';css.textContent=[
'body.clean #race,body.clean #ticker,body.clean #protoBar,body.clean #protoAlerts,'+
'body.clean #protoToggle,body.clean #showCam,body.clean #showRail,body.clean #showCaption,'+
'body.clean #scribeAvatar,body.clean #carrierBar,body.clean #vignette,body.clean #leapVig,'+
'body.clean #protoVig,body.clean #simHint,body.clean #modePill,body.clean #clock,'+
'body.clean .protoBub,body.clean #bubbles{display:none!important}',
'body.clean #topbar .badge{display:none!important}'+
'body.clean #protoScore{top:50px;left:8px;max-width:96vw}',
'body.clean #protoScore .pp:nth-child(4){display:none}', /* NEW CREW pill */
'body.clean #topbar .brand{font-size:13px}body.clean #primaryBar button{font-size:11.5px}body.clean #pbAsk .sub{display:none}body.clean #primaryBar button{overflow:hidden}',
'#cleanBubble{position:fixed;z-index:43;left:0;top:0;transform:translate(-50%,-100%);'+
'background:#fff;color:#123527;font:800 12.5px system-ui;padding:5px 9px;border-radius:12px;'+
'pointer-events:none;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.35);display:none}',
'body:not(.clean) #cleanBubble{display:none!important}',
'#scene canvas{filter:none!important}'
].join('\n');document.head.appendChild(css);
document.body.classList.add('clean');
var bubble=document.createElement('div');bubble.id='cleanBubble';
bubble.textContent='Maya · 📦 carrying the order';document.body.appendChild(bubble);

/* ---------- perf floor: no filters/blur, shadows off, ratio 1 adaptive ---------- */
try{
  renderer.shadowMap.enabled=false;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1));
  if(renderer.domElement)renderer.domElement.style.filter='none';
}catch(e){}
var prLevel=0,fpsAcc=0,fpsN=0,lastFps=null;
function governor(dt){
  fpsAcc+=dt;fpsN++;
  if(fpsAcc>=1.5){var fps=fpsN/fpsAcc;fpsAcc=0;fpsN=0;lastFps=Math.round(fps);
    if(fps<40&&prLevel<3){prLevel++;
      renderer.setPixelRatio([1,0.85,0.72,0.62][prLevel])}}
}

/* ---------- 3D strip: hide clutter, keep Maya + aisle + order ---------- */
function hideObj(o){if(o&&hidden.indexOf(o)<0){hidden.push(o);o.visible=false}}
function isCastGroup(o){
  return o&&o.isGroup&&o.children.length===1&&o.children[0]&&
    Math.abs(o.children[0].scale.x-3.4)<0.01;
}
function strip3D(){
  if(!clean)return;
  /* twin's other floor: logic keeps running, pixels don't */
  if(floors.left)hideObj(floors.left.group);
  /* capsule crowd + ambient instancing */
  scene.traverse(function(o){
    if(o.isInstancedMesh&&o.instanceMatrix&&o.instanceMatrix.count===72)hideObj(o);
  });
  if(window.__people&&window.__people.setAddedVisible)window.__people.setAddedVisible(false);
  ['ambMesh','ambHeads','ambVests'].forEach(function(k){
    if(floors.right&&floors.right[k])hideObj(floors.right[k])});
  /* proto scenario props: queue stacks + AGVs (panel still in More) */
  scene.children.slice().forEach(function(o){
    if(o.isGroup&&((o.position.x===16&&o.position.z===34)||
       (o.position.x===64&&(o.position.z===10||o.position.z===-18))))hideObj(o);
    if(o.isGroup&&o.children.length===3&&o.children[0]&&o.children[0].isGroup&&
       o.children[0].children.length===3&&o.position.x===0&&o.position.z===0)hideObj(o);
  });
  /* cast: keep only the one nearest the hero order (Maya), hide the rest */
  var hs=window.__SHOW.state(),hx=hs.hero[0],hz=hs.hero[1],best=null,bd=1e9;
  var castGroups=scene.children.filter(isCastGroup);
  castGroups.forEach(function(g){
    var d=Math.hypot(g.position.x-hx,g.position.z-hz);
    if(d<bd){bd=d;best=g}});
  castGroups.forEach(function(g){if(g!==best)hideObj(g);else g.visible=true});
  /* extra point lights cost per-pixel on Lambert: keep sun+hemi+fill */
  scene.traverse(function(o){
    if(o.isPointLight&&o.intensity>0&&lightsOff.indexOf(o)<0){
      lightsOff.push([o,o.intensity]);o.intensity=0}});
}
function restore3D(){
  hidden.forEach(function(o){o.visible=true});hidden=[];
  lightsOff.forEach(function(p){p[0].intensity=p[1]});lightsOff=[];
  if(window.__people&&window.__people.setAddedVisible)window.__people.setAddedVisible(true);
}
function setClean(on){
  clean=!!on;
  document.body.classList.toggle('clean',clean);
  if(clean){strip3D()}else{restore3D()}
}
/* cast GLBs load async: re-strip until all 7 arrived (or 20s) */
var stripIv=setInterval(function(){
  strip3D();
  if(window.__PROTO&&window.__PROTO.state().castReady>=7)clearInterval(stripIv);
},700);
setTimeout(function(){clearInterval(stripIv)},20000);
strip3D();

/* ---------- camera: low, close, following Maya/order ---------- */
var camIv=setInterval(function(){
  if(clean&&window.__SHOW.state().mode==='follow'){
    if(cam.dist>12.5)cam.dist=11.5;
    if(cam.phi<1.0)cam.phi=1.1;
  }
},500);
setTimeout(function(){clearInterval(camIv)},30000);

/* ---------- moved, not deleted: scenarios + camera into More ---------- */
function addToMore(label,fn){
  var sheet=document.getElementById('menuSheet');if(!sheet)return;
  var grid=sheet.querySelector('.menuGrid');if(!grid)return;
  var b=document.createElement('button');b.type='button';b.textContent=label;
  b.addEventListener('click',function(){
    var dock=document.getElementById('dock');
    if(dock)dock.classList.remove('sheetOpen');
    fn();
  });
  grid.appendChild(b);
}
addToMore('🧪 Five scenarios',function(){
  var p=document.getElementById('protoPanel');if(p)p.classList.add('open')});
addToMore('🎥 Follow order (clean scene)',function(){
  setClean(true);window.__SHOW.setMode('follow')});
addToMore('🎥 Free camera (full floor)',function(){
  setClean(false);window.__SHOW.setMode('free')});
addToMore('🗺 Overview — twin floors',function(){
  setClean(false);window.__SHOW.setMode('overview')});
addToMore('</> Code + processes',function(){
  var b=document.getElementById('showCode');if(b)b.click()});

/* Mirror primary = full floor view; Skills/Opportunity/Ask keep clean */
var pbMirror=document.getElementById('pbMirror');
if(pbMirror)pbMirror.addEventListener('click',function(){
  setClean(!window.__MIRROR);
});

/* ---------- one bubble, cheap: transform only, text static ---------- */
var _v=new THREE.Vector3(),last=performance.now(),frame=0;
function tick(now){
  requestAnimationFrame(tick);
  var dt=Math.min(.05,(now-last)/1000);last=now;
  if(document.hidden)return;
  governor(dt);
  if(!clean){bubble.style.display='none';return}
  if(++frame%2)return; /* bubble at half rate */
  var hs=window.__SHOW.state();
  _v.set(hs.hero[0],4.3,hs.hero[1]).project(camera);
  if(_v.z>1||_v.x<-1||_v.x>1||_v.y<-1||_v.y>1){bubble.style.display='none';return}
  bubble.style.display='block';
  bubble.style.transform='translate3d('+
    Math.max(110,Math.min(innerWidth-110,(_v.x*0.5+0.5)*innerWidth))+'px,'+
    ((-_v.y*0.5+0.5)*innerHeight)+'px,0) translate(-50%,-100%)';
}
requestAnimationFrame(tick);

window.__CLEAN={state:function(){return{clean:clean,
  drawCalls:window.__drawCalls||null,fps:lastFps,prLevel:prLevel,
  pixelRatio:renderer.getPixelRatio(),
  castReady:window.__PROTO?window.__PROTO.state().castReady:null,
  hiddenCount:hidden.length}},
  setClean:setClean};
});
})();
