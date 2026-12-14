/* SHOW, DON'T TELL — Dec 13 2026 (Pope verdict: camera follows nothing,
   142 systems = words, no code/processes/AI-coding shown).
   Improvement layer ON the existing sim, not a rebuild. Preserves declutter
   5-primary UI, honesty labels, +10.5% capped model. SAMPLE data. */
(function(){
'use strict';
var SKILLS=[["access-offboarding-register", "Access & Offboarding Register", "People", "Lists who can log into what, and revokes every access the day someone leaves."], ["access-review-credential-rotation", "Access Review & Credential Rotation Board", "People", "Reviews every account for shared logins, MFA and stale credentials, and schedules rotations."], ["address-order-risk", "Address Validation & Order-Risk Flags", "Ship it", "Flags undeliverable addresses and duplicate orders before the label prints."], ["ai-evaluation-harness", "AI Evaluation & Observability Harness", "Learn", "Measures any AI system against human judgment and watches it for drift before you trust it."], ["amazon-account-health", "Amazon Account-Health Monitor", "Find it", "Shows how many more defects Amazon allows before selling is at risk — a number, not a surprise."], ["amazon-stranded-inventory-hunter", "Amazon Stranded & Duplicate Inventory Hunter", "Find it", "Hunts stranded, suppressed and duplicate FBA inventory and routes each unit to a fix."], ["back-in-stock-alerts", "Back-in-Stock & Size Alerts", "Find it", "Matches restocked sizes to the waitlist oldest-first and drafts the alert."], ["barcode-label-station", "Barcode & Label Print Station", "Pick it", "Builds SKU and location label batches for warehouse and stores, catching duplicates before print."], ["bin-location-audit", "Bin Location Audit & Relabel Planner", "Find it", "Checks the bin map for duplicate labels, orphan stock and scattered size runs, then plans the relabel walk."], ["bopis-manager", "BOPIS / Will-Call Pickup Manager", "Sell it", "Runs buy-online-pickup-in-store orders for all locations in one promise-ordered queue."], ["box-size-learning", "Box-Size Learning from Pack Scans", "Find it", "Learns from packers' box overrides which carton rules waste cube and which need fixing."], ["brand-allocation-tracker", "Brand Allocation Tracker", "Find it", "Splits scarce models across stores and channels under stated fairness rules."], ["break-room-kpi-tv-board", "Break-Room KPI TV Board", "People", "Big-screen team metrics against the team's own target — no individual names or rankings."], ["carrier-rate-shopper", "Carrier Rate Shopper", "Ship it", "Compares every carrier service for a parcel and picks the cheapest that still meets the promise."], ["cartonization-dim-weight", "Cartonization & Dim-Weight Optimizer", "Pack it", "Picks the smallest safe box and shows dimensional weight before the carrier does."], ["chargeback-evidence-packer", "Chargeback Evidence Packer", "Pack it", "Builds the evidence packet each chargeback reason code demands, with deadline countdown."], ["competitor-price-watcher", "Competitor Price Watcher", "Sell it", "Watches competitor prices on shared models and flags moves worth answering."], ["compliance-inspection", "Compliance & Safety Inspections", "People", "Schedules and records safety and compliance inspections so nothing lapses unnoticed."], ["corporate-wellness-desk", "Corporate Wellness Order Desk", "People", "Runs bulk employer wellness orders: fitting events, staff shoes, one invoice."], ["cross-dock-planner", "Cross-Dock Flow Planner", "Pick it", "Matches inbound cartons to outbound needs so freight flows through instead of sitting."], ["customer-deflection", "Customer Deflection", "Sell it", "Answers the routine customer questions automatically and hands the rest to a human with context."], ["customer-winback-segmenter", "Customer Win-Back Segmenter", "Sell it", "Finds lapsed runners across every channel's history and segments them for win-back."], ["cutoff-countdown-board", "Cutoff Countdown Board", "Find it", "Counts down to every carrier cutoff and flags at-risk orders while they can still be pulled forward."], ["cycle-count-variance", "Cycle Count & Variance", "Find it", "Plans cycle counts and explains every variance between record and shelf."], ["damage-pattern-tracker", "Damage-in-Transit Pattern Tracker", "Pack it", "Finds which carrier, packaging and category combinations keep damaging product."], ["data-export-exit-inventory", "Data Export & Exit Inventory", "Find it", "Scores every system on how cleanly you could export your data and leave it."], ["dead-bin-finder", "Dead-Bin Finder", "Find it", "Ranks bins holding stock with no scan movement, oldest capital first."], ["delivery-promise-calculator", "Delivery Promise Calculator", "Ship it", "Computes one honest delivery promise per channel from the same warehouse truth."], ["device-fleet-manager", "Device Fleet Manager", "Pick it", "Tracks scanners, printers and tablets across sites: coverage, missing devices, repair queue."], ["donation-disposal-packet", "Donation & Disposal Packet", "Pack it", "Documents the exit for unsellable stock — donated, destroyed or recycled, with proof."], ["ebay-arbitrage-scanner", "eBay Arbitrage Scanner", "Pick it", "Finds underpriced pairs on eBay and proves the margin after fees; a human taps buy, never automated."], ["ebay-listing-optimizer", "eBay Listing Optimizer", "Sell it", "Writes one-of-one listings that sell: title, specifics, honest condition, price from sold comps."], ["ebay-promoted-listing-roi", "eBay Promoted-Listing ROI Guardrail", "Sell it", "Shows each listing's break-even ad rate so promoted spend never eats the margin."], ["equipment-maintenance-tracker", "Equipment Maintenance Tracker", "Learn", "Tracks service due dates and lockouts for forklifts, jacks, conveyors and dock doors."], ["fba-prep-qc", "FBA Prep QC Station", "Pack it", "Checks every FBA carton against box-content and label checklists before it ships."], ["fit-sizing-intake", "Fit & Sizing Intake", "Sell it", "Captures fit and sizing details at intake so the right width is promised, not guessed."], ["fitting-room-size-runner", "Fitting-Room-to-Warehouse Size Request Runner", "Find it", "Sends the fitting-room size request to the warehouse and tracks it back to the bench."], ["foot-scan-appointment-book", "Foot-Scan Appointment Book (8 Stores)", "Sell it", "Books free foot-scan slots per store against fitter coverage and device health."], ["freight-claims-tracker", "Freight & Carrier Claims Tracker", "Ship it", "Tracks lost and damaged shipments against claim filing deadlines with evidence checklists."], ["gift-card-tracker", "Gift Card & Store Credit Tracker", "Pack it", "Tracks every gift card and store credit owed to a runner until it is redeemed."], ["gift-wrap-note-station", "Gift-Wrap & Note Station Queue", "Pack it", "Queues gift-wrap jobs by promise time and keeps each note matched to its box."], ["gtin-variant-master", "GTIN Variant Master", "Find it", "One governed table from barcode to style, color, size and width — the foundation every scan gate stands on."], ["heat-ergonomics-monitor", "Heat & Ergonomics Monitor", "People", "Watches heat and ergonomic strain on the floor and calls breaks before someone is hurt."], ["insurance-audit-packet", "Insurance Audit Packet", "Find it", "Assembles inventory value, incidents and claims into the packet an insurance audit asks for."], ["insurance-safety-audit-rehearsal", "Insurance & Safety Audit Rehearsal", "Find it", "Rehearses the safety audit walkthrough before the real auditor arrives."], ["internal-comms-change-ack", "Internal Comms & Change Acknowledgment", "People", "Pushes one change log to every site and tracks who has actually read it."], ["inventory-truth-digest", "Inventory Truth Digest", "Find it", "Aging, weeks of cover, broken size runs and oversell risk, computed from one inventory export."], ["kpi-dashboard", "KPI Dashboard", "Learn", "One scorecard: pick accuracy, dock-to-stock, returns cycle, ship-on-time, each vs target."], ["label-print-quality-checker", "Label Print Quality Checker", "Pack it", "Catches labels that will not scan before they become someone else's mispick."], ["launch-day-queue-manager", "Launch-Day Queue Manager", "Sell it", "Admits limited-release entrants fairly in batches, with bot-risk flagged for human review."], ["launch-day-release-manager", "Launch-Day Release Manager", "Sell it", "Plans limited drops: channel allocation, wave releases, scanner-verified pickup."], ["listing-pipeline-qa", "Listing Pipeline + QA", "Sell it", "Checks every listing before publish: identifiers, images, size charts, MAP, channel rules."], ["loss-prevention-digest", "Loss-Prevention Exception Digest", "Learn", "Puts shrink signals and POS exceptions in one fair review queue with evidence."], ["markdown-engine", "Markdown Engine", "Sell it", "Decides markdowns from aging and sell-through, never below the MAP floor."], ["marketplace-fee-leakage-finder", "Marketplace Fee Leakage Finder", "Sell it", "Reconciles charged marketplace fees against the expected schedule and ranks the leakage."], ["master-data-governance-scorecard", "Master-Data Governance Scorecard", "Find it", "Scores the golden record per brand — weight, dimensions and GTIN completeness first."], ["medical-referral-tracker", "Medical Referral Partner Tracker", "Learn", "Tracks the referral loop with podiatrists and physical therapists, both directions."], ["misplaced-item-hunt", "Misplaced-Item Hunt", "Find it", "Turns scan anomalies into a hunt list with last-seen evidence for misplaced pairs."], ["new-hire-buddy-matcher", "New-Hire Buddy Matcher", "People", "Matches each new hire to a trained buddy by shift, station depth, language and load."], ["onboarding-training-hub", "Onboarding Training Hub", "People", "Runs onboarding as scanner-first training modules with sign-offs, not shadowing and hope."], ["open-box-photo-guide", "Open-Box Grading Photo Guide", "Pack it", "The illustrated A/B/C/D rubric every returns grader grades against."], ["order-routing-simulator", "Order Routing Simulator", "Pick it", "Simulates routing each order to warehouse or store before the rule goes live."], ["order-wave-planner", "Order Wave Planner", "Pick it", "Groups open orders into pick waves by cutoff and flags the wave that cannot make it."], ["osha-safety-recordkeeper", "OSHA Log & Safety Recordkeeper", "People", "Keeps the OSHA injury log and safety records current, with hard dates never missed."], ["outlet-liquidation-router", "Outlet & Liquidation Routing Optimizer", "Sell it", "Routes graded returns and aged lots to the channel that recovers the most."], ["override-reason-miner", "Override Reason Miner", "Learn", "Mines gate-override reasons to find where the system, not the person, is wrong."], ["owner-morning-brief", "Owner Morning Brief", "Learn", "The 6 AM one-screen brief: yesterday's floor, today's risks, what needs a decision."], ["pack-photo-evidence", "Pack Photo Evidence", "Pack it", "Photographs every pack so disputes are won with evidence, not argument."], ["pack-station-verifier", "Pack Station Verifier", "Pack it", "The last gate: verifies every item in the box before the label prints."], ["packaging-waste-tracker", "Packaging & Waste Tracker", "Pack it", "Measures packaging cost and waste per order and finds the over-boxing."], ["pallet-supplies-reorder", "Pallet & Supplies Reorder Point System", "Find it", "Reorders pallets, wrap and supplies before running out stops the dock."], ["peak-day-war-room", "Peak-Day War Room", "People", "One board for peak day: backlog vs rate per station and staff moves before the miss."], ["peak-temp-labor-planner", "Peak Temp Labor Planner", "People", "Turns the seasonal volume curve into temp headcount by function, ahead of the peak."], ["photo-studio-queue", "Photo Studio Queue", "Pack it", "Queues product photography so one shoe gets every channel's shot set in one pass."], ["pick-error-account-health", "Pick-Error + Account-Health Digest", "Find it", "Pick-error patterns by channel, station and size, with early warning before account health slips."], ["pickup-locker-manager", "Customer Pickup Locker Manager", "Pick it", "Keeps the right box in the right pickup locker with a code that works."], ["pilot-baseline-pack", "Per-Pilot Baseline Pack", "Pack it", "Freezes the pre-AI baseline — errors, cycle times, labor — so pilot results are provable."], ["pilot-scorecard-go-no-go", "Pilot Scorecard & Go/No-Go Gate", "Learn", "Scores the pilot against its pre-registered baseline and gives one go / no-go verdict."], ["preorder-backorder-manager", "Preorder & Backorder Manager", "Find it", "Queues preorders oldest-first against incoming units with an honest promise date each."], ["price-map-monitor", "Price / MAP Monitor", "Sell it", "Watches advertised prices against MAP floors across every channel."], ["price-match-request-handler", "Price-Match Request Handler", "Sell it", "Handles price-match requests against policy, with the evidence attached."], ["put-to-light-wall", "Put-to-Light Wall Simulator", "Pick it", "Simulates the put-to-light sort wall: slots light by scan, mis-sorts hard-stop."], ["qa-answer-miner", "Q&A Answer Miner for Product Pages", "Learn", "Mines customer Q&A for the answers product pages should already carry."], ["race-day-event-planner", "Race-Day & Run-Club Event Planner", "Sell it", "Plans race-day packet pickup and run-club events without losing pairs to the chaos."], ["receiving-qc-station", "Receiving QC Station", "Pick it", "Checks received cartons against the expected shipment and flags variance at the dock."], ["return-status-visibility", "Customer Return / Refund Status Visibility", "Sell it", "Shows the customer every return step — label, transit, grading, refund — and flags stuck ones."], ["returns-abuse-detector", "Returns Abuse Detector", "Sell it", "Scores return patterns and puts accounts in front of a human with an evidence summary."], ["returns-fraud-vision-buy-decision", "Returns-Fraud-Vision Buy-Decision Pack", "Sell it", "Prices vision auditing of returns honestly, false positives included, before anyone buys it."], ["returns-grading-triage", "Returns Grading Triage", "Sell it", "Grades each return A/B/C/D, routes it, and shows the refund math line by line."], ["returns-photo-grader-queue", "Returns Photo Grader Queue", "Pack it", "Suggests return grades from photos with confidence; a human decides every one."], ["review-mining-board", "Review Mining Board", "Learn", "Mines reviews for the fit and quality patterns leadership should act on."], ["review-to-listing-fix-loop", "Review-to-Listing Fix Loop", "Sell it", "Turns review complaints into listing fixes, then checks the fix worked."], ["rfid-count-pilot-simulator", "RFID Count Pilot Simulator", "Find it", "Tests whether RFID counting pays, from tag costs against measured inventory loss."], ["ring-vs-handheld-trial-kit", "Ring-vs-Handheld Trial Kit", "Pick it", "Runs the ring-scanner vs handheld trial so fleet choice is evidence, not preference."], ["rollout-station-tracker", "Rollout Station-by-Station Tracker", "People", "Scores every station ready or not — Wi-Fi, logins, training, super-user — before go-live."], ["rtv-brand-warranty-claim-packer", "RTV / Brand Warranty Claim Packer", "Pack it", "Packs defective items into per-brand warranty claim packets with photo evidence."], ["run-club-loyalty-engine", "Run-Club Loyalty Engine", "Sell it", "Turns weekly run-club faces into a loyalty program that knows their sizes."], ["sales-tax-nexus-tracker", "Sales-Tax Nexus Tracker", "Learn", "Tracks where sales volume creates tax obligations — educational, not tax advice."], ["sample-seeding-registry", "Sample / Prototype / Seeding Registry", "Sell it", "Tags every sample pair: checked out to a name, due back, feedback kept as fit evidence."], ["scan-accuracy-coaching-board", "Staff Scan-Accuracy Coaching Board (No Shaming)", "People", "Coaching on scan accuracy without shaming: patterns and practice, not a leaderboard."], ["scan-path-optimizer", "Scan-Path Optimizer", "Pick it", "Orders the pick route to cut travel, priced in metres and minutes saved."], ["scanner-checkout-battery-board", "Scanner Checkout & Battery-Swap Board", "Pick it", "Who holds which scanner, whose battery dies before cutoff, and the swap queue."], ["scanner-station", "Scanner Station", "Pick it", "Binds every scan to a named login, checks it against the task, hard-stops mismatches, logs all to the Scribe."], ["scribe-agent", "Scribe Agent", "Learn", "The one agent leadership asks in plain words, answered from the scan record with sources."], ["scribe-question-of-the-day", "Scribe Question of the Day", "Learn", "One sharp question a day for the Scribe, answered from records, follow-ups tracked."], ["seasonal-overflow-planner", "Seasonal Overflow Planner", "Find it", "Plans overflow space and hours before peak season fills the building."], ["seasonality-demand-planner", "Seasonality & Demand Planner", "Find it", "Forecasts demand waves — marathon build-up, track, back-to-school, holidays — by size."], ["shift-handover-auto-brief", "Shift Handover Auto-Brief", "People", "Builds the shift handover from system events: open items aged, stuck items escalated."], ["shift-scheduler", "Shift Scheduler", "People", "Builds weekly coverage by function using only people signed off for the work."], ["ship-from-store-router", "Ship-from-Store Router", "Ship it", "Routes each order to store or warehouse: whole-order stock first, cheapest second."], ["shoebox-condition-grader", "Shoebox Condition Grader", "Pack it", "Grades shoebox condition, because a perfect shoe in a crushed box still kills the sale."], ["shopify-content-gaps", "Shopify Content Gap Finder", "Sell it", "Finds Shopify products missing size charts, fit notes or width options that prevent returns."], ["size-exchange-fast-lane", "Size-Exchange Fast Lane", "Find it", "Fast-lanes size exchanges so a return becomes a second chance, not a refund."], ["size-guide-auto-updater", "Size-Guide Auto-Updater from Returns Data", "Find it", "Updates size guides from real returns data instead of brand charts alone."], ["size-run-heatmap", "Size-Run Heatmap by Store", "Find it", "Size and width availability heat across all stores, broken core runs flagged."], ["sizing-network-buy-decision", "Sizing-Network Buy-Decision Pack", "Find it", "Weighs buying vs building foot-scan sizing with break-even math on real quotes."], ["slotting-putaway-planner", "Slotting & Putaway Planner", "Pick it", "Puts fast movers in the golden zone near pack and plans putaway by velocity."], ["split-shipment-preventer", "Split-Shipment Preventer", "Ship it", "Detects orders about to split across locations and scores the cheaper consolidation."], ["staff-productivity-board", "Staff Productivity Board", "People", "Units per hour by station and shift, always paired with accuracy so speed never wins alone."], ["staff-skill-matrix", "Staff Skill Matrix + Cross-Training Planner", "People", "Skills by employee and station as live coverage, with a cross-training plan for every gap."], ["store-courier-planner", "Same-Day Store Courier Planner", "Sell it", "Bundles inter-store transfers into same-day courier runs with scan-checked manifests."], ["store-ops-audit-pack", "Store Ops Audit Pack", "Find it", "Price and sign photo audits, open/close checklists and one execution score per store."], ["store-replenishment-engine", "Store Replenishment Min/Max Engine", "Pick it", "Par levels per store and size, with replenishment and transfer suggestions for approval."], ["store-to-store-size-hunt", "Store-to-Store Size Hunt", "Find it", "Customer in store A, size in store B: finds it and moves it before the sale walks."], ["store-transfer-planner", "Store Transfer Planner", "Sell it", "Plans transfers across eight stores, one warehouse and the outlet flow."], ["supervisor-huddle-brief", "Supervisor Huddle Brief (Team Streaks, No Shaming)", "People", "A five-minute huddle from yesterday's record: team streaks, talk-first items, one focus."], ["supplier-lead-time-scorecard", "Supplier Lead-Time Scorecard", "Find it", "Promised vs actual lead times by brand, closed by the receiving scan."], ["tco-calculator", "Three-Year TCO Calculator (Labeled Anchors)", "Learn", "Three-year total cost per option — subscription, implementation, meters, internal hours."], ["team-bulk-order-desk", "School / Team Bulk Order Desk", "Sell it", "Runs school and team bulk orders in size runs, on deadline, one invoice."], ["three-way-invoice-match", "Three-Way Invoice Match", "Learn", "Matches every vendor invoice against its PO and what was actually received, size by size."], ["utility-cost-tracker", "Utility Cost Tracker", "Learn", "Tracks power and water as per-order costs before the bill lands."], ["vendor-carton-compliance-scanner", "Vendor Carton Compliance Scanner", "Pick it", "Catches vendor carton and labeling mistakes at the dock, not in the deduction letter."], ["vendor-comparison-scorecard", "Vendor Comparison Scorecard (Published Pricing)", "Learn", "Compares vendors on published price anchors only, labeled and dated — never a fake quote."], ["vendor-compliance-deduction-tracker", "Vendor Compliance & Deduction Tracker", "Learn", "Tracks every brand routing and labeling rule, and logs violations against the rule broken."], ["vendor-po-tracker", "Vendor Purchase-Order Tracker", "Find it", "Tracks each vendor PO from order to received-by-size, late and partial flagged early."], ["voice-pick-assistant", "Voice-Pick Assistant Demo", "Pick it", "Voice-directed picking with check-digit proof and hands-free error gates."], ["walmart-listing-health", "Walmart Listing Health Checker", "Sell it", "Finds Walmart listings about to be unpublished: missing IDs, images, outlier prices."], ["walmart-wfs-inbound-planner", "Walmart WFS Inbound Planner", "Ship it", "Plans Walmart Fulfillment inbound: quantities from cover, label and prep readiness gates."], ["warehouse-space-utilization-mapper", "Warehouse Space Utilization Mapper", "Find it", "Maps how warehouse space is actually used, zone by zone, against what it should hold."], ["warehouse-staff-assistant", "Warehouse Staff Assistant", "People", "Answers staff questions from Grivet's own SOPs with citations — or honestly says ask a lead."], ["width-availability-promise-checker", "Width-Availability Promise Checker", "Ship it", "Checks the width is really available before any channel promises it."], ["wifi-dead-zone-mapper", "Wi-Fi Dead-Zone Mapper for Scan Coverage", "Learn", "Maps where scanners lose Wi-Fi, because a scan that never lands is not evidence."]];
function ready(fn){var n=0;(function go(){
  if(window.__floors&&window.__scene&&window.THREE&&document.getElementById('primaryBar'))fn();
  else if(n++<120)setTimeout(go,250)})()}
ready(function(){
var THREE=window.THREE,scene=window.__scene,cam=window.__cam,renderer=window.__renderer;
var CX=40; /* our floor centre x (HALL.right) */
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h)e.innerHTML=h;return e}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

/* ---------- graphics step-up (phone-safe: lights + grade, no new heavy geo) ---------- */
try{
 renderer.toneMappingExposure=1.52;
 scene.fog.density=0.0016;
 scene.add(new THREE.HemisphereLight(0xeafff2,0x1c2b20,0.55));
 [[64,14,10,0xffd9a0],[40,14,41,0xbfe3ff],[40,14,-42,0x8fe3bb]].forEach(function(L){
   var p=new THREE.PointLight(L[3],0.85,70);p.position.set(L[0],L[1],L[2]);scene.add(p)});
 /* fake floor sheen / baked-AO feel: one translucent gradient plane per floor */
 [ -40,40].forEach(function(cx){
   var cv=document.createElement('canvas');cv.width=64;cv.height=64;
   var g=cv.getContext('2d'),gr=g.createRadialGradient(32,32,4,32,32,32);
   gr.addColorStop(0,'rgba(255,240,210,0.20)');gr.addColorStop(1,'rgba(0,0,0,0.28)');
   g.fillStyle=gr;g.fillRect(0,0,64,64);
   var m=new THREE.Mesh(new THREE.PlaneGeometry(66,92),
     new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false}));
   m.rotation.x=-Math.PI/2;m.position.set(cx,0.03,0);scene.add(m)});
}catch(e){}

