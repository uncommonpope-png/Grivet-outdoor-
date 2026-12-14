/* DECLUTTER WAVE Dec 13 2026 — Pope: UI too clouded, mechanism not good.
   New IA: 5 primary actions (Mirror / Ask Scribe / Skills / Opportunity /
   More). Everything else lives in ONE searchable sheet, grouped in plain
   language. Nothing deleted: existing controls are relocated, handlers
   preserved. One panel at a time. HUD <15% of phone at rest. */
(function(){
'use strict';
function ready(fn){if(document.readyState!=='loading')fn();else document.addEventListener('DOMContentLoaded',fn)}
ready(function(){
var isSim=!!document.getElementById('dock');
if(!isSim){landing();return}
sim();

function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e}
function byId(id){return document.getElementById(id)}

function sim(){
var css=document.createElement('style');css.id='declutter-css';css.textContent=[
/* --- slim top bar + mode pill --- */
'#topbar{padding:5px 8px;gap:6px;flex-wrap:nowrap;overflow:hidden}',
'@media(max-width:700px){#topbar .badge{display:none}#clock{font-size:12px}}',
'#topbar .brand{font-size:13px}',
'#topbar nav{display:none!important}',
'#modePill{background:#1b4234;border:1px solid #2e9e6b;color:#8fe3bb;border-radius:999px;padding:4px 10px;font-size:12px;font-weight:800;white-space:nowrap}',
'#homeLink{margin-left:auto;color:#fff;text-decoration:none;font-size:12.5px;font-weight:700;border:1px solid rgba(255,255,255,.4);border-radius:999px;padding:5px 12px;min-height:34px!important;height:34px;display:inline-flex;align-items:center}',
/* --- scoreboard: one-line strip at rest, tap to expand --- */
'#race{top:42px;left:8px;right:auto;width:auto;max-width:62vw;padding:3px 9px;font-size:11.5px;border-radius:999px}',
'#race.expanded{right:8px;max-width:none;border-radius:12px;padding:6px 10px}',
'#race:not(.expanded)>*:not(.rhead){display:none!important}',
'#race .rhead{cursor:pointer;min-height:28px;align-items:center}',
'#race .rhead:after{content:"tap for numbers ▾";font-weight:600;font-size:11px;color:#cdb}',
'#race.expanded .rhead:after{content:"tap to shrink ▴"}',
/* --- hide always-on clutter at rest (toggles live in More) --- */
'#ticker{display:none!important}#ticker.open{display:block!important;top:auto;bottom:150px;right:8px;z-index:45}',
'#carrierBar{display:none!important}#carrierBar.show{display:block!important;bottom:150px!important}',
'#scribeAvatar{width:58px!important;bottom:84px!important;right:8px!important;opacity:.92;transform:scale(.62);transform-origin:bottom right;max-height:120px;overflow:visible}',
'#scribeAvatar.hideAv{display:none!important}',
'#simHint{display:none!important}',
'#mirrorBanner{top:96px!important;font-size:12.5px!important;padding:7px 10px!important}',
'#toast{top:96px}',
/* --- primary bar: the only always-visible controls --- */
'#primaryBar{position:fixed;left:0;right:0;bottom:0;z-index:50;display:grid;grid-template-columns:repeat(5,1fr);gap:5px;padding:5px 6px calc(5px + env(safe-area-inset-bottom));background:rgba(10,32,25,.97);border-top:2px solid rgba(242,177,131,.55)}',
'#primaryBar button{height:52px;min-height:52px;border-radius:14px;font-size:12.5px;font-weight:800;line-height:1.1;padding:2px}',
'#primaryBar button .sub{display:block;font-size:10.5px;font-weight:600;opacity:.85;margin-top:1px}',
'#primaryBar button.active{background:#2e9e6b;border-color:#2e9e6b}',
'#pbMirror{background:#C24E12;border-color:#C24E12}',
/* --- More sheet: dock becomes the one sheet --- */
'#dock{display:none;z-index:55;bottom:64px;max-height:74dvh;overflow:auto;border-radius:18px 18px 0 0;padding:10px 12px calc(12px + env(safe-area-inset-bottom))}',
'#dock.sheetOpen{display:block}',
'#dock .row{display:none!important}',
'#sheetHead{position:sticky;top:-10px;background:rgba(10,32,25,.98);padding:10px 0 8px;z-index:2}',
'#sheetHead h2{margin:0 0 2px;font-size:17px;color:var(--sand)}',
'#sheetHead p{margin:0 0 8px;font-size:12.5px;color:#cfe6d8}',
'#sheetSearch{width:100%;min-height:52px;border-radius:12px;border:1px solid rgba(255,255,255,.4);background:#1b4234;color:#fff;padding:10px 12px;font-size:15px}',
'#sheetClose{position:absolute;top:8px;right:0;min-width:52px;min-height:52px;border-radius:50%;font-weight:900}',
'#menuSheet{display:block!important;max-height:none;overflow:visible}',
'.menuGrid button{min-height:56px;font-size:14px}',
'.menuGroup h3{font-size:13px;color:var(--sand)}',
'#sysPanel{max-height:none}',
'#gainReadout{background:#14342B;border:1px solid #2e9e6b;border-radius:12px;padding:10px 12px;font-size:13.5px;margin:8px 0;color:#E8F3EC}',
'#gainReadout b{color:#8fe3bb;font-size:16px}',
/* panels sit above primary bar, one at a time */
'.panel{bottom:calc(84px + env(safe-area-inset-bottom))!important;max-height:62dvh!important;z-index:56}',
'#npcPanel{bottom:150px!important;z-index:56}',
'#rbOverlay{z-index:70}',
'#tourCard,#storyCard,#replayBar{bottom:calc(84px + env(safe-area-inset-bottom))!important;z-index:57}',
'#walkPad{bottom:150px!important}',
'#minimap{bottom:150px!important}',
'button{min-height:48px}'
].join('\n');document.head.appendChild(css);

/* ---------- top bar: brand, mode, clock, Home ---------- */
var topbar=byId('topbar');
var brand=topbar.querySelector('.brand');if(brand)brand.textContent='Grivet';
var badge=topbar.querySelector('.badge');if(badge)badge.textContent='SAMPLE';
var pill=el('span',null,'Twin: theirs vs ours');pill.id='modePill';pill.setAttribute('aria-live','polite');
var clock=byId('clock');topbar.insertBefore(pill,clock);
var home=el('a',null,'Home');home.id='homeLink';home.href='../index.html';topbar.appendChild(home);
function setMode(t){pill.textContent=t}

/* ---------- scoreboard strip ---------- */
var race=byId('race');race.classList.remove('compact');
/* existing click toggles .compact; replace behavior via capture */
race.addEventListener('click',function(e){e.stopPropagation();e.preventDefault();
  race.classList.toggle('expanded')},true);

/* ---------- plain-language labels (no emoji-only) ---------- */
var LABELS={pauseBtn:'Pause / play',mirrorBtn:'Live Mirror',surgeBtn:'Order surge',
 sysBtn:'Skills on/off',heatBtn:'Heatmap',mapBtn:'Minimap',soundBtn:'Sound on/off',
 followBtn:'Follow a worker',walkBtn:'Walk the floor',tourBtn:'Guided tour',
 scoreBtn:'End-of-shift scorecard',errBtn:'Jump to latest error',tickerBtn:'Scan feed',
 storyBtn:'Story — 3 minute tour',voicesBtn:'Worker voices on/off',numbersBtn:'Your numbers',
 storesBtn:'The 8 stores',oppBtn:'Opportunity Desk',replayBtn:'Replay the day',
 exportBtn:'Export a clip',moveBtn:'Your move — next step',decBtn:'Decisions live',
 drillBtn:'Drill into the numbers',seedBtn:'Rerun same seed',menuBtn:'More controls',
 rbBtn:'Tools: research builds',npcBtn:'Floor talk — what people are saying'};
function relabel(){Object.keys(LABELS).forEach(function(id){var b=byId(id);
  if(b&&b.textContent!==LABELS[id]){b.textContent=LABELS[id];b.setAttribute('aria-label',LABELS[id])}})}
relabel();setInterval(relabel,1500); /* some waves rewrite labels */

/* ---------- More sheet: dock becomes sheet, search + groups ---------- */
var dock=byId('dock');
var head=el('div');head.id='sheetHead';
head.innerHTML='<h2>More controls</h2><p>Everything, grouped. Search, or scroll. Nothing was removed.</p>';
var search=el('input');search.id='sheetSearch';search.type='search';
search.placeholder='Search controls — try “replay”, “money”, “tour”…';
search.setAttribute('aria-label','Search controls');
var closeBtn=el('button',null,'✕');closeBtn.id='sheetClose';closeBtn.type='button';
closeBtn.setAttribute('aria-label','Close more controls');
head.appendChild(search);head.appendChild(closeBtn);
dock.insertBefore(head,dock.firstChild);

/* Run-the-floor group: pause, speeds, story, scenario/staff stay in Setup */
var sheet=byId('menuSheet');
function group(title){var g=el('div','menuGroup');g.innerHTML='<h3>'+title+'</h3>';
  var grid=el('div','menuGrid');g.appendChild(grid);return{g:g,grid:grid}}
if(sheet){
  var run=group('Run the floor');
  ['pauseBtn','storyBtn'].forEach(function(id){var b=byId(id);if(b)run.grid.appendChild(b)});
  dock.querySelectorAll('.spd').forEach(function(b){
    b.textContent='Speed '+b.textContent.replace('×','')+'×';run.grid.appendChild(b)});
  sheet.insertBefore(run.g,sheet.firstChild);
  /* camera presets into Watch */
  var camBtn=document.querySelector('[data-cam]');var camRow=camBtn?camBtn.parentElement:null;
  var watch=[].slice.call(sheet.querySelectorAll('.menuGroup')).filter(function(g){
    return /Watch/.test(g.textContent)})[0];
  if(camRow&&watch){var cg=watch.querySelector('.menuGrid');
    [].slice.call(camRow.querySelectorAll('button')).forEach(function(b){
      b.textContent='Camera: '+b.textContent.replace('⌂ ','');cg.appendChild(b)});
    camRow.remove()}
  /* tools group: lab, floor talk, scan feed/carrier/avatar toggles, site links */
  var tools=group('Tools & views');
  ['rbBtn','npcBtn'].forEach(function(id){var b=byId(id);if(b){b.style.position='static';tools.grid.appendChild(b)}});
  function toggleBtn(label,fn){var b=el('button',null,label);b.type='button';
    b.addEventListener('click',function(){fn(b)});tools.grid.appendChild(b);return b}
  toggleBtn('Carrier cutoffs on/off',function(){var c=byId('carrierBar');if(c)c.classList.toggle('show')});
  toggleBtn('Scribe avatar on/off',function(){var a=byId('scribeAvatar');if(a)a.classList.toggle('hideAv')});
  [['Bring your day — test with your data','../bring-your-day.html'],['All 142 skills — live demos','../systems/index.html'],['How it installs','../implementation.html'],
   ['The pitch','../pitch.html'],['Home','../index.html']].forEach(function(l){
    var b=el('button',null,l[0]);b.type='button';
    b.addEventListener('click',function(){location.href=l[1]});tools.grid.appendChild(b)});
  sheet.appendChild(tools.g);
  /* rename group headings plain */
  sheet.querySelectorAll('.menuGroup h3').forEach(function(h){
    h.textContent=h.textContent.replace(/^[^\w]+/,'').trim()});
}
/* search filters every button in sheet */
search.addEventListener('input',function(){
  var q=search.value.trim().toLowerCase();
  dock.querySelectorAll('#menuSheet button, #sysPanel button').forEach(function(b){
    b.style.display=(!q||b.textContent.toLowerCase().indexOf(q)>-1)?'':'none'});
  dock.querySelectorAll('.menuGroup,.sysGroup').forEach(function(g){
    var any=[].slice.call(g.querySelectorAll('button')).some(function(b){return b.style.display!=='none'});
    g.style.display=any?'':'none'});
});

/* ---------- Skills: sysPanel inside sheet + combined gain ---------- */
var sysPanel=byId('sysPanel');
var gain=el('div');gain.id='gainReadout';
function gainText(){try{var g=window.__MODEL.combinedGain(window.sysOn||{});
  var on=0;for(var k in (window.sysOn||{}))if(window.sysOn[k])on++;
  gain.innerHTML='Combined gain from skills that are ON: <b>+'+(g*100).toFixed(1)+'%</b> '+
   '(sub-additive, capped at 15% — skills share credit, they do not stack). '+
   on+' of 12 floor skills on. SAMPLE model, same one driving Monte Carlo and ROI.';
 }catch(e){gain.textContent='Combined gain readout unavailable.'}}
if(sysPanel){sysPanel.insertBefore(gain,sysPanel.firstChild);
  var spTitle=el('h3',null,'Skills — flip them live, watch our floor respond');
  spTitle.style.cssText='color:var(--sand);margin:14px 2px 4px;font-size:13px;text-transform:uppercase;letter-spacing:.06em';
  sysPanel.insertBefore(spTitle,gain);
  if(sheet)sheet.appendChild(sysPanel);
  sysPanel.addEventListener('click',function(){setTimeout(gainText,30)});gainText()}

/* ---------- one panel at a time ---------- */
function closeAll(except){
  if(except!=='sheet')dock.classList.remove('sheetOpen');
  if(except!=='panel'){var p=byId('inspectPanel');if(p)p.classList.remove('open')}
  if(except!=='npc'){var n=byId('npcPanel');if(n){n.classList.remove('open');n.style.display=''}}
  if(except!=='rb'){var r=byId('rbOverlay');if(r){r.classList.remove('open');r.style.display=''}}
  if(except!=='cards'){['tourCard','storyCard','replayBar'].forEach(function(id){
    var c=byId(id);if(c)c.classList.remove('open')})}
  syncPrimary();
}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('button');if(!b)return;
  if(b.id==='rbBtn'||b.id==='npcBtn'){dock.classList.remove('sheetOpen');
    var ip=byId('inspectPanel');if(ip)ip.classList.remove('open');syncPrimary()}
},true);
var panelEl=byId('inspectPanel');
if(panelEl)new MutationObserver(function(){
  if(panelEl.classList.contains('open')){dock.classList.remove('sheetOpen');syncPrimary()}
}).observe(panelEl,{attributes:true,attributeFilter:['class']});

/* ---------- primary bar: 5 actions ---------- */
var bar=el('nav');bar.id='primaryBar';bar.setAttribute('aria-label','Main actions');
function pbtn(id,label,sub,fn){var b=el('button');b.id=id;b.type='button';
  b.innerHTML=label+'<span class="sub">'+sub+'</span>';
  b.addEventListener('click',fn);bar.appendChild(b);return b}
var pbMirror=pbtn('pbMirror','Mirror','live floor',function(){
  closeAll('none');var m=byId('mirrorBtn');if(m)m.click();
  setMode(window.__MIRROR?'Mirror: live floor':'Twin: theirs vs ours');syncPrimary()});
var pbAsk=pbtn('pbAsk','Ask Scribe','any question',function(){
  closeAll('panel');if(window.openScribe)window.openScribe();setMode('Asking the Scribe')});
var pbSkills=pbtn('pbSkills','Skills','12 live · 142 total',function(){
  var open=dock.classList.contains('sheetOpen');
  closeAll('sheet');dock.classList.toggle('sheetOpen',!open);
  if(sysPanel){sysPanel.classList.add('open');gainText();
    setTimeout(function(){sysPanel.scrollIntoView({block:'start'})},60)}
  setMode('Skills');syncPrimary()});
var pbOpp=pbtn('pbOpp','Opportunity','deals & returns',function(){
  closeAll('panel');var o=byId('oppBtn');if(o)o.click();setMode('Opportunity Desk')});
var pbMore=pbtn('pbMore','More','all controls',function(){
  var open=dock.classList.contains('sheetOpen');
  closeAll('sheet');dock.classList.toggle('sheetOpen',!open);
  if(!open){dock.scrollTop=0;setMode('More controls')}syncPrimary()});
document.body.appendChild(bar);
closeBtn.addEventListener('click',function(){closeAll('none');setMode(window.__MIRROR?'Mirror: live floor':'Twin: theirs vs ours')});
function syncPrimary(){
  pbMirror.classList.toggle('active',!!window.__MIRROR);
  pbMore.classList.toggle('active',dock.classList.contains('sheetOpen'));
  pbMore.innerHTML=(dock.classList.contains('sheetOpen')?'Close':'More')+
    '<span class="sub">all controls</span>';
}
/* sheet buttons that open panels close the sheet (except toggles) */
var KEEP={heatBtn:1,mapBtn:1,voicesBtn:1,soundBtn:1,surgeBtn:1,pauseBtn:1};
dock.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('button');if(!b)return;
  if(b.id==='sheetClose'||b.closest('#sysPanel'))return;
  if(b.classList.contains('spd'))return;
  if(!KEEP[b.id])setTimeout(function(){dock.classList.remove('sheetOpen');syncPrimary()},40);
});
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'){closeAll('none');setMode('Twin: theirs vs ours')}});
/* story/tour mode labels */
['storyBtn','tourBtn'].forEach(function(id){var b=byId(id);
  if(b)b.addEventListener('click',function(){setMode(id==='storyBtn'?'Story tour':'Guided tour')})});
syncPrimary();
window.__DECLUTTER={closeAll:closeAll,setMode:setMode};
}

/* ---------- landing declutter ---------- */
function landing(){
var css=document.createElement('style');css.textContent=[
'.orient{display:none!important}',
'nav.site-nav,header nav{max-height:none}',
/* one clear next step at end, duplicate CTAs quieted */
'.cta-row .cta{min-height:52px}'
].join('\n');document.head.appendChild(css);
/* nav ≤6: keep first 6 links, rest behind existing pages */
document.querySelectorAll('header nav,nav.site-nav,.topnav,nav.menu').forEach(function(nav){
  var links=nav.querySelectorAll('a');
  links.forEach(function(a,i){if(i>=6)a.style.display='none'})});
}
});
})();
