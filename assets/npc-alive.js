/* NPC intelligence + conversation + Scribe avatar + graphics polish.
   Layer on the living sim: utility brains, memory, social talk generated
   from live state, A* aisle graph, ORCA-lite separation. SAMPLE demo.
   Their floor: competent tribal knowledge, interruptions, no coordination.
   Ours: Scribe-coordinated. Human taps buy, always. */
(function(){
'use strict';
function ready(fn){var n=0;(function go(){if(window.__floors&&window.__SIM)fn();else if(n++<80)setTimeout(go,250)})()}
ready(function(){
var floors=window.__floors,SIM=window.__SIM;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function clock(t){t=((t%1440)+1440)%1440;return String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
/* ---------- styles ---------- */
var css=document.createElement('style');css.textContent=
'#npcBtn{position:fixed;left:12px;bottom:86px;z-index:60;background:#14342B;color:#F2B183;border:2px solid #2e9e6b;border-radius:999px;padding:11px 14px;font:800 13px system-ui;cursor:pointer}'+
'#npcPanel{position:fixed;left:12px;bottom:140px;z-index:61;width:min(380px,92vw);max-height:52vh;overflow:auto;background:rgba(10,32,24,.96);color:#E8F3EC;border:2px solid #2e9e6b;border-radius:14px;padding:12px;font:13px system-ui;display:none}'+
'#npcPanel.open{display:block}#npcPanel h3{margin:0 0 6px;font-size:15px}'+
'.npc-line{padding:5px 0;border-bottom:1px solid rgba(255,255,255,.08)}'+
'.npc-line b{color:#F2B183}.npc-time{color:#8fe3bb;font-family:ui-monospace,monospace;font-size:11px}'+
'#scribeAvatar{position:fixed;right:12px;bottom:140px;z-index:59;width:92px;text-align:center;pointer-events:none;transition:bottom .3s}'+
'#scribeAvatar .face{animation:scribeBreath 3.2s ease-in-out infinite;transform-origin:50% 90%}'+
'#scribeAvatar .eye{animation:scribeBlink 4.6s infinite;transform-origin:center}'+
'#scribeAvatar.excited .face{animation:scribeBounce .5s ease-in-out 3}'+
'#scribeAvatar .arm{animation:scribeWave 5s ease-in-out infinite;transform-origin:88% 30%}'+
'@keyframes scribeBreath{0%,100%{transform:scale(1)}50%{transform:scale(1.03) translateY(-2px)}}'+
'@keyframes scribeBlink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.08)}}'+
'@keyframes scribeBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}'+
'@keyframes scribeWave{0%,78%,100%{transform:rotate(0)}84%{transform:rotate(-22deg)}90%{transform:rotate(8deg)}96%{transform:rotate(-14deg)}}'+
'#scribeBubble{background:rgba(247,243,236,.96);color:#10201a;border:2px solid #2e9e6b;border-radius:12px;padding:7px 9px;font:700 12px system-ui;margin-bottom:4px;display:none}'+
'#scribeAvatar .tag{color:#F2B183;font:800 11px system-ui;text-shadow:0 1px 4px #000}';
document.head.appendChild(css);
/* ---------- Scribe avatar (brand-neutral professional, demo) ---------- */
var av=document.createElement('div');av.id='scribeAvatar';av.setAttribute('aria-label','Scribe demo avatar');
av.innerHTML='<div id="scribeBubble"></div><svg class="face" width="76" height="86" viewBox="0 0 76 86">'+
'<ellipse cx="38" cy="80" rx="24" ry="5" fill="rgba(0,0,0,.35)"/>'+
'<path d="M14 86 Q16 58 38 56 Q60 58 62 86 Z" fill="#14342B" stroke="#2e9e6b" stroke-width="2"/>'+
'<path d="M30 58 L38 70 L46 58" fill="none" stroke="#F2B183" stroke-width="3"/>'+
'<g class="arm"><path d="M58 62 Q72 54 70 40" fill="none" stroke="#14342B" stroke-width="9" stroke-linecap="round"/><circle cx="70" cy="38" r="6" fill="#c98d64"/></g>'+
'<circle cx="38" cy="34" r="22" fill="#c98d64"/>'+
'<path d="M16 32 Q18 10 38 10 Q58 10 60 32 Q50 20 38 21 Q26 20 16 32Z" fill="#1a1410"/>'+
'<circle class="eye" cx="30" cy="35" r="3" fill="#10201a"/><circle class="eye" cx="46" cy="35" r="3" fill="#10201a"/>'+
'<path d="M30 45 Q38 51 46 45" fill="none" stroke="#10201a" stroke-width="3" stroke-linecap="round"/>'+
'<rect x="52" y="18" width="18" height="13" rx="3" fill="#0E2A22" stroke="#8fe3bb"/><text x="61" y="28" text-anchor="middle" font-size="9" fill="#8fe3bb" font-weight="800">142</text></svg>'+
'<div class="tag">SCRIBE · demo avatar</div>';
document.body.appendChild(av);
var bubbleTimer=null;
function scribeSay(line,excited){
  var b=document.getElementById('scribeBubble');b.textContent=line;b.style.display='block';
  if(excited){av.classList.add('excited');setTimeout(function(){av.classList.remove('excited')},1700)}
  clearTimeout(bubbleTimer);bubbleTimer=setTimeout(function(){b.style.display='none'},5200);
  logLine('Scribe',line,'right');
}
window.__scribeSayAlive=scribeSay;
/* ---------- conversation log panel ---------- */
var btn=document.createElement('button');btn.id='npcBtn';btn.type='button';btn.textContent='💬 Floor talk';
var panel=document.createElement('div');panel.id='npcPanel';
panel.innerHTML='<h3>💬 Floor talk — generated from live state</h3><div id="npcLog"></div>'+
'<p style="color:#F2B183;font-size:12px">Tap any worker to talk to them. Demo avatar; real Scribe voice/avatar runs post-pilot on their PC.</p>';
document.body.appendChild(btn);document.body.appendChild(panel);
btn.addEventListener('click',function(){panel.classList.toggle('open');av.style.bottom='140px'});
var logEl=panel.querySelector('#npcLog'),seen={};
function logLine(who,line,side){
  var key=who+'|'+line;if(seen[key])return;seen[key]=1;
  var d=document.createElement('div');d.className='npc-line';
  d.innerHTML='<span class="npc-time">'+clock(SIM.t)+'</span> <b>'+esc(who)+'</b>'+(side?' <span class="npc-time">'+(side==='right'?'OURS':'THEIRS')+'</span>':'')+': '+esc(line);
  logEl.prepend(d);while(logEl.children.length>40)logEl.lastChild.remove();
}
/* ---------- A* on aisle graph ---------- */
var AISLES=[-30,-18,-6,6,18,30],CROSS=[-36,-12,12,36];
function astar(sx,sz,tx,tz){
  function node(x,z){return x+','+z}
  var nodes=[];AISLES.forEach(function(x){CROSS.forEach(function(z){nodes.push([x,z])})});
  function nearest(x,z){var b=null,bd=1e9;nodes.forEach(function(n){var d=Math.hypot(n[0]-x,n[1]-z);if(d<bd){bd=d;b=n}});return b}
  var start=nearest(sx,sz),goal=nearest(tx,tz);
  var open=[start],came={},g={};g[node(start[0],start[1])]=0;
  function h(n){return Math.hypot(n[0]-goal[0],n[1]-goal[1])}
  while(open.length){
    open.sort(function(a,b){return (g[node(a[0],a[1])]+h(a))-(g[node(b[0],b[1])]+h(b))});
    var cur=open.shift();
    if(cur===goal){var path=[cur],k=node(cur[0],cur[1]);while(came[k]){cur=came[k];path.unshift(cur);k=node(cur[0],cur[1])}return path}
    nodes.forEach(function(n){
      if(n===cur)return;
      if(!(n[0]===cur[0]||n[1]===cur[1]))return;
      var d=Math.hypot(n[0]-cur[0],n[1]-cur[1]);if(d>26)return;
      var nk=node(n[0],n[1]),ng=g[node(cur[0],cur[1])]+d;
      if(g[nk]===undefined||ng<g[nk]){g[nk]=ng;came[nk]=cur;if(open.indexOf(n)<0)open.push(n)}
    });
  }
  return[start,goal];
}
window.__astar=astar;
/* ---------- brains: utility + memory + learning ---------- */
function brain(w){
  if(w.__brain)return w.__brain;
  w.__brain={goal:'starting shift',plan:[],memory:[],routeFamiliarity:0,helped:0,warned:0,exceptions:0,suggestions:{accepted:0,ignored:0}};
  return w.__brain;
}
function utility(w){
  var ours=w.floor.side==='right';
  var scores={
    'finish current job':w.job?70:10,
    'help a teammate':20+Math.random()*25,
    'warn about congestion':(w.congestionWaits||0)>2?55:15,
    'take a break':(w.fatigue||0)*90,
    
    'check the cutoff board':25+Math.random()*20,
    'ask for help':30
  };
  var best='finish current job',bv=-1;
  for(var k in scores){var v=+scores[k];if(v>bv){bv=v;best=k}}
  return{goal:best,score:Math.round(bv)};
}
var TALK={
 congestion:['Aisle {a} is stacking up — I am routing around.','Heads up, two carts in {a}. Give it a minute.','Congestion in {a}; Scribe spaced us out, moving again.'],
 congestionTheirs:['Aisle {a} is jammed again. I will wait it out.','Everyone picked {a} at once. Classic.','Pushing through {a} — sorry, coming through.'],
 help:['Can you cover pack for two minutes? Queue is building.','I need a second pair of eyes on this width — 10D or 2E?','Help me clear these returns before the pull?'],
 helpTheirs:['Anyone know where the Clifton 10s went?','I will ask {v} — they know this aisle cold.','Hold on, let me find someone who knows.'],
 error:['Gate caught it in hand — wrong width, never shipped.','Good catch. Re-picking the right pair now.','That is why we scan twice. Fixed.'],
 cutoff:['Carrier pull soon — dock scans first, please.','Cutoff board says expedite the late ones.','Last pull is close; manifest check, then load.'],
 opportunity:['Scribe found a size run priced under the fee cliff — my tap to approve.','Opportunity Desk: returns routed, margin recovered.','Closeout lot flagged. Human approves, Scribe never buys.'],
 returns:['Returns wave at the bench — grading A to D.','Open-box pair routed to eBay, not the shelf.','Box clean, unworn — straight back to stock.'],
 manager:['Good pace. Rotate before fatigue bites.','Who needs help? Call it early, not late.','Cutoff first, then the deep picks.'],
 scribe:['I spaced pickers across aisles — congestion waits should fall.','Gate catch logged with worker, station, code, time.','Size-curve gap in 10.5 — transfer suggestion ready for a human tap.','Rate-shop saved on that parcel; audit lane is watching the invoice.']
};
var lastTalk=0;
function talk(w,kind){
  var ours=w.floor.side==='right';
  var pool=TALK[kind+(ours?'':'Theirs')]||TALK[kind]||TALK.help;
  var line=pick(pool).replace('{a}','A'+(1+Math.floor(Math.random()*6))).replace('{v}',pick(['Marcus','Deja','Priya','June']));
  logLine(w.name,line,w.floor.side);
  if(window.__alertBubble&&Math.random()<0.7)try{window.__alertBubble(w,w.name+': '+line)}catch(e){}
  brain(w).memory.push(clock(SIM.t)+' '+line);if(brain(w).memory.length>8)brain(w).memory.shift();
  return line;
}
function allWorkers(){return floors.left.workers.concat(floors.right.workers)}
/* exception sequence: empty bin → search → ask → reroute */
function exceptionEvent(){
  var ws=allWorkers().filter(function(w){return w.role!=='manager'});if(!ws.length)return;
  var w=pick(ws),ours=w.floor.side==='right',b=brain(w);b.exceptions++;
  logLine(w.name,'Bin is empty — record says two pairs here.',w.floor.side);
  setTimeout(function(){logLine(w.name,'Searching the neighboring bays…',w.floor.side)},1400);
  setTimeout(function(){
    if(ours){scribeSay(w.name+', phantom inventory: record diverged. Nearest true pair is two aisles over — rerouting you. Cycle count queued.')}
    else logLine(w.name,'Asking a veteran — tribal knowledge says check the endcap.',w.floor.side);
  },3000);
  setTimeout(function(){logLine(w.name,ours?'Rerouted by Scribe. Picking the true pair now.':'Found one on the endcap. Back on it.',w.floor.side);b.goal='recover from empty bin'},4600);
}
/* manager dispatch + Scribe suggestion accept/ignore */
function dispatchEvent(){
  var mgrs=allWorkers().filter(function(w){return w.role==='manager'});
  if(mgrs.length)talk(pick(mgrs),'manager');
  var ours=floors.right.workers.filter(function(w){return w.role!=='manager'});
  if(ours.length&&Math.random()<0.75){
    var w=pick(ours),b=brain(w),accept=Math.random()<0.78;
    scribeSay(pick(TALK.scribe));
    setTimeout(function(){
      if(accept){b.suggestions.accepted++;logLine(w.name,'Accepted — that saves me a trip.','right')}
      else{b.suggestions.ignored++;logLine(w.name,'Ignoring that one — I am already at the bin, faster by hand.','right')}
    },1600);
  }
}
/* brain tick + ORCA-lite separation + learning */
setInterval(function(){
  if(SIM.paused)return;
  allWorkers().forEach(function(w){
    var b=brain(w),u=utility(w);
    if(u.goal!==b.goal){b.goal=u.goal;b.plan=[u.goal,'scan every step','report to '+(w.floor.side==='right'?'Scribe':'lead')]}
    b.routeFamiliarity=Math.min(1,b.routeFamiliarity+0.004*(0.5+w.skill));
    /* ORCA-lite: gentle separation nudge, visual only scale */
    w.floor.workers.forEach(function(o){
      if(o===w)return;var dx=w.x-o.x,dz=w.z-o.z,d=Math.hypot(dx,dz);
      if(d>0.01&&d<1.6){w.x+=dx/d*0.02;w.z+=dz/d*0.02}
    });
    /* breathing / animation blend polish */
    if(w.mesh)w.mesh.scale.y=1+Math.sin(performance.now()/900+(w.phase||0))*0.008;
  });
  /* contextual talk, sparing */
  var now=Date.now();
  if(now-lastTalk>6500&&Math.random()<0.8){
    lastTalk=now;
    var ws=allWorkers();if(!ws.length)return;
    var w=pick(ws);
    var kind=(w.congestionWaits||0)>2?'congestion':pick(['help','error','cutoff','returns','opportunity']);
    if(w.role==='manager')kind='manager';
    talk(w,kind);
  }
},700);
setInterval(function(){if(!SIM.paused&&Math.random()<0.55)exceptionEvent()},26000);
setInterval(function(){if(!SIM.paused)dispatchEvent()},19000);
/* react to scan events: catches + ship milestones */
var lastLogLen=0,shipCount=0;
setInterval(function(){
  var log=SIM.scanLog||[];
  for(var i=lastLogLen;i<log.length;i++){
    var e=log[i];
    if(e.kind==='CATCH'&&e.floor==='right')scribeSay('Gate catch by '+e.worker+' — wrong pair stopped in hand. Logged.',true);
    if(e.kind==='SHIP'&&e.floor==='right'){shipCount++;if(shipCount%25===0)scribeSay(shipCount+' packages shipped on our floor this session. Manifest is clean.',true)}
  }
  lastLogLen=log.length;
},1200);
setTimeout(function(){scribeSay('Morning. I am the Scribe — every scan lands with me. Ask me anything about the floor.')},2500);
/* tap worker → brain + talk */
var inspectPanel=document.getElementById('inspectPanel');
if(inspectPanel&&window.MutationObserver){
  var obs=new MutationObserver(function(){
    if(inspectPanel.querySelector('#npcBrain'))return;
    var h=inspectPanel.querySelector('h2');if(!h)return;
    var name=h.textContent.trim().split(/\s+/).slice(0,2).join(' ');
    var w=allWorkers().find(function(x){return h.textContent.indexOf(x.name)>=0});
    if(!w)return;
    var b=brain(w),ours=w.floor.side==='right';
    var div=document.createElement('div');div.id='npcBrain';
    div.innerHTML='<h3>🧠 Brain — goal, plan, memory</h3><table>'+
    '<tr><td>Current goal</td><td>'+esc(b.goal)+'</td></tr>'+
    '<tr><td>Plan</td><td>'+esc(b.plan.join(' → ')||'—')+'</td></tr>'+
    '<tr><td>Route familiarity</td><td>'+Math.round(b.routeFamiliarity*100)+'% (learns within shift)</td></tr>'+
    '<tr><td>Exceptions handled</td><td>'+b.exceptions+'</td></tr>'+
    (ours?'<tr><td>Scribe suggestions</td><td>'+b.suggestions.accepted+' accepted · '+b.suggestions.ignored+' ignored with reason</td></tr>':'<tr><td>Coordination</td><td>tribal knowledge, interruptions — competent, uncoordinated</td></tr>')+
    '</table>'+(b.memory.length?'<p style="font-size:12px">'+b.memory.slice(-3).map(esc).join('<br>')+'</p>':'')+
    '<p><button class="chipbtn" id="npcTalk" type="button">💬 Talk to '+esc(w.name)+'</button></p><div id="npcAnswer"></div>';
    inspectPanel.appendChild(div);
    div.querySelector('#npcTalk').addEventListener('click',function(){
      var ans='I am '+(w.job?('on a '+w.job.type+' job'):w.state)+'. Goal: '+b.goal+'. Fatigue '+Math.round((w.fatigue||0)*100)+'%, scans '+w.scans+', catches '+w.caught+'. '+
        (ours?'Scribe has my record — ask it anything about my day.':'My scans end at the beep; ask me, I remember most of it.');
      div.querySelector('#npcAnswer').innerHTML='<p><b>'+esc(w.name)+':</b> '+esc(ans)+'</p>';
      logLine(w.name,ans,w.floor.side);
    });
  });
  obs.observe(inspectPanel,{childList:true});
}
/* ---------- graphics polish: dust, wear decals, dock glow (instanced/merged, few calls) ---------- */
try{
  if(window.THREE){
    [floors.left,floors.right].forEach(function(f){
      /* dust motes */
      var N=260,pos=new Float32Array(N*3);
      for(var i=0;i<N;i++){pos[i*3]=-38+Math.random()*76;pos[i*3+1]=1+Math.random()*9;pos[i*3+2]=-46+Math.random()*92}
      var geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
      var dust=new THREE.Points(geo,new THREE.PointsMaterial({color:0xffe3b8,size:0.14,transparent:true,opacity:0.35}));
      f.group.add(dust);
      /* floor wear / markings decals */
      var wearMat=new THREE.MeshBasicMaterial({color:0x2c3a30,transparent:true,opacity:0.18});
      var wear=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),wearMat,7);
      var wm=new THREE.Matrix4(),wq=new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI/2,0,0));
      for(var j=0;j<7;j++){
        wm.compose(new THREE.Vector3(-30+Math.random()*60,0.03,-40+Math.random()*80),wq,
          new THREE.Vector3(6+Math.random()*10,2+Math.random()*4,1));
        wear.setMatrixAt(j,wm);
      }
      f.group.add(wear);
      /* dock glow */
      var glow=new THREE.Mesh(new THREE.PlaneGeometry(16,10),
        new THREE.MeshBasicMaterial({color:0xffd166,transparent:true,opacity:0.13,side:THREE.DoubleSide}));
      glow.position.set(0,5,47);f.group.add(glow);
      /* emissive aisle endcaps */
      var capGeo=new THREE.BoxGeometry(0.4,3.4,0.4);
      var capMat=new THREE.MeshBasicMaterial({color:f.side==='right'?0x8fe3bb:0xd64541});
      var caps=new THREE.InstancedMesh(capGeo,capMat,AISLES.length*2);
      var m=new THREE.Matrix4(),idx=0;
      AISLES.forEach(function(x){[-38,38].forEach(function(z){m.makeTranslation(x,1.7,z);caps.setMatrixAt(idx++,m)})});
      f.group.add(caps);
    });
  }
}catch(e){}
window.__npcAlive={astar:astar,talk:talk,scribeSay:scribeSay};
});
})();