/* ---------- hero order: worker + shoebox + ring + route, on OUR floor ---------- */
var hero=new THREE.Group();scene.add(hero);
function box(color,x,y,z,sx,sy,sz,parent){
 var m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshLambertMaterial({color:color}));
 m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;(parent||hero).add(m);return m}
var legs=box(0x24313a,0,0.85,0,0.72,1.7,0.5);
var torso=box(0xE86A2C,0,2.25,0,1.0,1.25,0.62);            /* hi-vis */
box(0xf2c14e,0,2.25,0.33,1.02,0.18,0.05);                  /* reflective stripe */
var head=new THREE.Mesh(new THREE.SphereGeometry(0.42,14,12),new THREE.MeshLambertMaterial({color:0x8a5a3b}));
head.position.set(0,3.25,0);head.castShadow=true;hero.add(head);
box(0x14342B,0,3.58,0,0.9,0.22,0.9);                       /* cap */
var armR=box(0xE86A2C,0.72,2.2,0.45,0.3,0.3,1.15);
box(0x8a5a3b,-0.72,2.0,0.2,0.3,1.0,0.3);
var gun=box(0x22282a,0.72,2.25,1.15,0.34,0.5,0.7);         /* scanner gun */
var beamMat=new THREE.MeshBasicMaterial({color:0xff3b30,transparent:true,opacity:0});
var beam=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.09,3.4,6),beamMat);
beam.rotation.x=Math.PI/2.25;beam.position.set(0.72,1.9,2.6);hero.add(beam);
var shoe=box(0xf4f1ea,0,1.55,0.95,1.7,0.75,1.15);           /* shoebox in hands */
box(0x2e9e6b,0,1.95,0.95,1.72,0.1,1.17);
var label=box(0xffffff,0,1.62,1.55,1.0,0.5,0.04);
var ring=new THREE.Mesh(new THREE.TorusGeometry(2.5,0.13,8,36),
  new THREE.MeshBasicMaterial({color:0xffd166}));
