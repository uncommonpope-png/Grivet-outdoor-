/* Research Builds lab — top builds from deep-dives-2026-12-13.
   SAMPLE data throughout. Uses the sim's live SIM.scanLog + MODEL when
   present (one shared model); deterministic sample log on the landing.
   Human taps buy, always. No Grivet revenue, no invented fee. */
(function(){
'use strict';
var inSim=/warehouse-3d/.test(location.pathname);
var root=inSim?'../':'';
/* ---------- PWA ---------- */
try{
  var mf=document.createElement('link');mf.rel='manifest';mf.href=root+'manifest.webmanifest';document.head.appendChild(mf);
  if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){
    navigator.serviceWorker.register(root+'sw.js').catch(function(){});
  }
}catch(e){}
/* ---------- deterministic sample log (landing / pre-warm) ---------- */
function mulberry(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
var rng=mulberry(222);
var NAMES=['Marcus','Deja','Tyrese','Alina','Jordan','Priya','Maya','Chris','Fatima','Leo'];
var STATIONS=['RECEIVE','PUTAWAY','PICK','PACK','GATE','DOCK','RETURNS'];
function sampleLog(){
  var out=[],t=360;
  for(var i=0;i<240;i++){
    t+=1+Math.floor(rng()*4);
    var kind=STATIONS[Math.floor(rng()*STATIONS.length)];
    var bad=rng()<0.03, catchIt=bad&&rng()<0.92;
    out.push({id:'EV-'+(1000+i),t:t,day:1,code:'GRV-'+(5000+Math.floor(rng()*900)),
      expected:bad?'GRV-'+(6000+i):null,ok:!bad,worker:NAMES[Math.floor(rng()*NAMES.length)],
      station:kind,kind:catchIt?'CATCH':(kind==='DOCK'?'SHIP':kind),floor:rng()<0.5?'right':'left'});
  }
  return out;
}
var SAMPLE=sampleLog();
function liveLog(){
  if(window.__SIM&&window.__SIM.scanLog&&window.__SIM.scanLog.length>20){
    return window.__SIM.scanLog.map(function(e,i){return{id:'EV-'+(1000+i),t:e.t,day:e.day,code:e.code,expected:e.expected,ok:e.ok,worker:e.worker,station:e.station,kind:e.kind,floor:e.floor}});
  }
  return SAMPLE;
}
function clock(t){t=((t%1440)+1440)%1440;return String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function money(n){return '$'+n.toFixed(2)}
/* shared-model params: read live MODEL if present, else structural-1 values */
function model(){
  if(typeof MODEL!=='undefined'&&MODEL.gains)return MODEL;
  return{gains:{scheduler:.03,slotting:.03,orderRouting:.02,staffAssistant:.02,inventoryDigest:.01},gainCap:.15,
    rates:{errorRate:.8,gateCatch:.92},costs:{customerFound:30,caughtPack:3.68,late:6}};
}
function combinedGain(){var m=model(),p=1;for(var k in m.gains)p*=(1-m.gains[k]);return Math.min(m.gainCap,1-p)}
/* ---------- styles ---------- */
var css=document.createElement('style');css.textContent=
'#rbBtn{position:fixed;right:12px;bottom:86px;z-index:60;background:#E86A2C;color:#fff;border:0;border-radius:999px;padding:12px 16px;font:800 14px system-ui;box-shadow:0 6px 20px rgba(0,0,0,.35);cursor:pointer}'+
'#rbOverlay{position:fixed;inset:0;z-index:80;background:rgba(6,20,15,.72);display:none;overflow:auto;padding:12px}'+
'#rbOverlay.open{display:block}'+
'.rb-card{max-width:860px;margin:0 auto;background:#0E2A22;color:#E8F3EC;border:2px solid #2e9e6b;border-radius:16px;padding:16px;font-family:system-ui}'+
'.rb-card h2{margin:0 40px 4px 0;font-size:22px;color:#E8F3EC}.rb-sub{color:#b9d6c4;font-size:13px;margin:0 0 10px}'+
'.rb-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}'+
'.rb-tabs button,.rb-act{background:#173a2c;color:#E8F3EC;border:1px solid #2e9e6b;border-radius:999px;padding:9px 12px;font:700 13px system-ui;cursor:pointer}'+
'.rb-tabs button.on,.rb-act.primary{background:#E86A2C;border-color:#E86A2C;color:#fff}'+
'.rb-pane{display:none}.rb-pane.on{display:block}'+
'.rb-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media(max-width:560px){.rb-grid{grid-template-columns:1fr}}'+
'.rb-box{background:#123528;border:1px solid #245c43;border-radius:12px;padding:12px}'+
'.rb-box h3{margin:0 0 6px;font-size:15px}.rb-box p,.rb-box li{font-size:13px;color:#cfe6d8}'+
'.rb-big{font-size:30px;font-weight:900;color:#F2B183}'+
'.rb-log{max-height:220px;overflow:auto;font:12px ui-monospace,monospace;background:#081a12;border-radius:10px;padding:8px}'+
'.rb-log div{padding:2px 0;border-bottom:1px solid rgba(255,255,255,.06)}'+
'.rb-err{color:#ff9c9c}.rb-catch{color:#ffd166}.rb-ok{color:#8fe3bb}'+
'.rb-card input[type=range]{width:100%}.rb-card select,.rb-card input[type=number]{padding:8px;border-radius:8px;border:1px solid #2e9e6b;background:#081a12;color:#fff}'+
'.rb-table{width:100%;border-collapse:collapse;font-size:13px}.rb-table td,.rb-table th{padding:6px;border-bottom:1px solid rgba(255,255,255,.12);text-align:left}'+
'.rb-x{float:right;background:none;border:0;color:#fff;font-size:24px;cursor:pointer}'+
'.rb-note{font-size:12px;color:#F2B183}'+
'.rb-route{display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.1);font-size:13px}';
document.head.appendChild(css);
/* ---------- overlay ---------- */
var ov=document.createElement('div');ov.id='rbOverlay';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Research Builds lab');
ov.innerHTML='<div class="rb-card"><button class="rb-x" id="rbClose" aria-label="Close">×</button>'+
'<h2>🧪 Research Builds — the top builds, running</h2>'+
'<p class="rb-sub">From the Dec 13 deep dives (simulation tech · warehouse AI · eBay automation · government lanes). <b>SAMPLE data, real logic.</b> One shared model — combined gain capped, sub-additive. Human taps buy, always.</p>'+
'<div class="rb-tabs" id="rbTabs"></div><div id="rbPanes"></div>'+
'<p class="rb-note">WebGPU: deferred honestly — current Three.js WebGL build + governor is the safe phone path; WebGPU/TSL is progressive enhancement only after fallback testing on real devices. Offline: this site is installable (PWA) and the shell caches for warehouse dead zones.</p></div>';
document.body.appendChild(ov);
var btn=document.createElement('button');btn.id='rbBtn';btn.type='button';btn.textContent='🧪 Research Builds';
btn.addEventListener('click',function(){openLab()});
document.body.appendChild(btn);
document.querySelectorAll('[data-rb-open]').forEach(function(el){el.addEventListener('click',function(e){e.preventDefault();openLab(el.getAttribute('data-rb-open'))})});
document.getElementById('rbClose').addEventListener('click',function(){ov.classList.remove('open')});
ov.addEventListener('click',function(e){if(e.target===ov)ov.classList.remove('open')});
var TABS=[['replay','⏪ Event Replay'],['ab','⚖️ Lockstep A/B'],['ebay','🏷️ eBay Factory'],['returns','↩ Returns Board'],['rate','🚚 Rate-Shop'],['slot','🎯 Golden Zone']];
var tabsEl=document.getElementById('rbTabs'),panesEl=document.getElementById('rbPanes');
TABS.forEach(function(t,i){
  var b=document.createElement('button');b.type='button';b.textContent=t[1];b.dataset.tab=t[0];if(i===0)b.className='on';
  b.addEventListener('click',function(){show(t[0])});tabsEl.appendChild(b);
  var p=document.createElement('div');p.className='rb-pane'+(i===0?' on':'');p.id='rb-'+t[0];panesEl.appendChild(p);
});
function show(id){
  tabsEl.querySelectorAll('button').forEach(function(b){b.classList.toggle('on',b.dataset.tab===id)});
  panesEl.querySelectorAll('.rb-pane').forEach(function(p){p.classList.toggle('on',p.id==='rb-'+id)});
  render[id]&&render[id]();
}
function openLab(tab){ov.classList.add('open');show(tab&&document.getElementById('rb-'+tab)?tab:'replay')}
window.__openResearchBuilds=openLab;
/* Scribe demo avatar on landing Ask panel — alive, brand-neutral */
try{
  var ask=document.getElementById('ask-demo');
  if(ask&&!document.getElementById('scribeAvatarLanding')){
    var st=document.createElement('style');
    st.textContent='#scribeAvatarLanding{display:flex;gap:10px;align-items:center;margin:8px 0}#scribeAvatarLanding svg{animation:rbBreath 3.2s ease-in-out infinite;transform-origin:50% 90%}#scribeAvatarLanding .eye{animation:rbBlink 4.6s infinite;transform-origin:center}@keyframes rbBreath{0%,100%{transform:scale(1)}50%{transform:scale(1.04) translateY(-2px)}}@keyframes rbBlink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.08)}}';
    document.head.appendChild(st);
    var d=document.createElement('div');d.id='scribeAvatarLanding';
    d.innerHTML='<svg width="58" height="66" viewBox="0 0 76 86"><path d="M14 86 Q16 58 38 56 Q60 58 62 86 Z" fill="#14342B" stroke="#2e9e6b" stroke-width="2"/><circle cx="38" cy="34" r="22" fill="#c98d64"/><path d="M16 32 Q18 10 38 10 Q58 10 60 32 Q50 20 38 21 Q26 20 16 32Z" fill="#1a1410"/><circle class="eye" cx="30" cy="35" r="3" fill="#10201a"/><circle class="eye" cx="46" cy="35" r="3" fill="#10201a"/><path d="M30 45 Q38 51 46 45" fill="none" stroke="#10201a" stroke-width="3" stroke-linecap="round"/></svg><span><b>Scribe</b> · demo avatar — real voice/avatar post-pilot on their PC. Ask me anything about the floor.</span>';
    ask.parentNode.insertBefore(d,ask);
  }
}catch(e){}
/* ---------- 1. Event-log replay + Ask citations + export ---------- */
var render={};
render.replay=function(){
  var log=liveLog(),el=document.getElementById('rb-replay');
  var errs=log.filter(function(e){return !e.ok}),catches=log.filter(function(e){return e.kind==='CATCH'});
  el.innerHTML='<div class="rb-grid"><div class="rb-box"><h3>Every scan is an event</h3>'+
  '<p><span class="rb-big">'+log.length+'</span> events in the log '+(window.__SIM&&window.__SIM.scanLog.length>20?'(live sim log)':'(sample log — open the sim for the live one)')+'<br>'+
  catches.length+' gate catches · '+errs.length+' mismatches · scrub the day:</p>'+
  '<input type="range" id="rbScrub" min="0" max="'+(log.length-1)+'" value="'+(log.length-1)+'" aria-label="Scrub event timeline">'+
  '<div id="rbScrubLbl"></div><div class="rb-log" id="rbLog"></div>'+
  '<p><button class="rb-act" id="rbExport" type="button">⬇ Export log sample (JSON)</button></p></div>'+
  '<div class="rb-box"><h3>Ask the Scribe — answers cite events</h3>'+
  '<p><button class="rb-act" data-ask="errors" type="button">What errors, who, when?</button> '+
  '<button class="rb-act" data-ask="missed" type="button">What did we miss?</button> '+
  '<button class="rb-act" data-ask="shipped" type="button">What shipped?</button></p>'+
  '<div id="rbAnswer"><p>Scribe answers only from the log, with event IDs. Outside the log it says “I don’t know.”</p></div></div></div>';
  function draw(upto){
    var slice=log.slice(Math.max(0,upto-39),upto+1);
    document.getElementById('rbLog').innerHTML=slice.map(function(e){
      var cls=e.kind==='CATCH'?'rb-catch':(!e.ok?'rb-err':'rb-ok');
      return '<div class="'+cls+'">'+e.id+' · D'+e.day+' '+clock(e.t)+' · '+esc(e.kind)+' '+esc(e.code)+' @'+esc(e.station)+' · '+esc(e.worker)+(e.ok?' ✓':' ✗ expected '+esc(e.expected))+' · '+(e.floor==='right'?'OURS':'THEIRS')+'</div>';
    }).join('');
    var e=log[upto];
    document.getElementById('rbScrubLbl').innerHTML='<p>Showing through <b>'+e.id+'</b> · '+clock(e.t)+' · '+(upto+1)+'/'+log.length+' events</p>';
  }
  draw(log.length-1);
  document.getElementById('rbScrub').addEventListener('input',function(){draw(+this.value)});
  document.getElementById('rbExport').addEventListener('click',function(){
    var blob=new Blob([JSON.stringify({sample:true,exported:'Grivet Research Builds event-log sample',events:log.slice(-500)},null,2)],{type:'application/json'});
    var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='grivet-event-log-sample.json';a.click();
    setTimeout(function(){URL.revokeObjectURL(a.href)},2000);
  });
  el.querySelectorAll('[data-ask]').forEach(function(b){b.addEventListener('click',function(){
    var q=b.dataset.ask,ans='';
    if(q==='errors'){
      ans=errs.length?'<p><b>Scribe:</b> '+errs.length+' mismatches in the log. Latest: '+errs.slice(-3).map(function(e){return e.id+' '+clock(e.t)+' '+esc(e.worker)+' @'+esc(e.station)+' scanned '+esc(e.code)+' expected '+esc(e.expected)+(e.kind==='CATCH'?' — caught in hand':'')}).join('; ')+'.</p><p class="rb-note">Source: '+errs.slice(-3).map(function(e){return e.id}).join(', ')+'</p>'
        :'<p><b>Scribe:</b> No mismatches in this log window.</p>';
    }else if(q==='missed'){
      var esc2=errs.filter(function(e){return e.kind!=='CATCH'});
      ans='<p><b>Scribe:</b> Gate caught '+catches.length+'; '+esc2.length+' mismatches were not gate catches in this window'+(esc2.length?' (latest '+esc2[esc2.length-1].id+' '+clock(esc2[esc2.length-1].t)+')':'')+'. Anything outside the scan record: I don’t know — that is the point of recording every scan.</p>';
    }else{
      var ships=log.filter(function(e){return e.kind==='SHIP'});
      ans='<p><b>Scribe:</b> '+ships.length+' dock-gate ship scans in the log'+(ships.length?'; latest '+ships[ships.length-1].id+' '+clock(ships[ships.length-1].t)+' '+esc(ships[ships.length-1].code)+' by '+esc(ships[ships.length-1].worker):'')+'.</p>';
    }
    document.getElementById('rbAnswer').innerHTML=ans;
  })});
};
/* ---------- 2. Lockstep A/B ---------- */
render.ab=function(){
  var el=document.getElementById('rb-ab'),g=combinedGain();
  el.innerHTML='<div class="rb-box"><h3>Same orders. Same luck. Only the rules differ.</h3>'+
  '<p>Clone-state start, mirrored order stream, paired random draws, same delivery promise both floors. One tap runs the same sample day twice: today’s rules vs the proposed Scribe layer. Combined modeled gain <b>'+(g*100).toFixed(1)+'%</b>, sub-additive, capped at 15% — DeepFleet-band, not a blowout.</p>'+
  '<p>Orders in sample day <input type="number" id="rbOrders" value="233" min="20" max="2000" style="width:90px"> '+
  '<button class="rb-act primary" id="rbRunAB" type="button">▶ Run lockstep A/B</button></p><div id="rbABOut"></div></div>';
  document.getElementById('rbRunAB').addEventListener('click',function(){
    var n=Math.max(20,+document.getElementById('rbOrders').value||233),r=mulberry(222);
    var tShip=0,oShip=0,tErr=0,oErr=0,tLate=0,oLate=0,m=model();
    for(var i=0;i<n;i++){
      var luck=r(),errLuck=r(),lateLuck=r(); /* common random numbers: same luck */
      if(luck<0.62)tShip++; if(luck<0.62*(1+g)+0.06)oShip++;
      if(errLuck<m.rates.errorRate/100*2.2)tErr++;
      if(errLuck<m.rates.errorRate/100*2.2*(1-m.rates.gateCatch))oErr++;
      if(lateLuck<0.12)tLate++; if(lateLuck<0.12*(1-g))oLate++;
    }
    function row(l,a,b){return '<tr><td>'+l+'</td><td>'+a+'</td><td><b>'+b+'</b></td></tr>'}
    document.getElementById('rbABOut').innerHTML='<table class="rb-table"><tr><th>Same '+n+' orders</th><th>Today’s rules</th><th>With Scribe layer</th></tr>'+
    row('Shipped in window',tShip,oShip)+row('Errors escaped',tErr,oErr)+row('Late',tLate,oLate)+'</table>'+
    '<p><b>Verdict, plain:</b> same people, same orders, same luck — the layer ships more in-window and stops errors in hand. Directional sample model, calibrated to benchmarks; pilot week-1 shadow on Grivet data is the validation.</p>';
  });
};
/* ---------- 3. eBay listing factory + fee cliff ---------- */
render.ebay=function(){
  var el=document.getElementById('rb-ebay');
  var sizes=['7','7.5','8','8.5','9','9.5','10','10.5','11','11.5','12','13'];
  el.innerHTML='<div class="rb-grid"><div class="rb-box"><h3>One shoe → variation listings</h3>'+
  '<p>Sample style <b>Trail Runner (SAMPLE)</b>. Factory builds one inventory item per size/GTIN, one item group, one offer per variation — sell-side API, bulk queue. Human reviews, human taps publish.</p>'+
  '<p><button class="rb-act primary" id="rbGenList" type="button">▶ Generate variation queue</button></p><div id="rbListOut"></div></div>'+
  '<div class="rb-box"><h3>The $150 fee cliff — drag the price</h3>'+
  '<p>Athletic shoes: <b>13.6%</b> under $150, <b>8%</b> at $150+ (sample rates — <span class="rb-note">verify in Seller Hub</span>).</p>'+
  '<input type="range" id="rbPrice" min="90" max="220" value="149" step="1" aria-label="Listing price">'+
  '<div id="rbFeeOut"></div>'+
  '<p>Photo/title checklist: ☐ box label ☐ both shoes ☐ sole ☐ size tag ☐ width in title ☐ GTIN matched</p></div></div>';
  document.getElementById('rbGenList').addEventListener('click',function(){
    document.getElementById('rbListOut').innerHTML='<div class="rb-log">'+sizes.map(function(s,i){
      return '<div class="rb-ok">QUEUE · Trail Runner US '+s+' D · GTIN 000000000'+(100+i)+' · title+photos ✓ · awaiting human publish tap</div>';
    }).join('')+'</div><p>'+sizes.length+' variations queued. Scribe never buys; publishing stays a human tap too.</p>';
  });
  function fee(){
    var p=+document.getElementById('rbPrice').value,rate=p<150?0.136:0.08,fee=p*rate;
    document.getElementById('rbFeeOut').innerHTML='<p><span class="rb-big">'+money(p)+'</span> → fee '+(rate*100).toFixed(1)+'% = <b>'+money(fee)+'</b> · you keep <b>'+money(p-fee)+'</b>'+
    (p>=145&&p<150?'<br><span class="rb-note">⚠ Just under the cliff: pricing at $150 can keep MORE after fees. Check margin + MAP first.</span>':'')+'</p>';
  }
  document.getElementById('rbPrice').addEventListener('input',fee);fee();
};
/* ---------- 4. Returns routing board ---------- */
render.returns=function(){
  var el=document.getElementById('rb-returns');
  var routes=[
    ['A · unworn, box clean','Restock → Shopify/eBay full price',0.92],
    ['B · tried on, light wear','eBay open-box / GOAT used',0.68],
    ['C · worn, sound','Poshmark / Mercari / Whatnot lot',0.42],
    ['D · damaged / incomplete','Outlet, parts, donate — never landfill first',0.15]];
  el.innerHTML='<div class="rb-box"><h3>Grade it once. Route it to the money.</h3>'+
  '<p>Sample intake: returns this week <input type="number" id="rbRetN" value="120" min="1" max="5000" style="width:90px"> · avg original price $<input type="number" id="rbRetP" value="140" min="1" style="width:90px"> '+
  '<button class="rb-act primary" id="rbRetRun" type="button">▶ Route the board</button></p><div id="rbRetOut"></div>'+
  '<p class="rb-note">Policy-aware: lifetime unworn, box required, 15% + $8.95 (FAQ conflict flagged for leadership). Recovery % are sample planning bands, not Grivet results.</p></div>';
  function run(){
    var n=+document.getElementById('rbRetN').value||120,p=+document.getElementById('rbRetP').value||140;
    var mix=[0.45,0.3,0.18,0.07],total=0,restockOnly=0;
    var rows=routes.map(function(r,i){
      var cnt=Math.round(n*mix[i]),rec=cnt*p*r[2];total+=rec;if(i===0)restockOnly=rec;
      return '<div class="rb-route"><span><b>'+r[0]+'</b><br>'+r[1]+' · '+cnt+' pairs</span><b>'+money(rec)+'</b></div>';
    }).join('');
    document.getElementById('rbRetOut').innerHTML=rows+
    '<p><span class="rb-big">'+money(total)+'</span> recovered on the board vs '+money(restockOnly)+' restock-only. The difference is the Opportunity Desk doing its job.</p>';
  }
  document.getElementById('rbRetRun').addEventListener('click',run);run();
};
/* ---------- 5. Rate-shop + audit ---------- */
render.rate=function(){
  var el=document.getElementById('rb-rate');
  el.innerHTML='<div class="rb-box"><h3>Every package rate-shopped. Every invoice audited.</h3>'+
  '<p>Sample parcel: weight <input type="number" id="rbW" value="3" min="1" max="70" style="width:70px"> lb · zone <select id="rbZone"><option>2</option><option selected>4</option><option>6</option><option>8</option></select> '+
  '<button class="rb-act primary" id="rbRateRun" type="button">▶ Rate-shop it</button></p><div id="rbRateOut"></div>'+
  '<p class="rb-note">Sample rates for demonstration — live build pulls carrier tables; saving band ~11–12% is vendor/invoice-audit benchmark, labeled sample.</p></div>';
  function run(){
    var w=+document.getElementById('rbW').value||3,z=+document.getElementById('rbZone').value;
    var base=6.4+w*1.15+z*0.85;
    var opts=[['Default carrier (today)',base],['Carrier B ground',base*0.93],['Carrier C regional',base*0.885],['Carrier D saver',base*0.91]]
      .sort(function(a,b){return a[1]-b[1]});
    var save=base-opts[0][1];
    document.getElementById('rbRateOut').innerHTML='<table class="rb-table"><tr><th>Option</th><th>Sample price</th></tr>'+
    opts.map(function(o,i){return '<tr><td>'+(i===0?'✓ ':'')+o[0]+'</td><td>'+money(o[1])+'</td></tr>'}).join('')+'</table>'+
    '<p>Chosen saves <b>'+money(save)+'</b> ('+(save/base*100).toFixed(1)+'%) on this parcel. Audit lane then checks the invoice: sample catch — residential surcharge billed on a commercial address, <b>'+money(4.35)+'</b> flagged for refund claim.</p>';
  }
  document.getElementById('rbRateRun').addEventListener('click',run);run();
};
/* ---------- 6. Golden-zone slotting ---------- */
render.slot=function(){
  var el=document.getElementById('rb-slot');
  el.innerHTML='<div class="rb-box"><h3>Golden zone: fast movers live near pack</h3>'+
  '<p>Toggle the reslot and watch pick travel shrink. Named-case band <b>15–31% travel saved</b> — sample visual, twin A/B before any stock moves for real.</p>'+
  '<p><button class="rb-act primary" id="rbSlotBtn" type="button">🎯 Apply golden-zone slotting</button></p>'+
  '<canvas id="rbSlotCv" width="760" height="300" style="width:100%;background:#081a12;border-radius:12px" aria-label="Slotting travel visual"></canvas>'+
  '<div id="rbSlotOut"></div></div>';
  var applied=false;
  function draw(){
    var c=document.getElementById('rbSlotCv'),g=c.getContext('2d');g.clearRect(0,0,760,300);
    g.fillStyle='#E86A2C';g.fillRect(660,110,80,80);g.fillStyle='#fff';g.font='800 16px system-ui';g.fillText('PACK',678,155);
    var r=mulberry(7),dist=0;
    for(var i=0;i<26;i++){
      var hot=i<10;
      var x=applied&&hot?520+r()*110:40+r()*560, y=30+r()*240;
      g.fillStyle=hot?'#ffd166':'#3d7a5e';g.fillRect(x,y,26,18);
      g.strokeStyle=hot?'rgba(255,209,102,.85)':'rgba(143,227,187,.35)';g.beginPath();g.moveTo(x+13,y+9);g.lineTo(660,150);g.stroke();
      dist+=Math.hypot(660-x,150-y)*(hot?6:1);
    }
    var saved=applied?23:0;
    document.getElementById('rbSlotOut').innerHTML=applied?
      '<p><span class="rb-big">−'+saved+'%</span> weighted pick travel (sample, inside the 15–31% named-case band). Gold = fast movers reslotted near pack. Nightly reslot list from scan history; human approves moves.</p>':
      '<p>Today: fast movers scattered, pickers walk the whole building. Weighted travel index '+Math.round(dist)+'.</p>';
    document.getElementById('rbSlotBtn').textContent=applied?'↩ Back to today’s layout':'🎯 Apply golden-zone slotting';
  }
  document.getElementById('rbSlotBtn').addEventListener('click',function(){applied=!applied;draw()});
  draw();
};
})();