ring.rotation.x=Math.PI/2;ring.position.y=0.12;hero.add(ring);
var spot=new THREE.SpotLight(0xfff2d8,1.15,55,0.5,0.45);scene.add(spot);scene.add(spot.target);
var routeGroup=new THREE.Group();scene.add(routeGroup);
function drawRoute(points,color){
 while(routeGroup.children.length)routeGroup.remove(routeGroup.children[0]);
 var mat=new THREE.MeshBasicMaterial({color:color||0xffd166});
 for(var i=0;i<points.length-1;i++){
   var a=points[i],b=points[i+1],d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(2,Math.floor(d/1.5));
   for(var j=0;j<n;j++){var t=j/n;
     var s=new THREE.Mesh(new THREE.SphereGeometry(0.21,8,6),mat);
     s.position.set(CX+a[0]+(b[0]-a[0])*t,0.22,a[1]+(b[1]-a[1])*t);routeGroup.add(s)}}
}
var flash=new THREE.PointLight(0x8fe3bb,0,26);scene.add(flash);

/* ---------- People: training station, new hire + trainer (always on floor) ---------- */
var TRAIN_POS=[16,-26];
var trainGroup=new THREE.Group();trainGroup.position.set(CX+TRAIN_POS[0],0,TRAIN_POS[1]);scene.add(trainGroup);
function figure(vest,skin,capColor){
 var g=new THREE.Group();
 box(0x24313a,0,0.85,0,0.72,1.7,0.5,g);
 box(vest,0,2.25,0,1.0,1.25,0.62,g);
 box(0xffffff,0,2.25,0.33,1.02,0.18,0.05,g);
 var h=new THREE.Mesh(new THREE.SphereGeometry(0.42,14,12),new THREE.MeshLambertMaterial({color:skin}));
 h.position.set(0,3.25,0);h.castShadow=true;g.add(h);
 box(capColor,0,3.58,0,0.9,0.22,0.9,g);
 var arm=box(vest,0.72,2.2,0.45,0.3,0.3,1.15,g);
 box(skin,-0.72,2.0,0.2,0.3,1.0,0.3,g);
 box(0x22282a,0.72,2.25,1.15,0.34,0.5,0.7,g); /* scanner gun */
 g.userData.arm=arm;trainGroup.add(g);return g}
var hire=figure(0x1f8a9e,0xc98a5e,0xF2B183);      /* teal vest = new hire */
var trainer=figure(0xF2B183,0x5a3b26,0x14342B);   /* sand vest = trainer */
hire.position.set(-2.2,0,1.8);hire.rotation.y=2.6;
trainer.position.set(2.6,0,1.6);trainer.rotation.y=-2.2;
box(0x8a6a4a,0,1.0,0,4.6,0.25,1.8,trainGroup);    /* bench */
box(0x5a4632,-2,0.45,0,0.3,0.9,1.6,trainGroup);box(0x5a4632,2,0.45,0,0.3,0.9,1.6,trainGroup);
box(0xf4f1ea,-1.2,1.5,0,1.7,0.75,1.15,trainGroup);box(0x2e9e6b,-1.2,1.9,0,1.72,0.1,1.17,trainGroup);
box(0xf4f1ea,1.1,1.5,0,1.7,0.75,1.15,trainGroup);box(0xE86A2C,1.1,1.9,0,1.72,0.1,1.17,trainGroup);
box(0x14342B,0,4.6,-1.6,5.2,1.5,0.18,trainGroup); /* TRAINING sign board */
box(0xF2B183,0,4.6,-1.48,4.4,0.55,0.06,trainGroup);
box(0x14342B,-2.4,2.2,-1.6,0.22,4.4,0.22,trainGroup);box(0x14342B,2.4,2.2,-1.6,0.22,4.4,0.22,trainGroup);
var trainRing=new THREE.Mesh(new THREE.TorusGeometry(3.4,0.13,8,36),
  new THREE.MeshBasicMaterial({color:0x1f8a9e}));
trainRing.rotation.x=Math.PI/2;trainRing.position.y=0.12;trainGroup.add(trainRing);
var trainBeamMat=new THREE.MeshBasicMaterial({color:0xff3b30,transparent:true,opacity:0});
var trainBeam=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.09,3.2,6),trainBeamMat);
trainBeam.rotation.x=Math.PI/2.25;trainGroup.add(trainBeam);

/* ---------- the actual code that runs (shown live, line by line) ---------- */
function gateCheck(scanned,expected){          /* pick-error gate */
  if(scanned===expected)return{ok:true,msg:'code matches job'};
  return{ok:false,msg:'WRONG SIZE — stopped in hand'};}
function slotRoute(bin,pack){                  /* golden-zone slotting */
  var via=[[bin[0],bin[1]],[bin[0],pack[1]],[pack[0],pack[1]]];
  return{path:via,travel:Math.abs(pack[1]-bin[1])+Math.abs(pack[0]-bin[0])};}
function rateShop(weightLb,zone){              /* carrier rate shopper, SAMPLE $ */
  var quotes=[{carrier:'UPS',price:8.42},{carrier:'FedEx',price:9.17},
              {carrier:'USPS',price:11.90}];
  quotes.sort(function(a,b){return a.price-b.price});
  return{best:quotes[0],all:quotes,saved:+(quotes[2].price-quotes[0].price).toFixed(2)};}
function packVerify(items,scanned){            /* pack-station verifier */
  return items.every(function(i){return scanned.indexOf(i)>-1});}
var CODE={gate:gateCheck,slot:slotRoute,rate:rateShop,pack:packVerify};

/* ---------- UI: camera bar, caption, progress rail, under-the-hood ---------- */
var css=el('style');css.textContent=[
'#showCam{position:fixed;top:76px;right:8px;z-index:52;display:flex;flex-direction:column;gap:4px;align-items:flex-end}',
'#showCam button{min-height:36px;padding:4px 9px;border-radius:12px;font-weight:850;font-size:12px;background:rgba(10,32,25,.94);color:#E8F3EC;border:2px solid rgba(242,177,131,.6)}',
'#showCam button.on{background:#2e9e6b;border-color:#2e9e6b;color:#fff}',
'#showCaption{position:fixed;left:8px;right:8px;bottom:calc(70px + env(safe-area-inset-bottom));z-index:51;background:rgba(10,32,25,.95);border:2px solid #2e9e6b;border-radius:16px;padding:9px 13px;color:#fff;pointer-events:none}',
'#showCaption .act{font-size:17px;font-weight:900;line-height:1.2}',
'#showCaption .skill{font-size:12.5px;color:#8fe3bb;font-weight:750;margin-top:2px}',
'#showRail{position:fixed;top:44px;left:8px;z-index:51;display:flex;gap:3px;background:rgba(10,32,25,.9);padding:5px 7px;border-radius:999px;max-width:72vw;overflow:hidden}',
'#showRail span{font-size:10.5px;font-weight:800;color:#9db8aa;padding:3px 6px;border-radius:999px;white-space:nowrap}',
'#showRail span.on{background:#E86A2C;color:#fff}#showRail span.done{color:#8fe3bb}',
'#hood{position:fixed;left:8px;right:8px;bottom:calc(150px + env(safe-area-inset-bottom));z-index:58;background:rgba(6,20,15,.97);border:2px solid #F2B183;border-radius:16px;padding:10px 12px;color:#E8F3EC;display:none;max-height:52dvh;overflow:auto}',
'#hood.open{display:block}#hood h3{margin:0 0 6px;font-size:14px;color:#F2B183}',
'#hood pre{margin:0;background:#0b241b;border-radius:10px;padding:8px;font-size:11.5px;line-height:1.45;overflow:auto;color:#cfe6d8}',
'#hood pre .ln{display:block;padding:0 4px;border-radius:4px}#hood pre .ln.hot{background:#2e9e6b;color:#fff;font-weight:800}',
'#hood .io{font-size:12.5px;margin:7px 0;color:#ffd166;font-weight:750}',
'#hoodLog{font:11px ui-monospace,monospace;color:#9fd8bb;max-height:130px;overflow:auto;border-top:1px solid #2a4a3a;padding-top:6px}',
'#hoodLog div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
'.showStage h3{color:var(--sand);font-size:14px;margin:14px 2px 6px;text-transform:uppercase;letter-spacing:.05em}',
'.showSkill{display:block;width:100%;text-align:left;min-height:56px;margin:5px 0;padding:9px 12px;border-radius:13px;background:#14342B;color:#E8F3EC;border:1px solid rgba(255,255,255,.25);font-size:14px}',
'.showSkill b{display:block;font-size:15px}.showSkill small{opacity:.85;font-size:12.5px}',
'.showSkill .demo{float:right;color:#F2B183;font-weight:850;text-decoration:none;padding:6px}',
'.showSkill small{display:block;margin-top:2px;line-height:1.35}',
'.showTrain{display:block;width:100%;min-height:52px;margin:6px 0;padding:10px 12px;border-radius:13px;background:#E86A2C;color:#fff;border:0;font-weight:900;font-size:15px;text-align:left}',
'#hood .io{white-space:pre-wrap;line-height:1.45}',
'#vignette{position:fixed;inset:0;pointer-events:none;z-index:5;background:radial-gradient(ellipse at center,transparent 58%,rgba(0,0,0,.42) 100%)}'
].join('\n');document.head.appendChild(css);

var camBar=el('div');camBar.id='showCam';
camBar.innerHTML='<button id="showFollow" type="button">▶ Follow order</button>'+
 '<button id="showFree" type="button">Free camera</button>'+
 '<button id="showOverview" type="button">Overview</button>'+
 '<button id="showCode" type="button">&lt;/&gt; Code + processes</button>';
document.body.appendChild(camBar);
var caption=el('div');caption.id='showCaption';
caption.innerHTML='<div class="act"></div><div class="skill"></div>';
document.body.appendChild(caption);
var rail=el('div');rail.id='showRail';document.body.appendChild(rail);
var hood=el('section');hood.id='hood';
hood.innerHTML='<h3>Under the hood — processes running live (SAMPLE data)</h3>'+
 '<pre id="hoodCode"></pre><div class="io" id="hoodIO"></div>'+
 '<div id="hoodLog" aria-live="polite"></div>';
document.body.appendChild(hood);
var hoodCode=hood.querySelector('#hoodCode'),hoodIO=hood.querySelector('#hoodIO'),
    hoodLog=hood.querySelector('#hoodLog');

var orderNo=1042,logLines=[];
function logProc(line){
  var t=new Date();var ts=('0'+t.getHours()).slice(-2)+':'+('0'+t.getMinutes()).slice(-2)+
    ':'+('0'+t.getSeconds()).slice(-2);
  logLines.unshift(ts+'  '+line);if(logLines.length>40)logLines.pop();
  hoodLog.innerHTML=logLines.map(function(l){return '<div>'+esc(l)+'</div>'}).join('');
}
/* stream REAL sim scan events into the process log */
var seenScans=0;
setInterval(function(){
  var log=(window.__SIM&&window.__SIM.scanLog)||[];
  if(log.length>seenScans){
    log.slice(seenScans,seenScans+4).forEach(function(e){
      logProc('SCAN '+(e.code||'')+' @'+(e.station||'')+' by '+(e.worker||'')+
        ' '+(e.ok?'✓ verified':'✗ expected '+(e.expected||''))+' ['+(e.floor==='right'?'OURS':'THEIRS')+']')});
    seenScans=log.length;
  }
},900);

function showCode(fn,io){
  var lines=fn.toString().split('\n');
  hoodCode.innerHTML=lines.map(function(l,i){
    return '<span class="ln" data-i="'+i+'">'+esc(l)+'</span>'}).join('');
  hoodIO.textContent=io||'';
  var i=0;var iv=setInterval(function(){
    hoodCode.querySelectorAll('.ln').forEach(function(s,j){s.classList.toggle('hot',j===i)});
    if(++i>=lines.length)clearInterval(iv)},420);
}

/* ---------- generic skill runner: tap a skill, it RUNS a tiny test ---------- */
function skillRule(rec){            /* the actual rule executed on tap */
  var match=rec.expected===rec.actual;
  var pass=match&&rec.score>=rec.threshold;
  return{verdict:pass?'✓ PASS':'✗ FLAG',
         action:pass?rec.onPass:rec.onFlag,
         why:match?('score '+rec.score+' vs bar '+rec.threshold)
                  :('expected '+rec.expected+', got '+rec.actual)};}
function skillRecord(s){
  var slug=s[0],stage=s[2];
  if(slug==='ebay-arbitrage-scanner')return{input:'eBay listing $92, US 10.5 2E (SAMPLE)',
    expected:'margin ≥ $25 after fees',actual:'margin ≥ $25 after fees',score:34,threshold:25,
    onPass:'queued for a human tap — Scribe never buys',onFlag:'passed, reason logged'};
  if(stage==='People')return{input:'new hire, day 1, pick station (SAMPLE)',
    expected:'buddy + training plan',actual:'buddy + training plan',score:4,threshold:4,
    onPass:'buddy matched, scanner-first first week issued, sign-offs tracked',
    onFlag:'escalated to lead — nobody trains alone'};
  if(/verifier|checker|gate|audit|detector|hunt|finder|scanner-station|risk|abuse|fraud/.test(slug))
    return{input:'GRV-1042 scanned size 11 (SAMPLE)',expected:'10.5 2E',actual:'11 D',score:0,threshold:80,
      onPass:'clears the gate',onFlag:'hard stop in hand, re-pick, catch logged to Scribe'};
  if(/planner|scheduler|router|optimizer|engine|matcher|shopper|calculator|simulator|preventer|allocator|allocation/.test(slug))
    return{input:'today\u2019s open work, 1 station (SAMPLE)',expected:'feasible plan',actual:'feasible plan',
      score:92,threshold:80,onPass:'plan issued to the floor, Scribe watches it land',
      onFlag:'plan held, constraint named for a human'};
  if(/tracker|board|digest|brief|dashboard|monitor|watcher|scorecard|register|log|recordkeeper/.test(slug))
    return{input:'today\u2019s scan + system events (SAMPLE)',expected:'exceptions surfaced',
      actual:'exceptions surfaced',score:3,threshold:1,
      onPass:'3 exceptions named with owners — rest stays quiet',onFlag:'nothing to flag today'};
  return{input:'one sample record in',expected:'rule satisfied',actual:'rule satisfied',score:90,threshold:80,
    onPass:'output issued + logged to the Scribe',onFlag:'held for a human, reason logged'};}
function runSkill(s){
  var rec=skillRecord(s),out=skillRule(rec);
  hood.classList.add('open');syncCamBtns();
  showCode(skillRule,'▶ '+s[1]+' — ran just now (SAMPLE)\nIN  '+rec.input+
    '\nOUT '+out.verdict+' '+out.action+' ('+out.why+')');
  logProc('SKILL RUN '+s[0]+' IN '+rec.input+' → OUT '+out.verdict+' '+out.action);
  return out;
}

/* ---------- one order, every system acting ---------- */
var STEPS=[
 {rail:'Order',pos:[0,-18],theta:0.12,act:'Order lands. Scribe assigns it instantly — no paper, no waiting.',
  skill:'Skill: Order routing · one Scribe agent, 142 skills',code:'slot',
  io:'IN order #1042 (sample) → OUT picker + bin + route',
  run:function(){drawRoute([[0,-38],[-10,-38],[-10,-12]],0xffd166);
    logProc('ORDER #'+orderNo+' routed → picker assigned, bin B-14');}},
 {rail:'Find',pos:[-10,-14],theta:-0.5,act:'Fast sellers live near pack. Route drawn before he walks.',
  skill:'Skill: Slotting (golden zone) — less walking, same people',code:'slot',
  io:'IN bin B-14 + pack bench → OUT shortest path',
  run:function(){var r=slotRoute([-10,-12],[24,10]);
    drawRoute([[-10,-12],[-10,10],[24,10]],0x8fe3bb);
    logProc('SLOT route computed: '+r.travel+' units travel');}},
 {rail:'Pick',pos:[-10,-10],theta:-0.9,act:'He scans the shoebox. Code checked against the job — beep, verified.',
  skill:'Skill: Pick-error gate — every scan recorded to the Scribe',code:'gate',scan:true,
  io:'IN scanned GRV-1042-10.5 → OUT ✓ matches job',
  run:function(){var r=gateCheck('GRV-'+orderNo+'-10.5','GRV-'+orderNo+'-10.5');
    flash.color.set(0x8fe3bb);flash.intensity=2.2;
    logProc('GATE '+r.msg+' GRV-'+orderNo+'-10.5');}},
 {rail:'Catch',pos:[-8,-6],theta:-0.9,act:'Wrong size in hand — gate stops it HERE, not at the customer.',
  skill:'Skill: Pick-error gate — catch at shelf, re-pick in seconds',code:'gate',scan:true,bad:true,
  io:'IN scanned size 11 → OUT ✗ expected 10.5, hard stop',
  run:function(){var r=gateCheck('GRV-'+orderNo+'-11','GRV-'+orderNo+'-10.5');
    flash.color.set(0xff3b30);flash.intensity=2.6;ring.material.color.set(0xff3b30);
    setTimeout(function(){ring.material.color.set(0xffd166)},1600);
    logProc('GATE CATCH '+r.msg);}},
 {rail:'Pack',pos:[24,8],theta:0.7,act:'Pack bench verifies every item, then the label prints.',
  skill:'Skill: Pack-station verifier + label station',code:'pack',scan:true,
  io:'IN 2 items scanned → OUT ✓ complete, label printed',
  run:function(){var ok=packVerify(['shoe','sock'],['shoe','sock']);
    label.scale.set(1.15,0.62,0.04);flash.color.set(0x8fe3bb);flash.intensity=2;
    logProc('PACK verified='+ok+' label GRV-'+orderNo+' printed');}},
 {rail:'Ship $',pos:[16,22],theta:0.4,act:'Rate-shopped before it leaves: cheapest carrier wins.',
  skill:'Skill: Carrier rate shopper — SAMPLE prices, verify in account',code:'rate',
  io:'IN 3 lb, zone 4 → OUT UPS $8.42 (saves $3.48 vs $11.90)',
  run:function(){var r=rateShop(3,4);
    logProc('RATE '+r.all.map(function(q){return q.carrier+' $'+q.price}).join(' · ')+
      ' → '+r.best.carrier);}},
 {rail:'AI codes',pos:[0,-38],theta:0.15,act:'Scribe writes a new rule, runs it, floor changes. Watch.',
  skill:'Scribe PC — code written + executed live (demo, sample data)',code:null,ai:true,
  io:'IN yesterday’s scans → OUT new rule running on the floor',
  run:function(){aiCoding();}},
 {rail:'Dock',pos:[0,39],theta:0,act:'Dock-gate scan, onto the manifest, truck ships. Done.',
  skill:'Skill: Dock gate + manifest — owner sees it on his phone',code:'gate',scan:true,
  io:'IN dock scan GRV-'+orderNo+' → OUT manifested + shipped ✓',
  run:function(){flash.color.set(0x8fe3bb);flash.intensity=2.4;
    logProc('DOCK GRV-'+orderNo+' manifested → SHIPPED');
    orderNo++;}}
];
rail.innerHTML=STEPS.map(function(s){return '<span>'+s.rail+'</span>'}).join('');

var stepI=-1,stepT=0,fromPos=[0,-38],mode='follow',audio=null;
function beep(ok){try{
  if(!audio)return;var o=audio.createOscillator(),g=audio.createGain();
  o.frequency.value=ok?1320:220;o.connect(g);g.connect(audio.destination);
  g.gain.value=0.06;o.start();g.gain.exponentialRampToValueAtTime(0.001,audio.currentTime+0.16);
  o.stop(audio.currentTime+0.17);}catch(e){}}
function goStep(i){
  stepI=((i%STEPS.length)+STEPS.length)%STEPS.length;stepT=0;
  var s=STEPS[stepI];
  fromPos=[hero.position.x-CX,hero.position.z];
  caption.querySelector('.act').textContent=s.act;
  caption.querySelector('.skill').textContent=s.skill+' · SAMPLE';
  rail.querySelectorAll('span').forEach(function(sp,j){
    sp.className=j===stepI?'on':(j<stepI?'done':'')});
  if(s.code)showCode(CODE[s.code],s.io);
  else hoodIO.textContent=s.io;
  logProc('STEP '+(stepI+1)+'/'+STEPS.length+' '+s.rail+' — '+s.skill.split('—')[0]);
  setTimeout(function(){try{s.run()}catch(e){}},900);
  if(s.scan)setTimeout(function(){beamMat.opacity=0.95;beep(!s.bad);
    setTimeout(function(){beamMat.opacity=0},650)},1100);
}
function aiCoding(){
  hood.classList.add('open');syncCamBtns();
  var src='// Scribe wrote this from yesterday\u2019s scans (sample)\n'+
   'function goldenZone(sku){ return sku.sales30d > 40\n'+
   '  ? "move near pack" : "leave in place"; }\n'+
   'goldenZone({sku:"runner-10.5", sales30d: 87});';
  var i=0;hoodCode.innerHTML='';
  var iv=setInterval(function(){
    i+=3;hoodCode.textContent=src.slice(0,i);
    if(i>=src.length){clearInterval(iv);
      var out='move near pack';
      hoodIO.textContent='RAN IT → "'+out+'" — route redrawn shorter on the floor ✓';
      drawRoute([[0,-38],[6,-20],[24,8],[16,22],[0,39]],0xF2B183);
      flash.color.set(0xF2B183);flash.intensity=2.6;
      logProc('SCRIBE code written + executed → '+out);
      setTimeout(function(){if(mode==='follow')hood.classList.remove('open');syncCamBtns()},4200);
    }},28);
}

/* ---------- training scene: onboard → train → catch → cleared → works ---------- */
var TRAIN_PHASES=[
 {rail:'Onboard',from:[-7,-9],to:[-2.2,1.8],theta:2.6,dur:3.6,
  act:'Day one. New hire meets her trainer — buddy matched by shift and station.',
  skill:'People: New-Hire Buddy Matcher + Onboarding Training Hub',
  log:'TRAIN onboard: buddy matched, scanner-first plan issued (SAMPLE)'},
 {rail:'Train',from:[-2.2,1.8],to:[-1.4,1.9],theta:3.14,dur:3.6,scan:'ok',
  act:'Scan practice at the training bench. Code matches the job — beep, verified.',
  skill:'People: training sign-off tracked per module, not by memory',
  log:'TRAIN practice scan ✓ verified, module 3/5 signed off'},
 {rail:'Catch',from:[-1.4,1.9],to:[0.9,1.9],theta:3.14,dur:3.8,scan:'bad',
  act:'Wrong size in hand — the gate stops it in training, trainer coaches, no shaming.',
  skill:'People: Scan-Accuracy Coaching — patterns and practice, never a leaderboard',
  log:'TRAIN gate CATCH wrong size in practice → coached, re-picked ✓'},
 {rail:'Cleared',from:[0.9,1.9],to:[0.9,3.4],theta:0.4,dur:3.4,
  act:'Signed off. Skill matrix updated — she is cleared for supervised picks.',
  skill:'People: Staff Skill Matrix — coverage the scheduler can actually use',
  log:'TRAIN cleared: sign-off recorded, skill matrix + scheduler updated'},
 {rail:'Works',from:[0.9,3.4],to:[-9,10],theta:-0.8,dur:4.2,scan:'ok',
  act:'First real work, supervised: she joins the hero order and scans — verified, on the record.',
  skill:'People → Pick: trained, gated, recorded to the Scribe like everyone',
  log:'TRAIN first live pick ✓ GRV-'+'1042 verified under supervision'}];
var train={on:false,t:0,phase:-1,scanned:false};
function railSteps(){rail.innerHTML=STEPS.map(function(x){return '<span>'+x.rail+'</span>'}).join('')}
function startTraining(source){
  mode='training';train.on=true;train.t=0;train.phase=-1;train.scanned=false;
  caption.style.display='';rail.style.display='';
  rail.innerHTML=TRAIN_PHASES.map(function(x){return '<span>'+x.rail+'</span>'}).join('');
  hire.position.set(TRAIN_PHASES[0].from[0],0,TRAIN_PHASES[0].from[1]);
  trainer.position.set(2.6,0,1.6);
  logProc('TRAINING SCENE started'+(source?' from '+source:'')+' (SAMPLE people, real sequence)');
  if(window.__DECLUTTER)__DECLUTTER.setMode('Watching a new hire train');
  syncCamBtns();
}
function endTraining(){
  train.on=false;railSteps();stepI=2;setMode('follow'); /* back to the hero pick */
  logProc('TRAINING SCENE done → back to following the order');
}
function tickTraining(dt,now){
  train.t+=dt;
  var acc=0,ph=0;
  while(ph<TRAIN_PHASES.length&&train.t>=acc+TRAIN_PHASES[ph].dur){acc+=TRAIN_PHASES[ph].dur;ph++}
  if(ph>=TRAIN_PHASES.length){endTraining();return}
  var P=TRAIN_PHASES[ph],pt=train.t-acc;
  if(ph!==train.phase){
    train.phase=ph;train.scanned=false;
    caption.querySelector('.act').textContent=P.act;
    caption.querySelector('.skill').textContent=P.skill+' · SAMPLE';
    rail.querySelectorAll('span').forEach(function(sp,j){
      sp.className=j===ph?'on':(j<ph?'done':'')});
    logProc(P.log);
  }
  var t=Math.min(1,pt/(P.dur*0.62)),e=t*t*(3-2*t);
  var hx=P.from[0]+(P.to[0]-P.from[0])*e,hz=P.from[1]+(P.to[1]-P.from[1])*e;
  hire.position.set(hx,Math.abs(Math.sin(now/140))*0.07*(t<1?1:0.25),hz);
  var dx=P.to[0]-P.from[0],dz=P.to[1]-P.from[1];
  if(Math.hypot(dx,dz)>0.6&&t<1)hire.rotation.y=Math.atan2(dx,dz);
  else hire.rotation.y+=(P.theta-hire.rotation.y)*0.05;
  /* trainer steps in for the catch, back for the clear */
  var tx=ph===2?2.0:2.6,tz=ph===2?2.6:1.6;
  trainer.position.x+=(tx-trainer.position.x)*0.04;
  trainer.position.z+=(tz-trainer.position.z)*0.04;
  trainer.rotation.y=Math.atan2(hx-trainer.position.x,hz-trainer.position.z);
  hire.userData.arm.rotation.x=P.scan&&pt>1.4&&pt<2.4?-0.5:0;
  trainRing.position.x=hx;trainRing.position.z=hz;
  trainRing.scale.setScalar(1+Math.sin(now/300)*0.07);
  if(P.scan&&!train.scanned&&pt>1.5){
    train.scanned=true;
    trainBeamMat.color.set(P.scan==='ok'?0x2e9e6b:0xff3b30);trainBeamMat.opacity=0.95;
    trainBeam.position.set(hx+0.7,1.9,hz-1.4);
    flash.color.set(P.scan==='ok'?0x8fe3bb:0xff3b30);flash.intensity=2.4;
    flash.position.set(CX+TRAIN_POS[0]+hx,4,TRAIN_POS[1]+hz);
    beep(P.scan==='ok');
    setTimeout(function(){trainBeamMat.opacity=0},700);
  }
  /* camera follows the hire */
  cam.mode='orbit';
  cam.tx+=(CX+TRAIN_POS[0]+hx-cam.tx)*0.055;
  cam.tz+=(TRAIN_POS[1]+hz-cam.tz)*0.055;
  cam.ty=2.2;camTheta+=(-0.45-camTheta)*0.03;cam.theta=camTheta;
  cam.dist+=((innerWidth<innerHeight?23:20)-cam.dist)*0.06;
  cam.phi+=(0.95-cam.phi)*0.05;
}

/* journey clock + follow camera (smooth lerp, look-ahead, auto-cut angle) */
var last=performance.now(),camTheta=0.2;
function tick(now){
  requestAnimationFrame(tick);
  var dt=Math.min(0.05,(now-last)/1000);last=now;
  if(train.on){tickTraining(dt,now);
    ring.scale.setScalar(1+Math.sin(now/300)*0.07);flash.intensity*=0.94;return}
  if(stepI<0)goStep(0);
  var s=STEPS[stepI];stepT+=dt;
  var travel=2.6,hold=3.4,t=Math.min(1,stepT/travel);
  var e=t*t*(3-2*t); /* smoothstep */
  var x=fromPos[0]+(s.pos[0]-fromPos[0])*e, z=fromPos[1]+(s.pos[1]-fromPos[1])*e;
  hero.position.set(CX+x,Math.abs(Math.sin(now/140))*0.07,z);
  var dx=s.pos[0]-fromPos[0],dz=s.pos[1]-fromPos[1];
  if(Math.hypot(dx,dz)>0.5&&t<1)hero.rotation.y=Math.atan2(dx,dz);
  else hero.rotation.y+= (s.theta-hero.rotation.y)*0.04;
  armR.rotation.x=s.scan&&stepT>1&&stepT<2?-0.5:0;
  ring.scale.setScalar(1+Math.sin(now/300)*0.07);
  spot.position.set(CX+x+6,20,z+8);spot.target.position.set(CX+x,1,z);
  flash.position.set(CX+x,4,z);flash.intensity*=0.94;
  if(stepT>travel+hold&&mode==='follow')goStep(stepI+1);
  if(mode==='follow'){
    cam.mode='orbit';
    var ahead=2.2;
    var _gx=CX+x+Math.sin(hero.rotation.y)*ahead;cam.tx+=(_gx-cam.tx)*(Math.abs(_gx-cam.tx)>25?1:0.16);
    var _gz=z+Math.cos(hero.rotation.y)*ahead;cam.tz+=(_gz-cam.tz)*(Math.abs(_gz-cam.tz)>25?1:0.16);
    cam.ty=2.2;
    camTheta+=(s.theta-camTheta)*0.03;cam.theta=camTheta;
    var targetDist=innerWidth<innerHeight?15.5:14;
    cam.dist+=(targetDist-cam.dist)*0.05;
    cam.phi+=(0.88-cam.phi)*0.08;
  }
}
requestAnimationFrame(tick);

/* camera mode buttons */
function syncCamBtns(){
  document.getElementById('showFollow').classList.toggle('on',mode==='follow');
  document.getElementById('showFree').classList.toggle('on',mode==='free');
  document.getElementById('showOverview').classList.toggle('on',mode==='overview');
  document.getElementById('showCode').classList.toggle('on',hood.classList.contains('open'));
}
function setMode(m){
  mode=m;
  if(m==='follow'){if(train.on){train.on=false;railSteps()}if(!audio)try{audio=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}
    caption.style.display='';rail.style.display='';if(cam.dist>40){cam.dist=15.5;cam.tx=hero.position.x;cam.tz=hero.position.z;cam.phi=0.88}goStep(stepI<0?0:stepI);
    if(window.__DECLUTTER)__DECLUTTER.setMode('Following one order');}
  if(m==='free'){caption.style.display='none';rail.style.display='none';
    if(window.__DECLUTTER)__DECLUTTER.setMode('Free camera — drag to look');}
  if(m==='overview'){caption.style.display='none';rail.style.display='none';
    cam.mode='orbit';cam.tx=0;cam.ty=2;cam.tz=0;cam.theta=0;cam.phi=0.96;
    cam.dist=innerWidth<innerHeight?212:118;
    if(window.__DECLUTTER)__DECLUTTER.setMode('Twin: theirs vs ours');}
  syncCamBtns();
}
document.getElementById('showFollow').addEventListener('click',function(){setMode('follow')});
document.getElementById('showFree').addEventListener('click',function(){setMode('free')});
document.getElementById('showOverview').addEventListener('click',function(){setMode('overview')});
document.getElementById('showCode').addEventListener('click',function(){
  hood.classList.toggle('open');syncCamBtns();
  logProc('UNDER-THE-HOOD '+(hood.classList.contains('open')?'opened':'closed'));});
/* also reachable from More sheet */
var sheet=document.getElementById('menuSheet');
if(sheet){var b=el('button',null,'Code + processes — under the hood');b.type='button';
  b.addEventListener('click',function(){hood.classList.add('open');syncCamBtns()});
  var g=el('div','menuGroup');g.innerHTML='<h3>Show, don\u2019t tell</h3>';
  var tb=el('button',null,'Watch a new hire train');tb.type='button';
  tb.addEventListener('click',function(){
    var dock=document.getElementById('dock');if(dock)dock.classList.remove('sheetOpen');
    startTraining('More sheet')});
  var grid=el('div','menuGrid');grid.appendChild(b);grid.appendChild(tb);
  g.appendChild(grid);sheet.appendChild(g);}

/* ---------- 142 skills by journey + People: tap = fly there + it runs a tiny test ---------- */
var STAGE_POS={'Find it':[-10,-12],'Pick it':[-10,-8],'Pack it':[24,8],
               'Ship it':[0,39],'Sell it':[-12,36],'Learn':[0,-40],'People':TRAIN_POS};
var STAGE_STEP={'Find it':1,'Pick it':2,'Pack it':4,'Ship it':7,'Sell it':5,'Learn':6,'People':2};
var sysPanel=document.getElementById('sysPanel');
if(sysPanel){
  var wrap=el('div');wrap.id='showSkills';
  wrap.innerHTML='<h3 style="color:var(--sand);margin:16px 2px 2px;font-size:13px;'+
   'text-transform:uppercase;letter-spacing:.06em">All 142 skills, by journey + People — tap one, camera flies to where it acts</h3>'+
   '<p style="font-size:12.5px;margin:2px">One Scribe agent. Six journey stages plus <b>People</b> — hiring, training, coaching. One plain line each. Tap any skill: camera flies there and it runs a tiny test.</p>';
  ['Find it','Pick it','Pack it','Ship it','Sell it','Learn','People'].forEach(function(stage){
    var list=SKILLS.filter(function(s){return s[2]===stage});
    var sec=el('div','showStage');
    sec.innerHTML='<h3>'+stage+' · '+list.length+' skills</h3>'+
      (stage==='People'?'<p style="font-size:12.5px;margin:2px">Not just packages — the people who move them: hiring, onboarding, training, coaching, scheduling, safety.</p>'+
        '<button type="button" class="showTrain" id="showTrainBtn">▶ Watch a new hire train</button>':'');
    if(stage==='People')sec.querySelector('#showTrainBtn').addEventListener('click',function(){
      var dock=document.getElementById('dock');if(dock)dock.classList.remove('sheetOpen');
      startTraining('People group')});
    list.forEach(function(s){
      var btn=el('button','showSkill');
      btn.type='button';btn.setAttribute('data-slug',s[0]);
      btn.innerHTML='<a class="demo" href="../systems/'+s[0]+'/index.html" '+
        'aria-label="Open full demo">demo ↗</a><b>'+esc(s[1])+'</b><small>'+esc(s[3])+'</small>';
      btn.addEventListener('click',function(ev){
        if(ev.target.closest('a'))return;
        var dock=document.getElementById('dock');if(dock)dock.classList.remove('sheetOpen');
        if(stage==='People'){startTraining('skill: '+s[1]);runSkill(s);
          logProc('SKILL FLY-TO '+s[1]+' @ training station');return}
        setMode('follow');goStep(STAGE_STEP[stage]);
        caption.querySelector('.skill').textContent='Skill: '+s[1]+' — '+s[3]+' · SAMPLE';
        logProc('SKILL FLY-TO '+s[1]+' @ '+stage);
        runSkill(s); /* after goStep so the hood shows this skill running */
      });
      sec.appendChild(btn);
    });
    wrap.appendChild(sec);
  });
  sysPanel.appendChild(wrap);
}

/* first-3-seconds: snap straight onto hero, no overview drift */
hero.position.set(CX,0,-18);fromPos=[0,-18];cam.tx=CX;cam.tz=-18;cam.ty=2.2;cam.dist=innerWidth<innerHeight?15.5:14;cam.phi=0.88;camTheta=0.2;cam.theta=0.2;
setMode('follow');
logProc('SHOW layer live — following order #'+orderNo+' on our floor');
window.__SHOW={state:function(){return{mode:mode,step:stepI,rail:STEPS[stepI]&&STEPS[stepI].rail,
  hero:[Math.round(hero.position.x),Math.round(hero.position.z)],
  camTx:Math.round(cam.tx),camTz:Math.round(cam.tz),camDist:Math.round(cam.dist),
  hoodOpen:hood.classList.contains('open'),
  caption:caption.querySelector('.act').textContent,
  logLines:logLines.length,skills:document.querySelectorAll('.showSkill').length}},
  goStep:goStep,setMode:setMode,startTraining:startTraining,runSkill:runSkill,
  skillsData:SKILLS,
  groups:function(){var g={};SKILLS.forEach(function(x){g[x[2]]=(g[x[2]]||0)+1});return g},
  trainState:function(){return{on:train.on,phase:train.phase,
    rail:TRAIN_PHASES[train.phase]&&TRAIN_PHASES[train.phase].rail,
    hire:[Math.round(hire.position.x),Math.round(hire.position.z)]}}};
});
})();
