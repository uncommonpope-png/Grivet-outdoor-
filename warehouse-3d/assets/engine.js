/*
 * engine-source.js — Mock Grivet Warehouse digital twin (Builder B)
 * =====================================================================
 * SAMPLE / MOCK SIMULATION ONLY. Nothing here is Grivet Outdoors' real
 * catalog, stock, staff, error rates, volumes, or financials. There are
 * NO revenue figures and NO build prices anywhere in this engine; the
 * only money modeled is sample refund dollars (correct / leaked /
 * overcharged) under a labeled SAMPLE refund policy. Nobody is named
 * as owner of anything. Nothing is deployed, nothing is sent anywhere.
 *
 * Current-state baseline: Grivet uses NO AI currently, so mode
 * 'manual' (all systems off) is "Grivet today — no AI systems" and
 * mode 'ai' / 'custom' is the simulated alternative. Every system
 * toggle has its own distinct, measurable lever (see MW_SYSTEM_EFFECTS)
 * so switching ONE system on/off visibly changes the flow.
 *
 * Interface contract (plain JS, browser + Node):
 *   runSimulation(config) -> {config, modeLabel, demand, demandFingerprint,
 *                             events, score, catalogEnd, assumptionsUsed}
 *   compareModes(config)  -> {manual, ai, demandIdentical}
 *   aval(key, fallback)   -> assumption value (nested dotted paths OK,
 *                            leaves may be {value,label,source,unit} or plain)
 *   calculateRefund(price)-> sample correct refund dollars
 *   mulberry32(seed)      -> deterministic RNG function
 *
 * Inputs are read from globals when present (buildMockCatalog(),
 * MOCK_ASSUMPTIONS, MOCK_STAFF, MOCK_CHANNELS — e.g. catalog-source.js
 * inlined before this file). With no globals, a small built-in SAMPLE
 * fallback catalog/assumptions/staff/channels is used so the engine
 * also runs standalone in Node tests.
 *
 * Fairness: the demand stream (orders, returns, inbound, questions,
 * listings, counts, FBA cartons) is generated FIRST from the seed,
 * independent of mode/systems. Processing outcomes then draw from a
 * separate seeded stream, a fixed number of rolls per demand item, so
 * the same seed+volume gives identical demand in manual and AI, and
 * toggling a system moves outcomes monotonically on the same rolls.
 *
 * Score numbers are derived FROM the events (counts/sums/averages of
 * event fields), so every headline number reconciles with the feed.
 *
 * Scanner layer (SAMPLE): physical scans happen in every mode — pick,
 * pack-verify, receiving, returns, FBA-prep and cycle-count scans are
 * emitted as `scanEvents` in the shared scan shape {event_id,
 * timestamp, operator_id, station_id, location, scan_type, sku, size,
 * width, bin, expected, result, order_id} (plus recorded/operator_label/
 * day/minute/isSample). The headline config toggle `scanToScribe`
 * ("Every scan -> Scribe") decides whether anyone records them:
 *   ON  — every scan is recorded to the Scribe, the scan gate catches
 *         wrong size/width at the pick scan (sample catch rate), and
 *         owner questions can answer from scan-level truth.
 *   OFF — scans still happen (scansTotal > 0) but recorded=false for
 *         every scan, the gate does not catch, only the sample human
 *         spot-check catches a few at pack, and the rest ship. The
 *         Scribe is blind to scan-level truth.
 * Manual mode (Grivet today) always forces scanToScribe=false; 'ai'
 * defaults it on; 'custom' defaults it off unless explicitly set, so
 * the toggle's effect is measurable on its own. Scan generation uses
 * no processing rolls, so demand and every pre-existing outcome stream
 * stay aligned across the toggle.
 */

/* ------------------------------------------------------------------ */
/* Systems — keys are the contract shared with the UI chips.          */
/* ------------------------------------------------------------------ */
var MW_ALL_SYSTEMS = [
  'returnsGrading', 'inventoryDigest', 'staffAssistant', 'listingQA',
  'fbaPrepQC', 'training', 'pickErrorDigest', 'cycleCounts',
  'deflection', 'compliance',
  'receivingQC', 'slotting', 'orderRouting', 'packVerifier',
  'transferPlanner', 'seasonality', 'markdown', 'scheduler', 'kpi',
  'fitIntake', 'reviewMining', 'priceMapMonitor'
];

/* What each toggle distinctly does in the simulation (SAMPLE effects). */
var MW_SYSTEM_EFFECTS = {
  returnsGrading: 'Sample: grading minutes and door-to-refund cycle drop, refund-mistake and wrong-grade restock rates drop.',
  inventoryDigest: 'Sample: stale-stock oversells drop; daily digest flags aging/low-stock units.',
  staffAssistant: 'Sample: questions answered fast from policy docs instead of waiting on a lead.',
  listingQA: 'Sample: listing errors caught before publish; listing minutes drop.',
  fbaPrepQC: 'Sample: FBA prep errors caught at QC sign-off; prep minutes per unit drop.',
  training: 'Sample: base pick/grading/listing error rates drop; training sessions appear in the flow.',
  pickErrorDigest: 'Sample: repeat pick errors are digested daily and decline over days; more errors caught before ship.',
  cycleCounts: 'Sample: more bins counted, more variances found, fewer oversells from wrong counts.',
  deflection: 'Sample: common customer questions answered instantly; fewer complaints.',
  compliance: 'Sample: compliance checks run daily; account-risk and restock/FBA incidents drop.',
  receivingQC: 'Sample: inbound defects/variances caught at receiving; receiving minutes drop.',
  slotting: 'Sample: pick minutes drop (fast movers near pack); slotting moves appear in the flow.',
  orderRouting: 'Sample: late orders and split shipments drop.',
  packVerifier: 'Sample: wrong size/width caught at pack scan, so fewer errors ship; pack minutes drop.',
  transferPlanner: 'Sample: store/warehouse transfers suggested; fewer oversells and store stockouts.',
  seasonality: 'Sample: seasonal forecast flags stock risk early; late orders drop, aging flagged sooner.',
  markdown: 'Sample: aging units flagged for markdown with sample value-at-risk noted.',
  scheduler: 'Sample: staff hours and late orders drop (right people on the right queue).',
  kpi: 'Sample: small across-the-board improvement plus a daily KPI snapshot.',
  fitIntake: 'Sample: some returns become size exchanges instead of refunds; fewer complaints. (Demand returns arrived stay identical.)',
  reviewMining: 'Sample: review themes mined daily; complaints drop.',
  priceMapMonitor: 'Sample: MAP-price listing errors specifically caught; MAP alerts appear in the flow.'
};

var MW_SCORE_FIELDS = [
  'ordersArrived', 'ordersShipped', 'ordersLate', 'errorsShipped',
  'errorsCaught', 'oversells', 'returnsArrived', 'returnsProcessed',
  'refundCorrectDollars', 'refundLeakedDollars',
  'refundOverchargedDollars', 'returnsCycleHrsAvg', 'staffHours',
  'complaints', 'accountRiskEvents', 'listingsPublished',
  'listingErrorsShipped', 'listingErrorsCaught', 'questionsAsked',
  'questionsAnsweredFast', 'questionsWaiting', 'agingUnitsFlagged',
  'fbaCartons', 'fbaErrorsShipped', 'fbaErrorsCaught',
  'restockMistakes', 'inboundCartons', 'variancesFound',
  'scansTotal', 'scansRecorded', 'scanGateCatches',
  'scanMismatchesShipped', 'scanDollarsProtectedSample'
];

var MW_SCAN_TYPES = [
  'pick_scan', 'pack_verify_scan', 'receiving_scan', 'return_scan',
  'fba_prep_scan', 'cycle_count_scan'
];
var MW_SCAN_RESULTS = [
  'match', 'mismatch', 'mismatch_caught', 'mismatch_caught_by_hand',
  'mismatch_shipped', 'variance_found'
];

var MW_ZONES = ['receiving', 'bins', 'pick', 'pack', 'returns', 'fba', 'office', 'stores'];

/* Wave 5: 8 locations individually modeled (SAMPLE). LOC1 is the warehouse;
   LOC2-LOC8 are stores with distinct sample demand weights, staffing, and
   daily order capacity, so a surge lands unevenly instead of as an average.
   Names stay generic (sample) — no real store names are claimed. */
var MW_LOCATIONS = [
  { id: 'LOC1', name: 'Location 1 · Warehouse (sample)', kind: 'warehouse', storeWeight: 0,    sampleStaffOnShift: 42, sampleCapacityOrdersPerDay: 900 },
  { id: 'LOC2', name: 'Location 2 · Store (sample)', kind: 'store', storeWeight: 0.28, sampleStaffOnShift: 11, sampleCapacityOrdersPerDay: 70 },
  { id: 'LOC3', name: 'Location 3 · Store (sample)', kind: 'store', storeWeight: 0.22, sampleStaffOnShift: 9,  sampleCapacityOrdersPerDay: 55 },
  { id: 'LOC4', name: 'Location 4 · Store (sample)', kind: 'store', storeWeight: 0.14, sampleStaffOnShift: 8,  sampleCapacityOrdersPerDay: 40 },
  { id: 'LOC5', name: 'Location 5 · Store (sample)', kind: 'store', storeWeight: 0.12, sampleStaffOnShift: 10, sampleCapacityOrdersPerDay: 35 },
  { id: 'LOC6', name: 'Location 6 · Store (sample)', kind: 'store', storeWeight: 0.10, sampleStaffOnShift: 7,  sampleCapacityOrdersPerDay: 30 },
  { id: 'LOC7', name: 'Location 7 · Store (sample)', kind: 'store', storeWeight: 0.08, sampleStaffOnShift: 8,  sampleCapacityOrdersPerDay: 25 },
  { id: 'LOC8', name: 'Location 8 · Store (sample)', kind: 'store', storeWeight: 0.06, sampleStaffOnShift: 6,  sampleCapacityOrdersPerDay: 20 }
];
/* Wave 5 scenarios (SAMPLE demand shapes; same-seed manual vs AI fairness
   is preserved because the scenario shapes demand before systems run). */
var MW_SCENARIOS = {
  standard: { id: 'standard', label: 'Standard week (SAMPLE)',
    note: 'Flat sample demand at the slider volume.' },
  peak: { id: 'peak', label: 'Peak day — Black Friday / race weekend surge (SAMPLE)',
    note: 'Day 1 orders x3.0, decaying over the week; returns surge lags to days 3-4; late probability rises on surge days. Sample shape, not a Grivet forecast.' },
  launch: { id: 'launch', label: 'Launch day — limited shoe drop (SAMPLE)',
    note: 'Day 1 orders x2.4 concentrated on a small launch SKU pool (70% of day-1 orders), so allocation pressure and oversell risk concentrate on those sizes. Sample shape, not a real drop.' }
};
function mwScenarioProfile(scenario, day) {
  if (scenario === 'peak') {
    return {
      orders: [3.0, 2.2, 1.5, 1.2][day - 1] || 1.1,
      returns: [0.7, 1.0, 1.8, 2.2, 1.6][day - 1] || 1.2,
      questions: [2.5, 2.0, 1.5][day - 1] || 1.1,
      launchShare: 0
    };
  }
  if (scenario === 'launch') {
    return {
      orders: [2.4, 1.6, 1.1][day - 1] || 1.0,
      returns: [0.8, 1.0, 1.4][day - 1] || 1.1,
      questions: [2.2, 1.6, 1.2][day - 1] || 1.0,
      launchShare: [0.7, 0.5, 0.3][day - 1] || 0.15
    };
  }
  return { orders: 1, returns: 1, questions: 1, launchShare: 0 };
}

/* ------------------------------------------------------------------ */
/* Small helpers (mw-prefixed so inlining never collides).            */
/* ------------------------------------------------------------------ */
function mwRound2(n) { return Math.round(n * 100) / 100; }
function mwRound1(n) { return Math.round(n * 10) / 10; }
function mwClamp(n, lo, hi) { return Math.min(hi, Math.max(lo, n)); }
function mwIsNum(v) { return typeof v === 'number' && isFinite(v); }

/* Deterministic RNG — mulberry32. */
function mulberry32(seed) {
  var a = (seed >>> 0) || 1;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Read an optional global input without throwing when absent.
   Explicit typeof checks also resolve top-level const/function
   declarations when this file is inlined into one browser script. */
function mwGlobalCatalogFn() {
  if (typeof buildMockCatalog === 'function') return buildMockCatalog;
  if (typeof globalThis !== 'undefined' && typeof globalThis.buildMockCatalog === 'function') {
    return globalThis.buildMockCatalog;
  }
  return null;
}
function mwGlobalAssumptions() {
  if (typeof MOCK_ASSUMPTIONS !== 'undefined' && MOCK_ASSUMPTIONS) return MOCK_ASSUMPTIONS;
  if (typeof globalThis !== 'undefined' && globalThis.MOCK_ASSUMPTIONS) return globalThis.MOCK_ASSUMPTIONS;
  return null;
}
function mwGlobalStaff() {
  if (typeof MOCK_STAFF !== 'undefined' && MOCK_STAFF) return MOCK_STAFF;
  if (typeof globalThis !== 'undefined' && globalThis.MOCK_STAFF) return globalThis.MOCK_STAFF;
  return null;
}
function mwGlobalChannels() {
  if (typeof MOCK_CHANNELS !== 'undefined' && MOCK_CHANNELS) return MOCK_CHANNELS;
  if (typeof globalThis !== 'undefined' && globalThis.MOCK_CHANNELS) return globalThis.MOCK_CHANNELS;
  return null;
}

/* Find an assumption leaf by dotted path ('picking.pickErrorRateManual'),
   by flat key (recursive search), or in an array of {key,value} entries.
   Returns the raw leaf (object or plain value) or undefined. */
function mwFindAssumptionLeaf(key) {
  var root = mwGlobalAssumptions();
  if (!root || !key) return undefined;
  var parts = String(key).split('.');
  var node = root;
  var ok = true;
  for (var i = 0; i < parts.length; i++) {
    if (node && typeof node === 'object' && parts[i] in node) node = node[parts[i]];
    else { ok = false; break; }
  }
  if (ok && node !== undefined) return node;
  /* Flat / last-segment recursive search (also handles array form). */
  var wanted = parts[parts.length - 1];
  var found;
  (function walk(n, depth) {
    if (found !== undefined || !n || typeof n !== 'object' || depth > 6) return;
    if (Array.isArray(n)) {
      for (var j = 0; j < n.length; j++) {
        var e = n[j];
        if (e && typeof e === 'object' && (e.key === wanted || e.key === key)) { found = e; return; }
        walk(e, depth + 1);
        if (found !== undefined) return;
      }
      return;
    }
    if (wanted in n) { found = n[wanted]; return; }
    var keys = Object.keys(n);
    for (var k = 0; k < keys.length; k++) {
      walk(n[keys[k]], depth + 1);
      if (found !== undefined) return;
    }
  })(root, 0);
  return found;
}

/* aval(key, fallback): numeric assumption value. Leaves may be
   {value,label,source,unit} or a plain number. */
function aval(key, fallback) {
  var leaf = mwFindAssumptionLeaf(key);
  var v = (leaf && typeof leaf === 'object') ? leaf.value : leaf;
  return mwIsNum(v) ? v : fallback;
}

/* Record one assumption actually used, with its SAMPLE label/source. */
function mwAssump(registry, key, fallback) {
  var leaf = mwFindAssumptionLeaf(key);
  var value = aval(key, fallback);
  if (leaf && typeof leaf === 'object' && mwIsNum(leaf.value)) {
    registry[key] = {
      value: value,
      label: leaf.label || ('SAMPLE assumption: ' + key),
      source: leaf.source || 'SAMPLE assumption (mock data layer)',
      unit: leaf.unit || null,
      isSample: true
    };
  } else {
    registry[key] = {
      value: value,
      label: 'SAMPLE assumption (engine fallback): ' + key,
      source: 'Illustrative sample built into the engine; replace with real logs.',
      unit: null,
      isSample: true
    };
  }
  return value;
}

/* Sample correct refund: price x (1 - restocking fee) - label fee.
   Defaults are the labeled SAMPLE policy: 15% restocking + $8.95 label,
   i.e. price*0.85 - 8.95. (Policy conflict flagged in the mock data
   layer: returns page vs FAQ disagree — confirm before real use.) */
function calculateRefund(price) {
  var feeRate = aval('returnsAndRefunds.restockingFeeSample', 0.15);
  var labelFee = aval('returnsAndRefunds.returnLabelFeeSample', 8.95);
  return Math.max(0, mwRound2(price * (1 - feeRate) - labelFee));
}

/* ------------------------------------------------------------------ */
/* Fallback SAMPLE inputs (standalone Node / no catalog file).        */
/* ------------------------------------------------------------------ */
function mwFallbackCatalog() {
  var out = [];
  var sizes = [8, 8.5, 9, 9.5, 10, 10.5, 11, 12];
  for (var m = 0; m < 6; m++) {
    for (var s = 0; s < sizes.length; s++) {
      var core = sizes[s] >= 9 && sizes[s] <= 11;
      out.push({
        sku: 'SAMPLE-SHOE-' + (m + 1) + '-M' + String(sizes[s]).replace('.', '5') + 'D',
        brand: 'Sample Brand', model: 'Sample Model ' + (m + 1),
        gender: 'M', size: sizes[s], width: 'D', color: 'Sample',
        retail: 110 + m * 12, map: 110 + m * 12,
        bin: 'S-' + (m + 1) + '-' + (s + 1),
        stockWH: (m < 2 && core) ? 3 + ((m + s) % 4) : (core ? 8 + ((m * 3 + s) % 9) : (s % 4)),
        stockStore: core ? 2 : 0,
        stockFBA: core ? 6 : 1,
        grade: 'new',
        ageDays: m >= 4 ? 200 + s * 20 : 30 + s * 10,
        isSample: true
      });
    }
  }
  return out;
}
function mwFallbackStaff() {
  return ['Mock Staff A', 'Mock Staff B', 'Mock Staff C', 'Mock Staff D',
          'Mock Staff E', 'Mock Staff F'].map(function (n) {
    return { name: n, isMock: true, role: 'sample', skill: 0.8, signedOff: [] };
  });
}
function mwFallbackChannels() {
  return [
    { id: 'shopify', label: 'Shopify (own store)', fulfillment: 'warehouse', mixShareSample: 0.34, returnRateSample: 0.24, isSample: true },
    { id: 'amazon-fba', label: 'Amazon FBA', fulfillment: 'amazon', mixShareSample: 0.24, returnRateSample: 0.28, isSample: true },
    { id: 'amazon-seller-fulfilled', label: 'Amazon seller-fulfilled', fulfillment: 'warehouse', mixShareSample: 0.14, returnRateSample: 0.28, isSample: true },
    { id: 'ebay', label: 'eBay', fulfillment: 'warehouse', mixShareSample: 0.10, returnRateSample: 0.26, isSample: true },
    { id: 'stores', label: 'Stores (POS)', fulfillment: 'store', mixShareSample: 0.18, returnRateSample: 0.10, isSample: true }
  ];
}

/* Normalize catalog rows from buildMockCatalog() (or fallback) into
   engine rows. Never mutates the source rows. */
function mwNormalizeCatalog(raw) {
  var rows = Array.isArray(raw) ? raw
    : (raw && (raw.items || raw.skus || raw.catalog)) || [];
  var out = [];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i] || {};
    var stockWH = mwIsNum(r.stockWH) ? r.stockWH
      : mwIsNum(r.stock) ? r.stock
      : mwIsNum(r.qty) ? r.qty
      : mwIsNum(r.onHand) ? r.onHand : 5;
    out.push({
      sku: String(r.sku || r.id || ('SAMPLE-SKU-' + (i + 1))),
      brand: r.brand || 'Sample', model: r.model || r.name || r.title || 'Sample shoe',
      gender: r.gender || null, size: mwIsNum(r.size) ? r.size : null,
      width: r.width || null, color: r.color || null,
      retail: mwIsNum(r.retail) ? r.retail : mwIsNum(r.price) ? r.price : 130,
      map: mwIsNum(r.map) ? r.map : (mwIsNum(r.retail) ? r.retail : 130),
      bin: r.bin || null,
      stockWH: Math.max(0, Math.round(stockWH)),
      stockStore: Math.max(0, Math.round(mwIsNum(r.stockStore) ? r.stockStore : 0)),
      stockFBA: Math.max(0, Math.round(mwIsNum(r.stockFBA) ? r.stockFBA : 0)),
      grade: r.grade || 'new',
      ageDays: mwIsNum(r.ageDays) ? r.ageDays : mwIsNum(r.agingDays) ? r.agingDays : 60,
      isSample: true
    });
  }
  return out.length ? out : mwNormalizeCatalog(mwFallbackCatalog());
}

function mwNormalizeChannels(raw) {
  var rows = Array.isArray(raw) && raw.length ? raw : mwFallbackChannels();
  return rows.map(function (c, i) {
    if (typeof c === 'string') {
      return { id: c, label: c, fulfillment: 'warehouse', mix: 1, returnRate: 0.24, isSample: true };
    }
    var id = String(c.id || c.name || ('channel-' + (i + 1)));
    var fulfillment = c.fulfillment ||
      (id.indexOf('fba') >= 0 ? 'amazon' : id.indexOf('store') >= 0 ? 'store' : 'warehouse');
    return {
      id: id,
      label: c.label || id,
      fulfillment: fulfillment,
      mix: mwIsNum(c.mixShareSample) ? c.mixShareSample
        : mwIsNum(c.mix) ? c.mix : mwIsNum(c.share) ? c.share : 1,
      returnRate: mwIsNum(c.returnRateSample) ? c.returnRateSample : 0.24,
      isSample: true
    };
  });
}

function mwNormalizeStaff(raw) {
  var rows = Array.isArray(raw) && raw.length ? raw : mwFallbackStaff();
  return rows.map(function (s) {
    if (typeof s === 'string') return { name: s, role: 'sample', skill: 0.8, signedOff: [] };
    return {
      name: String(s.name || 'Mock Staff'),
      role: s.role || 'sample',
      skill: mwIsNum(s.skill) ? s.skill : 0.8,
      signedOff: Array.isArray(s.signedOff) ? s.signedOff : []
    };
  });
}

/* ------------------------------------------------------------------ */
/* Config                                                             */
/* ------------------------------------------------------------------ */
function mwNormalizeConfig(config) {
  var c = config || {};
  var mode = (c.mode === 'ai' || c.mode === 'custom' || c.mode === 'manual')
    ? c.mode : (c.systems ? 'custom' : 'manual');
  var systems = {};
  MW_ALL_SYSTEMS.forEach(function (k) {
    systems[k] = mode === 'ai' ? true
      : mode === 'manual' ? false
      : !!(c.systems && c.systems[k]);
  });
  var onCount = MW_ALL_SYSTEMS.filter(function (k) { return systems[k]; }).length;
  /* Headline scanner toggle. Manual (today) never records scans;
     'ai' records by default; 'custom' only when explicitly switched
     on, so its effect can be measured alone. An explicit boolean in
     ai/custom always wins (that is how the UI toggle drives it). */
  var scanToScribe = mode === 'manual' ? false
    : (typeof c.scanToScribe === 'boolean' ? c.scanToScribe : mode === 'ai');
  var scenario = (c.scenario === 'peak' || c.scenario === 'launch')
    ? c.scenario : 'standard';
  return {
    scenario: scenario,
    scenarioLabel: MW_SCENARIOS[scenario].label,
    seed: mwIsNum(c.seed) ? Math.floor(c.seed) : 42,
    days: Math.max(1, Math.floor(mwIsNum(c.days) ? c.days : 1)),
    ordersPerDay: Math.max(0, Math.round(mwIsNum(c.ordersPerDay) ? c.ordersPerDay : 120)),
    returnsRate: mwClamp(mwIsNum(c.returnsRate) ? c.returnsRate : 0.24, 0, 1),
    staffLevel: mwClamp(mwIsNum(c.staffLevel) ? c.staffLevel : 1, 0.6, 1.4),
    mode: mode,
    systems: systems,
    systemsOn: onCount,
    scanToScribe: scanToScribe,
    label: onCount === 0 && !scanToScribe
      ? 'Grivet today — no AI systems (SAMPLE manual baseline)'
      : onCount === 0 && scanToScribe
        ? 'Every scan recorded to the Scribe only (SAMPLE simulation)'
        : onCount === MW_ALL_SYSTEMS.length && scanToScribe
          ? 'All sample AI systems on, every scan to the Scribe (SAMPLE simulation)'
          : 'Custom mix — ' + onCount + ' of ' + MW_ALL_SYSTEMS.length +
            ' sample systems on, scans ' +
            (scanToScribe ? 'recorded to the Scribe' : 'not recorded') +
            ' (SAMPLE simulation)',
    isSample: true
  };
}

/* ------------------------------------------------------------------ */
/* Demand generation — seed only, independent of mode/systems.       */
/* ------------------------------------------------------------------ */
function mwWeightedPicker(items, weightFn) {
  var cum = [], total = 0;
  for (var i = 0; i < items.length; i++) {
    total += Math.max(0.0001, weightFn(items[i], i));
    cum.push(total);
  }
  return function (rng) {
    var x = rng() * total, lo = 0, hi = cum.length - 1;
    while (lo < hi) {
      var mid = (lo + hi) >> 1;
      if (cum[mid] < x) lo = mid + 1; else hi = mid;
    }
    return items[lo];
  };
}

function mwIsCoreSize(row) {
  if (!mwIsNum(row.size)) return false;
  return row.gender === 'W' ? (row.size >= 7 && row.size <= 9)
    : (row.size >= 9 && row.size <= 11);
}

function mwGenerateDemand(cfg, catalog, channels, A) {
  var rng = mulberry32(cfg.seed);
  var items = [];
  var seq = 0;
  var idCounters = { order: 0, return: 0, inbound: 0, fba: 0, count: 0 };
  function sampleId(kind, prefix) {
    idCounters[kind]++;
    return prefix + String(idCounters[kind]).padStart(5, '0');
  }

  var pickChannel = mwWeightedPicker(channels, function (c) { return c.mix; });
  var pickReturnChannel = mwWeightedPicker(channels, function (c) {
    return c.mix * (0.4 + c.returnRate);
  });
  /* Customers mostly buy listed, in-stock core sizes; a thin slice of
     demand hits zero-stock variants (stale channel listings). */
  function skuPickerFor(pool) {
    return mwWeightedPicker(catalog, function (r) {
      var stock = pool === 'store' ? r.stockStore
        : pool === 'amazon' ? r.stockFBA : r.stockWH;
      var w = mwIsCoreSize(r) ? 3 : 1;
      if (r.grade === 'new') w *= 1.4;
      if (r.ageDays < 180) w *= 1.25;
      w *= stock > 0 ? (1 + Math.min(stock, 10) * 0.35) : 0.05;
      return w;
    });
  }
  var pickSkuWH = skuPickerFor('warehouse');
  var pickSkuStore = skuPickerFor('store');
  var pickSkuFBA = skuPickerFor('amazon');
  var pickSkuAny = mwWeightedPicker(catalog, function (r) {
    return (mwIsCoreSize(r) ? 3 : 1) * (r.grade === 'new' ? 1.3 : 1);
  });
  var pickSkuAging = mwWeightedPicker(catalog, function (r) {
    return 0.2 + (r.ageDays > A.agingThresholdDays ? 4 : 0) +
      (r.stockWH <= A.lowStockThreshold ? 1.5 : 0);
  });

  var scale = cfg.ordersPerDay / 120;
  /* Wave 5: scenario shapes demand per day. Standard profile is all 1s,
     so standard demand is byte-identical to the pre-wave-5 stream. */
  function perDayFor(day) {
    var prof = mwScenarioProfile(cfg.scenario, day);
    return {
      orders: Math.round(cfg.ordersPerDay * prof.orders),
      returns: Math.round(cfg.ordersPerDay * cfg.returnsRate * prof.returns),
      questions: cfg.ordersPerDay === 0 ? 0
        : Math.max(1, Math.round(A.questionsPerDay * scale * prof.questions)),
      listings: cfg.ordersPerDay === 0 ? 0
        : Math.max(2, Math.round(16 * scale)),
      inbound: cfg.ordersPerDay === 0 ? 0
        : Math.max(1, Math.round(10 * scale)),
      fba: cfg.ordersPerDay === 0 ? 0
        : Math.max(1, Math.round(8 * scale)),
      counts: 8,
      launchShare: prof.launchShare
    };
  }
  /* Launch pool: small deterministic set of new core-size SKUs (SAMPLE). */
  var launchPool = catalog.filter(function (r) {
    return r.grade === 'new' && mwIsCoreSize(r) &&
      (r.stockWH + r.stockStore + r.stockFBA) > 0;
  }).sort(function (a, b) { return a.sku.localeCompare(b.sku); }).slice(0, 12);
  if (!launchPool.length) launchPool = catalog.slice(0, 12);
  var pickLaunchSku = mwWeightedPicker(launchPool, function (r) {
    return mwIsCoreSize(r) ? 3 : 1;
  });

  var questionTopics = [
    'sample question: which width for a wide forefoot?',
    'sample question: is this size in stock at the store?',
    'sample question: how do returns work if I ran in them?',
    'sample question: marathon shoe vs daily trainer?',
    'sample question: where is my order?',
    'sample question: do you price-match MAP listings?'
  ];
  var returnReasons = [
    'sample return: wrong size', 'sample return: wrong width',
    'sample return: heel slip', 'sample return: changed mind',
    'sample return: ran in them, not right'
  ];
  var listingKinds = ['new-listing', 'map-price-update', 'title-size-fix', 'photo-refresh'];

  function minuteInDay() { return Math.floor(rng() * 540); } /* 08:00-17:00 */

  var totals = { orders: 0, returns: 0, inbound: 0, questions: 0, listings: 0 };
  var perDayOrders = [];
  for (var day = 1; day <= cfg.days; day++) {
    var i, ch, row;
    var perDay = perDayFor(day);
    totals.orders += perDay.orders; totals.returns += perDay.returns;
    totals.inbound += perDay.inbound; totals.questions += perDay.questions;
    totals.listings += perDay.listings; perDayOrders.push(perDay.orders);
    for (i = 0; i < perDay.orders; i++) {
      ch = pickChannel(rng);
      row = ch.fulfillment === 'store' ? pickSkuStore(rng)
        : ch.fulfillment === 'amazon' ? pickSkuFBA(rng) : pickSkuWH(rng);
      /* Launch concentration draws only in the launch scenario, so the
         standard/peak demand streams keep their exact roll alignment. */
      if (perDay.launchShare > 0 && rng() < perDay.launchShare) {
        row = pickLaunchSku(rng);
      }
      items.push({ kind: 'order', seq: seq++, day: day, minute: minuteInDay(),
        channel: ch.id, fulfillment: ch.fulfillment, sku: row.sku,
        orderId: sampleId('order', 'SAMPLE-ORD-') });
    }
    for (i = 0; i < perDay.returns; i++) {
      ch = pickReturnChannel(rng);
      row = pickSkuAny(rng);
      items.push({ kind: 'return', seq: seq++, day: day, minute: minuteInDay(),
        channel: ch.id, fulfillment: ch.fulfillment, sku: row.sku,
        refId: sampleId('return', 'SAMPLE-RET-'),
        reason: returnReasons[Math.floor(rng() * returnReasons.length)] });
    }
    for (i = 0; i < perDay.questions; i++) {
      ch = pickChannel(rng);
      items.push({ kind: 'question', seq: seq++, day: day, minute: minuteInDay(),
        channel: ch.id, fulfillment: ch.fulfillment, sku: pickSkuAny(rng).sku,
        topic: questionTopics[Math.floor(rng() * questionTopics.length)] });
    }
    for (i = 0; i < perDay.listings; i++) {
      ch = pickChannel(rng);
      if (ch.fulfillment === 'store') ch = channels[0];
      row = pickSkuAging(rng);
      items.push({ kind: 'listing', seq: seq++, day: day, minute: minuteInDay(),
        channel: ch.id, fulfillment: ch.fulfillment, sku: row.sku,
        listingKind: listingKinds[Math.floor(rng() * listingKinds.length)] });
    }
    for (i = 0; i < perDay.inbound; i++) {
      row = pickSkuAny(rng);
      items.push({ kind: 'inbound', seq: seq++, day: day, minute: minuteInDay(),
        channel: null, fulfillment: 'warehouse', sku: row.sku,
        refId: sampleId('inbound', 'SAMPLE-INB-'),
        units: 6 + Math.floor(rng() * 19) });
    }
    for (i = 0; i < perDay.fba; i++) {
      row = pickSkuFBA(rng);
      items.push({ kind: 'fba', seq: seq++, day: day, minute: minuteInDay(),
        channel: 'amazon-fba', fulfillment: 'amazon', sku: row.sku,
        refId: sampleId('fba', 'SAMPLE-FBA-'),
        units: 8 + Math.floor(rng() * 17) });
    }
    for (i = 0; i < perDay.counts; i++) {
      row = pickSkuAging(rng);
      items.push({ kind: 'count', seq: seq++, day: day, minute: minuteInDay(),
        channel: null, fulfillment: 'warehouse', sku: row.sku,
        refId: sampleId('count', 'SAMPLE-CNT-') });
    }
  }

  /* Wave 5: assign each demand item to one of the 8 modeled locations.
     A separate seeded stream keeps the demand rolls untouched; store
     fulfillment lands in a weighted store, warehouse/amazon/inbound/
     count/listing work lands at the warehouse, returns/questions split. */
  var locRng = mulberry32((cfg.seed ^ 0x51ab3) >>> 0);
  var storeLocs = MW_LOCATIONS.filter(function (l) { return l.kind === 'store'; });
  function pickStoreLoc() {
    var x = locRng(), acc = 0;
    for (var li = 0; li < storeLocs.length; li++) {
      acc += storeLocs[li].storeWeight;
      if (x < acc) return storeLocs[li].id;
    }
    return storeLocs[storeLocs.length - 1].id;
  }
  items.forEach(function (it) {
    if (it.fulfillment === 'store') it.locationId = pickStoreLoc();
    else if (it.kind === 'return' || it.kind === 'question') {
      it.locationId = locRng() < 0.7 ? 'LOC1' : pickStoreLoc();
    } else it.locationId = 'LOC1';
  });

  items.sort(function (a, b) {
    return a.day - b.day || a.minute - b.minute || a.seq - b.seq;
  });

  /* Demand fingerprint: identical iff the demand stream is identical. */
  var h = 2166136261;
  var s = items.map(function (it) {
    return it.kind + '|' + it.day + '|' + it.minute + '|' + it.channel + '|' + it.sku;
  }).join(';');
  for (var k = 0; k < s.length; k++) {
    h ^= s.charCodeAt(k);
    h = Math.imul(h, 16777619);
  }
  return {
    items: items,
    counts: totals,
    perDayOrders: perDayOrders,
    launchSkus: cfg.scenario === 'launch'
      ? launchPool.map(function (r) { return r.sku; }) : [],
    fingerprint: 'sample-demand-' + (h >>> 0).toString(16) + '-' + items.length +
      (cfg.scenario === 'standard' ? '' : '-' + cfg.scenario)
  };
}

/* ------------------------------------------------------------------ */
/* Simulation                                                         */
/* ------------------------------------------------------------------ */
function runSimulation(config) {
  var cfg = mwNormalizeConfig(config);
  var s = cfg.systems;
  var assumptionsUsed = {};

  /* Assumptions (nested SAMPLE leaves from the mock data layer). */
  var A = {
    pickErrorRate: mwAssump(assumptionsUsed, 'picking.pickErrorRateManual', 0.012),
    aiCatchRate: mwAssump(assumptionsUsed, 'picking.aiCatchRate', 0.85),
    pickMinutesManual: mwAssump(assumptionsUsed, 'picking.pickMinutesManual', 4.5),
    pickMinutesWithAI: mwAssump(assumptionsUsed, 'picking.pickMinutesWithAI', 3.2),
    oversellProbManual: mwAssump(assumptionsUsed, 'oversell.oversellProbManual', 0.008),
    oversellProbWithAI: mwAssump(assumptionsUsed, 'oversell.oversellProbWithAI', 0.0015),
    refundMistakeManual: mwAssump(assumptionsUsed, 'returnsAndRefunds.refundMistakeRateManual', 0.06),
    refundMistakeWithAI: mwAssump(assumptionsUsed, 'returnsAndRefunds.refundMistakeRateWithAI', 0.01),
    gradingMinutesManual: mwAssump(assumptionsUsed, 'returnsAndRefunds.gradingMinutesManual', 9),
    gradingMinutesWithAI: mwAssump(assumptionsUsed, 'returnsAndRefunds.gradingMinutesWithAI', 4),
    restockingFee: mwAssump(assumptionsUsed, 'returnsAndRefunds.restockingFeeSample', 0.15),
    labelFee: mwAssump(assumptionsUsed, 'returnsAndRefunds.returnLabelFeeSample', 8.95),
    listingErrorManual: mwAssump(assumptionsUsed, 'listing.listingErrorRateManual', 0.045),
    listingErrorWithAI: mwAssump(assumptionsUsed, 'listing.listingErrorRateWithAI', 0.008),
    listingMinutesManual: mwAssump(assumptionsUsed, 'listing.listingMinutesManual', 18),
    listingMinutesWithAI: mwAssump(assumptionsUsed, 'listing.listingMinutesWithAI', 7),
    questionWaitManual: mwAssump(assumptionsUsed, 'customerQuestions.questionWaitMinutesManual', 240),
    questionWaitWithAI: mwAssump(assumptionsUsed, 'customerQuestions.questionWaitMinutesWithAI', 5),
    questionsPerDay: mwAssump(assumptionsUsed, 'customerQuestions.questionsPerDaySample', 35),
    complaintProb: mwAssump(assumptionsUsed, 'complaintsAndAccountRisk.complaintProbPerError', 0.35),
    accountRiskProb: mwAssump(assumptionsUsed, 'complaintsAndAccountRisk.accountRiskProbPerError', 0.02),
    staffCountSample: mwAssump(assumptionsUsed, 'labor.staffCountSample', 12),
    linesPerOrder: mwAssump(assumptionsUsed, 'volume.linesPerOrderSample', 1.15),
    receiveMinutesManual: mwAssump(assumptionsUsed, 'processingTimes.receiveMinutesPerCaseManual', 14),
    receiveMinutesWithAI: mwAssump(assumptionsUsed, 'processingTimes.receiveMinutesPerCaseWithAI', 9),
    packMinutesManual: mwAssump(assumptionsUsed, 'processingTimes.packMinutesManual', 3.5),
    packMinutesWithAI: mwAssump(assumptionsUsed, 'processingTimes.packMinutesWithAI', 2.8),
    countMinutesManual: mwAssump(assumptionsUsed, 'processingTimes.cycleCountMinutesPerBinManual', 6),
    countMinutesWithAI: mwAssump(assumptionsUsed, 'processingTimes.cycleCountMinutesPerBinWithAI', 3.5),
    fbaMinutesManual: mwAssump(assumptionsUsed, 'processingTimes.fbaPrepMinutesPerUnitManual', 2.2),
    fbaMinutesWithAI: mwAssump(assumptionsUsed, 'processingTimes.fbaPrepMinutesPerUnitWithAI', 1.4),
    returnDaysManual: mwAssump(assumptionsUsed, 'processingTimes.returnProcessingDaysManual', 5),
    returnDaysWithAI: mwAssump(assumptionsUsed, 'processingTimes.returnProcessingDaysWithAI', 2),
    agingThresholdDays: mwAssump(assumptionsUsed, 'inventoryHealth.agingThresholdDays', 180),
    lowStockThreshold: mwAssump(assumptionsUsed, 'inventoryHealth.lowStockThreshold', 2)
  };
  /* Engine-only SAMPLE assumptions (no catalog leaf exists for these). */
  var E = {
    lateProbManual: 0.07, fbaErrorProbManual: 0.14,
    restockWrongProbManual: 0.09, questionFastProbManual: 0.18,
    listingsPerDayAt120: 16, inboundPerDayAt120: 10, fbaPerDayAt120: 8,
    countsPerDay: 8
  };
  Object.keys(E).forEach(function (k) {
    assumptionsUsed['engineSample.' + k] = {
      value: E[k],
      label: 'SAMPLE engine assumption: ' + k,
      source: 'Illustrative sample chosen for the twin; replace with real logs.',
      unit: null, isSample: true
    };
  });

  var catalogFn = mwGlobalCatalogFn();
  var catalog = mwNormalizeCatalog(catalogFn ? catalogFn() : mwFallbackCatalog());
  var channels = mwNormalizeChannels(mwGlobalChannels());
  var staff = mwNormalizeStaff(mwGlobalStaff());
  var bySku = {};
  catalog.forEach(function (r) { bySku[r.sku] = r; });
  /* Launch scenario: a labeled SAMPLE allocation lands before the drop
     (limited pairs per launch SKU). Without it every launch order after
     the first shelf-full is a stock-out; with it, allocation pressure
     shows as oversell risk on the concentrated sizes instead. */
  var launchAllocationUnitsSample = 0;
  if (cfg.scenario === 'launch') {
    catalog.filter(function (r) {
      return r.grade === 'new' && mwIsCoreSize(r) &&
        (r.stockWH + r.stockStore + r.stockFBA) > 0;
    }).sort(function (a, b) { return a.sku.localeCompare(b.sku); })
      .slice(0, 12).forEach(function (r) {
        var allocScale = Math.max(1, cfg.ordersPerDay / 140);
        var wh = Math.round(35 * allocScale), st = Math.round(10 * allocScale);
        r.stockWH += wh; r.stockStore += st; r.stockFBA += st;
        launchAllocationUnitsSample += wh + st + st;
      });
  }
  var stockStart = {};
  catalog.forEach(function (r) {
    stockStart[r.sku] = { wh: r.stockWH, store: r.stockStore, fba: r.stockFBA };
  });

  var demand = mwGenerateDemand(cfg, catalog, channels, A);

  /* ---- per-system probability / minutes levers (all SAMPLE) ---- */
  var kpiMul = s.kpi ? 0.92 : 1;                       /* small, across the board */
  var complaintMul = (s.deflection ? 0.55 : 1) * (s.reviewMining ? 0.75 : 1) *
    (s.fitIntake ? 0.85 : 1) * kpiMul;
  var accountRiskMul = (s.compliance ? 0.45 : 1) * kpiMul *
    (s.priceMapMonitor ? 0.85 : 1);
  /* Oversell: inventoryDigest is the big lever (toward the SAMPLE
     with-AI probability), cycleCounts/transferPlanner/orderRouting/
     seasonality each shave it further; digest+counts also catch a
     would-be oversell before the customer is promised the pair. */
  var oversellRatio = A.oversellProbManual > 0
    ? mwClamp(A.oversellProbWithAI / A.oversellProbManual, 0.02, 1) : 0.2;
  var pOversell = A.oversellProbManual *
    (s.inventoryDigest ? oversellRatio : 1) *
    (s.cycleCounts ? 0.7 : 1) * (s.transferPlanner ? 0.75 : 1) *
    (s.orderRouting ? 0.9 : 1) * (s.seasonality ? 0.9 : 1) * kpiMul;
  var pOversellCatch = mwClamp(0.05 + (s.inventoryDigest ? 0.65 : 0) +
    (s.cycleCounts ? 0.12 : 0) + (s.transferPlanner ? 0.08 : 0), 0, 0.92);
  var pLate = mwClamp(E.lateProbManual * (s.orderRouting ? 0.55 : 1) *
    (s.scheduler ? 0.65 : 1) * (s.seasonality ? 0.8 : 1) *
    (s.slotting ? 0.9 : 1) * kpiMul / cfg.staffLevel, 0.002, 0.5);
  var pickMinutes = Math.max(A.pickMinutesWithAI,
    A.pickMinutesManual - (s.slotting ? 0.6 : 0) -
    (s.pickErrorDigest ? 0.4 : 0) - (s.orderRouting ? 0.3 : 0));
  var packMinutes = s.packVerifier ? A.packMinutesWithAI : A.packMinutesManual;
  var schedulerMul = s.scheduler ? 0.93 : 1;

  var events = [];
  var currentLocationId = 'LOC1'; /* wave 5: stamped onto every event */
  var launchSet = {};
  (demand.launchSkus || []).forEach(function (sku) { launchSet[sku] = true; });
  var proc = mulberry32((cfg.seed ^ 0x9e3779b9) >>> 0);
  var staffCursor = 0;
  function nextStaff(signoffKey) {
    var pool = staff;
    if (signoffKey) {
      var filtered = staff.filter(function (p) {
        return p.signedOff.indexOf(signoffKey) >= 0;
      });
      if (filtered.length) pool = filtered;
    }
    var person = pool[staffCursor % pool.length];
    staffCursor++;
    return person.name;
  }
  function timeLabel(day, minute) {
    var hh = 8 + Math.floor(minute / 60);
    var mm = minute % 60;
    return 'Day ' + day + ' ' + (hh < 10 ? '0' : '') + hh + ':' +
      (mm < 10 ? '0' : '') + mm;
  }
  function emit(day, minute, type, zone, channel, sku, detail, severity, money, staffName, minutes, extra) {
    var m = mwClamp(Math.round(minute), 0, 539);
    var ev = {
      id: null, day: day, minute: m, timeLabel: timeLabel(day, m),
      type: type, zone: zone, channel: channel || null, sku: sku || null,
      detail: 'Sample — ' + detail, severity: severity,
      money: mwIsNum(money) ? mwRound2(money) : null,
      staff: staffName || null,
      minutes: mwRound1((minutes || 0) * schedulerMul / cfg.staffLevel),
      locationId: (extra && extra.locationId) || currentLocationId,
      isSample: true
    };
    if (extra) Object.keys(extra).forEach(function (k) { ev[k] = extra[k]; });
    events.push(ev);
    return ev;
  }
  /* ---- scanner layer: scans happen always; recording is the toggle ----
     Operator/station are derived from the demand item's seq (no rolls
     consumed), so the same item scans at the same station by the same
     mock operator on both sides of the toggle. sku is the expected SKU;
     size/width are what was actually scanned (they differ on a
     mismatch); expected spells out the full expected variant. */
  var scanEvents = [];
  var MW_SCAN_STATIONS = {
    receiving: ['RECV-01', 'RECV-02'], bins: ['BINS-01', 'BINS-02'],
    pick: ['PICK-01', 'PICK-02', 'PICK-03'], pack: ['PACK-01', 'PACK-02'],
    returns: ['RET-01', 'RET-02'], fba: ['FBA-01', 'FBA-02'],
    stores: ['STORE-01', 'STORE-02'], office: ['OFFICE-01']
  };
  function scanOperator(item, signoffKey) {
    var pool = staff;
    if (signoffKey) {
      var filtered = staff.filter(function (p) {
        return p.signedOff.indexOf(signoffKey) >= 0;
      });
      if (filtered.length) pool = filtered;
    }
    var person = pool[Math.abs(item.seq * 7 + item.day) % pool.length];
    var idx = staff.indexOf(person);
    return {
      operator_id: 'mock-op-' + String(idx + 1).padStart(2, '0'),
      operator_label: person.name
    };
  }
  function emitScan(item, minute, scanType, location, row, expected, result, opts) {
    opts = opts || {};
    var m = mwClamp(Math.round(minute), 0, 539);
    var stations = MW_SCAN_STATIONS[location] || ['SCAN-01'];
    var op = scanOperator(item, opts.signoff);
    var scan = {
      event_id: null, /* assigned after chronological sort */
      timestamp: timeLabel(item.day, m),
      operator_id: op.operator_id,
      operator_label: op.operator_label,
      station_id: stations[Math.abs(item.seq) % stations.length],
      location: location,
      scan_type: scanType,
      sku: row ? row.sku : item.sku,
      size: opts.size !== undefined ? opts.size : (row ? row.size : null),
      width: opts.width !== undefined ? opts.width : (row ? row.width : null),
      bin: row ? row.bin : null,
      expected: expected,
      result: result,
      order_id: opts.order_id !== undefined ? opts.order_id
        : (item.orderId || null),
      recorded: cfg.scanToScribe,
      locationId: item.locationId || 'LOC1',
      day: item.day, minute: m, zone: location,
      sampleValueProtected: mwIsNum(opts.sampleValueProtected)
        ? mwRound2(opts.sampleValueProtected) : 0,
      isSample: true
    };
    scanEvents.push(scan);
    return scan;
  }
  function expectedVariant(row) {
    return row.sku + ' size ' + row.size + ' width ' + row.width +
      ' bin ' + (row.bin || 'sample bin');
  }
  function isMarketplace(channel) {
    return !!channel && channel !== 'shopify' && channel !== 'stores';
  }
  /* Complaint + account-risk consequences of a bad outcome, on the
     item's fixed rolls so system toggles move them monotonically. */
  function consequences(item, rolls, kind, minute) {
    var pComplaint = A.complaintProb * complaintMul *
      (kind === 'late' ? 0.4 : kind === 'refund' ? 0.85 : 1);
    if (rolls[6] < pComplaint) {
      emit(item.day, minute + 25, 'complaint',
        item.fulfillment === 'store' ? 'stores' : 'office',
        item.channel, item.sku,
        'customer complaint after ' + kind + ' (sample probability)',
        'error', null, nextStaff('staff-assistant'), 6);
    }
    if (isMarketplace(item.channel) &&
        rolls[7] < A.accountRiskProb * accountRiskMul) {
      emit(item.day, minute + 40, 'account_risk', 'office',
        item.channel, item.sku,
        'marketplace account-health risk event after ' + kind +
          ' (sample probability' + (s.compliance ? '; compliance checks dampen this' : '') + ')',
        'warn', null, nextStaff('compliance'), 5);
    }
  }

  /* Aging pool for digest/markdown/seasonality scans (deterministic). */
  var agingPool = catalog.filter(function (r) {
    return r.ageDays > A.agingThresholdDays && (r.stockWH + r.stockStore) > 0;
  }).sort(function (a, b) { return b.ageDays - a.ageDays; });
  if (!agingPool.length) agingPool = catalog.slice(0, 12);

  /* ---------------- main processing loop ---------------- */
  demand.items.forEach(function (item) {
    currentLocationId = item.locationId || 'LOC1';
    /* Fixed rolls per item, drawn before branching: alignment across
       modes is what makes every toggle's effect monotonic + fair. */
    var rolls = [];
    for (var ri = 0; ri < 10; ri++) rolls.push(proc());
    var row = bySku[item.sku] || catalog[0];
    var day = item.day, min = item.minute;

    if (item.kind === 'order') {
      var zone = item.fulfillment === 'store' ? 'stores'
        : item.fulfillment === 'amazon' ? 'fba' : 'pick';
      emit(day, min, 'order_arrived', zone, item.channel, item.sku,
        'order arrived via ' + item.channel + ' for ' + row.brand + ' ' +
          row.model + ' size ' + row.size + ' width ' + row.width,
        'info', null, null, 0, { order_id: item.orderId });
      var poolKey = item.fulfillment === 'store' ? 'stockStore'
        : item.fulfillment === 'amazon' ? 'stockFBA' : 'stockWH';
      var poolStock = row[poolKey];
      /* Launch allocation pressure: launch SKUs oversell far more easily
         (every channel promised the same limited sizes); system toggles
         still shave pOversell underneath, so they measurably matter. */
      var pOversellItem = launchSet[item.sku]
        ? Math.min(0.5, pOversell * 8) : pOversell;
      var oversell = rolls[0] < pOversellItem || poolStock <= 0;
      if (oversell && poolStock <= 0 && s.transferPlanner &&
          (row.stockWH + row.stockStore + row.stockFBA) > 0 && rolls[1] < 0.75) {
        /* Transfer planner rescues the sale from another pool. */
        var fromKey = row.stockStore > 0 && poolKey !== 'stockStore' ? 'stockStore'
          : row.stockWH > 0 && poolKey !== 'stockWH' ? 'stockWH' : 'stockFBA';
        row[fromKey]--;
        emit(day, min + 12, 'transfer_suggested', 'stores', item.channel, item.sku,
          'transfer planner found the pair in another pool and moved it (sample)',
          'caught', null, nextStaff('picking'), 5);
        oversell = false;
        poolStock = 1; /* rescued: ship below without double-decrement */
        item._rescued = true;
      } else if (oversell && rolls[1] < pOversellCatch) {
        emit(day, min + 10, 'error_caught', 'office', item.channel, item.sku,
          'stale-stock oversell caught before promising the pair; listing corrected (sample)',
          'caught', null, nextStaff('cycle-count'), 4, { order_id: item.orderId });
        return;
      } else if (oversell) {
        emit(day, min + 18, 'oversell', zone, item.channel, item.sku,
          'oversold: channel showed stock that was not there (sample stale-stock failure)',
          'error', null, nextStaff('picking'), 7, { order_id: item.orderId });
        consequences(item, rolls, 'oversell', min + 18);
        return;
      }
      if (!item._rescued) row[poolKey] = Math.max(0, row[poolKey] - 1);
      /* Pick error: training/kpi lower the base rate; pickErrorDigest
         learns over days (repeat errors decline). The catch itself is
         the scanner gate: with every scan recorded to the Scribe, the
         gate compares scanned vs expected and catches at the sample
         aiCatchRate (packVerifier / pickErrorDigest raise it further);
         with recording off there is no gate — only the sample human
         spot-check at pack catches a few, and the rest ship. */
      var digestLearn = s.pickErrorDigest
        ? Math.max(0.45, 1 - 0.14 * (day - 1)) : 1;
      var pPickErr = A.pickErrorRate * (s.training ? 0.7 : 1) * kpiMul *
        digestLearn * (item.fulfillment === 'amazon' ? 0.35 : 1);
      var pCatchRecorded = mwClamp(Math.max(A.aiCatchRate,
        0.15 + (s.packVerifier ? 0.45 : 0) +
        (s.pickErrorDigest ? 0.35 : 0) + (s.training ? 0.05 : 0)), 0, 0.96);
      var pCatchUnrecorded = mwClamp(0.15 + (s.training ? 0.05 : 0), 0, 0.96);
      var pPickCatch = cfg.scanToScribe ? pCatchRecorded : pCatchUnrecorded;
      var pickError = rolls[2] < pPickErr;
      var pickCaught = pickError && rolls[3] < pPickCatch;
      var gateCaught = pickCaught && cfg.scanToScribe;
      var pLateItem = cfg.scenario === 'peak'
        ? Math.min(0.6, pLate * (day === 1 ? 2.2 : day === 2 ? 1.6 : 1.2))
        : pLate;
      var late = rolls[4] < pLateItem;
      var orderMinutes = item.fulfillment === 'amazon' ? 0.5
        : item.fulfillment === 'store' ? 3
        : (pickMinutes + packMinutes) * A.linesPerOrder;
      /* The two physical scans every shipped order makes. A wrong
         pick scans as the neighboring half-size (sample mismatch). */
      var pickLoc = zone;
      var packLoc = item.fulfillment === 'warehouse' ? 'pack' : zone;
      var wrongSize = mwIsNum(row.size) ? mwRound1(row.size + 0.5) : row.size;
      emitScan(item, min + 18, 'pick_scan', pickLoc, row,
        expectedVariant(row),
        !pickError ? 'match' : gateCaught ? 'mismatch_caught' : 'mismatch',
        { signoff: 'picking',
          size: pickError ? wrongSize : row.size,
          sampleValueProtected: gateCaught ? row.retail : 0 });
      emitScan(item, min + 24, 'pack_verify_scan', packLoc, row,
        expectedVariant(row),
        !pickError || gateCaught ? 'match'
          : pickCaught ? 'mismatch_caught_by_hand' : 'mismatch_shipped',
        { signoff: 'packing',
          size: pickError && !gateCaught ? wrongSize : row.size });
      emit(day, min + 30, 'order_shipped', packLoc,
        item.channel, item.sku,
        'order shipped' + (late ? ' LATE against sample cutoff' : ' on time') +
          ' (sample)',
        late ? 'warn' : 'good', null, nextStaff('packing'), orderMinutes,
        { late: late, order_id: item.orderId });
      if (pickError) {
        if (pickCaught) {
          emit(day, min + 22, 'error_caught',
            gateCaught ? pickLoc : 'pack', item.channel, item.sku,
            gateCaught
              ? 'wrong size/width caught at the scan gate before shipping; ' +
                'scan recorded to the Scribe (sample)'
              : 'wrong size/width caught before shipping at pack check by hand; ' +
                'the scan itself was not recorded (sample)',
            'caught', null, nextStaff('packing'), 3,
            { order_id: item.orderId, scanGate: gateCaught });
        } else {
          emit(day, min + 32, 'pick_error_shipped', 'pack', item.channel, item.sku,
            'wrong size/width shipped to customer (sample pick error; ' +
              (cfg.scanToScribe
                ? 'scan gate missed it, mismatch is on the Scribe record'
                : 'scan happened but nobody recorded it') + ')',
            'error', null, nextStaff('picking'), 2,
            { order_id: item.orderId });
          consequences(item, rolls, 'pick error', min + 32);
        }
      } else if (late) {
        consequences(item, rolls, 'late', min + 30);
      }
      if (s.orderRouting && rolls[5] < 0.06) {
        emit(day, min + 15, 'split_avoided', 'office', item.channel, item.sku,
          'order routing kept the order in one shipment instead of splitting (sample)',
          'good', null, nextStaff('picking'), 1);
      }
      return;
    }

    if (item.kind === 'return') {
      emit(day, min, 'return_arrived', 'returns', item.channel, item.sku,
        item.reason + ' via ' + item.channel, 'info', null, null, 0);
      emitScan(item, min + 20, 'return_scan', 'returns', row,
        expectedVariant(row) + ' return label ' + item.refId, 'match',
        { signoff: 'returns', order_id: null });
      var pProcessed = mwClamp(0.90 + (s.returnsGrading ? 0.09 : 0) +
        (s.scheduler ? 0.02 : 0), 0, 0.995) * (0.85 + 0.15 * cfg.staffLevel);
      if (rolls[0] >= pProcessed) {
        emit(day, min + 60, 'return_waiting', 'returns', item.channel, item.sku,
          'return still waiting to be graded at day end (sample backlog)',
          'warn', null, nextStaff('grading'), 2);
        return;
      }
      var gradeMinutes = s.returnsGrading
        ? A.gradingMinutesWithAI : A.gradingMinutesManual;
      if (s.training) gradeMinutes *= 0.92;
      var cycleHrs = mwRound1((s.returnsGrading
        ? A.returnDaysWithAI : A.returnDaysManual) * 24 *
        (0.7 + rolls[1] * 0.6) * (s.scheduler ? 0.9 : 1) /
        cfg.staffLevel);
      var used = rolls[2] < 0.38; /* sample: worn/used condition share */
      emit(day, min + 45, 'return_graded', 'returns', item.channel, item.sku,
        'graded ' + (used ? 'used/open-box' : 'like-new') +
          (s.returnsGrading ? ' with photo grading assist' : ' by hand') +
          '; sample door-to-refund cycle ' + cycleHrs + ' hrs',
        'good', null, nextStaff('grading'), gradeMinutes,
        { cycleHrs: cycleHrs });
      /* Fit intake: some returns become size exchanges, not refunds.
         Demand (returns arrived) is identical either way. */
      var exchanged = s.fitIntake && rolls[3] < 0.12;
      if (exchanged) {
        emit(day, min + 55, 'exchange_instead_of_refund', 'returns',
          item.channel, item.sku,
          'fit intake turned this return into a size exchange (sample)',
          'good', null, nextStaff('returns'), 4);
      } else {
        var correct = calculateRefund(row.retail);
        var mistakeRatio = A.refundMistakeManual > 0
          ? mwClamp(A.refundMistakeWithAI / A.refundMistakeManual, 0.02, 1) : 0.17;
        var pMistake = A.refundMistakeManual *
          (s.returnsGrading ? mistakeRatio : 1) *
          (s.training ? 0.85 : 1) * (s.compliance ? 0.9 : 1) * kpiMul;
        if (rolls[4] < pMistake) {
          if (rolls[5] < 0.55) {
            /* Leaked: label fee forgotten or full-price refund. */
            var leaked = rolls[5] < 0.28
              ? mwRound2(row.retail - correct)
              : A.labelFee;
            emit(day, min + 58, 'refund_leaked', 'office', item.channel, item.sku,
              'refund overpaid by $' + leaked.toFixed(2) +
                ' vs sample correct $' + correct.toFixed(2) +
                ' (hand math / policy inconsistency, sample)',
              'error', leaked, nextStaff('returns'), 4);
          } else {
            var over = mwRound2(row.retail * 0.15);
            emit(day, min + 58, 'refund_overcharged', 'office', item.channel, item.sku,
              'customer under-refunded by $' + over.toFixed(2) +
                ' vs sample correct $' + correct.toFixed(2) +
                ' (double restocking fee, sample)',
              'error', over, nextStaff('returns'), 4);
          }
          consequences(item, rolls, 'refund', min + 58);
        } else {
          emit(day, min + 58, 'refund_correct', 'office', item.channel, item.sku,
            'refund $' + correct.toFixed(2) + ' = sample price $' +
              row.retail.toFixed(2) + ' x ' + (1 - A.restockingFee).toFixed(2) +
              ' - $' + A.labelFee.toFixed(2) + ' label (SAMPLE policy; page vs FAQ conflict flagged)',
            'good', correct, nextStaff('returns'), 3);
        }
      }
      var pRestockWrong = E.restockWrongProbManual *
        (s.returnsGrading ? 0.15 : 1) * (s.compliance ? 0.6 : 1) *
        (s.training ? 0.85 : 1) * (s.receivingQC ? 0.9 : 1) * kpiMul;
      if (used && rolls[8] < pRestockWrong / 0.38) {
        emit(day, min + 70, 'restock_wrong_grade', 'bins', item.channel, item.sku,
          'used pair restocked as new (sample grading failure)',
          'error', null, nextStaff('grading'), 3);
        row.stockWH++;
      } else if (!used) {
        row.stockWH++;
      }
      return;
    }

    if (item.kind === 'question') {
      emit(day, min, 'question_asked', 'office', item.channel, item.sku,
        item.topic, 'info', null, null, 0);
      var pFast = mwClamp(E.questionFastProbManual +
        (s.staffAssistant ? 0.62 : 0) + (s.deflection ? 0.1 : 0) +
        (s.training ? 0.03 : 0), 0, 0.97);
      if (s.deflection && rolls[1] < 0.45) {
        emit(day, min + 2, 'deflection_answer', 'office', item.channel, item.sku,
          'common question answered instantly by deflection (sample wait 1 min)',
          'good', null, 'Mock system (sample)', 0.5, { waitMinutes: 1 });
      } else if (rolls[0] < pFast) {
        var wait = s.staffAssistant
          ? Math.round(A.questionWaitWithAI * (0.6 + rolls[2]))
          : 15 + Math.round(rolls[2] * 15);
        emit(day, min + 8, 'question_answered', 'office', item.channel, item.sku,
          'answered fast' + (s.staffAssistant
            ? ' by staff assistant from policy docs' : ' by staff') +
            ' (sample wait ' + wait + ' min)',
          'good', null, nextStaff('staff-assistant'),
          s.staffAssistant ? 2 : 8, { waitMinutes: wait });
      } else {
        var waitW = Math.round(A.questionWaitManual * (0.6 + rolls[2] * 0.8) /
          (s.scheduler ? 1.4 : 1));
        emit(day, min + 30, 'question_waiting', 'office', item.channel, item.sku,
          'question waiting on a lead (sample wait ' + waitW + ' min)',
          'warn', null, nextStaff('staff-assistant'), 3,
          { waitMinutes: waitW });
      }
      return;
    }

    if (item.kind === 'listing') {
      var isMap = item.listingKind === 'map-price-update';
      var listingRatio = A.listingErrorManual > 0
        ? mwClamp(A.listingErrorWithAI / A.listingErrorManual, 0.02, 1) : 0.18;
      var pErr = A.listingErrorManual *
        (s.listingQA ? Math.max(listingRatio, 0.45) : 1) *
        (s.priceMapMonitor && isMap ? 0.35 : 1) *
        (s.training ? 0.85 : 1) * kpiMul;
      var pCatch = mwClamp(0.1 + (s.listingQA ? 0.72 : 0) +
        (s.priceMapMonitor && isMap ? 0.25 : 0), 0, 0.96);
      var listMinutes = s.listingQA ? A.listingMinutesWithAI
        : A.listingMinutesManual - (s.priceMapMonitor ? 3 : 0);
      if (rolls[0] < pErr && rolls[1] < pCatch) {
        emit(day, min + 20, 'listing_caught', 'office', item.channel, item.sku,
          (isMap ? 'MAP price error' : 'listing error') +
            ' caught before publish' +
            (s.priceMapMonitor && isMap ? ' by price/MAP monitor' :
             s.listingQA ? ' by listing QA' : ' on manual recheck') +
            ' (sample; held for fix)',
          'caught', null, nextStaff('listing'), listMinutes);
        if (s.priceMapMonitor && isMap) {
          emit(day, min + 21, 'map_alert', 'office', item.channel, item.sku,
            'MAP alert: listing price would have broken MAP $' +
              row.map.toFixed(2) + ' (sample)',
            'warn', null, 'Mock system (sample)', 1);
        }
      } else if (rolls[0] < pErr) {
        emit(day, min + 20, 'listing_error', 'office', item.channel, item.sku,
          (isMap ? 'MAP price error went live' :
            'listing error went live (size/width/title mismatch)') + ' (sample)',
          'error', null, nextStaff('listing'), listMinutes);
        consequences(item, rolls, 'listing error', min + 20);
      } else {
        emit(day, min + 20, 'listing_published', 'office', item.channel, item.sku,
          'listing published clean (' + item.listingKind + ', sample)',
          'good', null, nextStaff('listing'), listMinutes);
      }
      return;
    }

    if (item.kind === 'inbound') {
      var pVarianceIn = 0.12 + (s.receivingQC ? 0.38 : 0) +
        (s.cycleCounts ? 0.06 : 0);
      emitScan(item, min + 8, 'receiving_scan', 'receiving', row,
        expectedVariant(row) + ' carton of ' + item.units,
        rolls[0] < pVarianceIn ? 'variance_found' : 'match',
        { signoff: 'receiving', order_id: null });
      row.stockWH += item.units;
      emit(day, min, 'inbound_received', 'receiving', null, item.sku,
        'inbound carton received, ' + item.units + ' pairs checked in (sample)',
        'info', null, nextStaff('receiving'),
        s.receivingQC ? A.receiveMinutesWithAI : A.receiveMinutesManual,
        { units: item.units });
      if (rolls[0] < pVarianceIn) {
        emit(day, min + 15, 'variance_found', 'receiving', null, item.sku,
          (s.receivingQC
            ? 'inbound defect/count variance caught at receiving QC'
            : 'inbound count variance found') + ' (sample)',
          'caught', null, nextStaff('receiving'), 5);
      }
      return;
    }

    if (item.kind === 'fba') {
      var pFbaErrScan = E.fbaErrorProbManual * (s.fbaPrepQC ? 0.55 : 1) *
        (s.compliance ? 0.8 : 1) * (s.training ? 0.9 : 1) * kpiMul;
      var pFbaCatchScan = mwClamp(0.12 + (s.fbaPrepQC ? 0.75 : 0), 0, 0.95);
      emitScan(item, min + 10, 'fba_prep_scan', 'fba', row,
        expectedVariant(row) + ' FBA carton of ' + item.units,
        rolls[0] < pFbaErrScan
          ? (rolls[1] < pFbaCatchScan ? 'mismatch_caught' : 'mismatch_shipped')
          : 'match',
        { signoff: 'fba-prep', order_id: null,
          size: rolls[0] < pFbaErrScan && mwIsNum(row.size)
            ? mwRound1(row.size + 0.5) : row.size });
      row.stockFBA += Math.min(item.units, 12);
      var fbaMinutes = item.units *
        (s.fbaPrepQC ? A.fbaMinutesWithAI : A.fbaMinutesManual);
      emit(day, min, 'fba_carton', 'fba', 'amazon-fba', item.sku,
        'FBA carton prepped, ' + item.units + ' units labeled (sample)',
        'info', null, nextStaff('fba-prep'), fbaMinutes,
        { units: item.units });
      var pFbaErr = pFbaErrScan;
      var pFbaCatch = pFbaCatchScan;
      if (rolls[0] < pFbaErr && rolls[1] < pFbaCatch) {
        emit(day, min + 18, 'fba_caught', 'fba', 'amazon-fba', item.sku,
          'FBA prep error caught at QC sign-off (sample)',
          'caught', null, nextStaff('fba-prep'), 4);
      } else if (rolls[0] < pFbaErr) {
        emit(day, min + 18, 'fba_error', 'fba', 'amazon-fba', item.sku,
          'FBA prep/label error shipped to Amazon (sample)',
          'error', null, nextStaff('fba-prep'), 3);
        consequences(item, rolls, 'FBA error', min + 18);
      }
      return;
    }

    if (item.kind === 'count') {
      var pComplete = mwClamp(0.5 + (s.cycleCounts ? 0.45 : 0) +
        (s.scheduler ? 0.03 : 0), 0, 0.98);
      if (rolls[0] >= pComplete) return; /* count never happened */
      var pVarCount = 0.18 + (s.cycleCounts ? 0.32 : 0) +
        (s.inventoryDigest ? 0.06 : 0);
      emitScan(item, min + 6, 'cycle_count_scan', 'bins', row,
        expectedVariant(row) + ' system count at bin ' + (row.bin || 'sample bin'),
        rolls[1] < pVarCount ? 'variance_found' : 'match',
        { signoff: 'cycle-count', order_id: null });
      emit(day, min, 'cycle_count', 'bins', null, item.sku,
        'bin cycle-counted' + (s.cycleCounts
          ? ' from prioritized count list' : ' (sample spot count)') +
          ' at ' + (row.bin || 'sample bin'),
        'info', null, nextStaff('cycle-count'),
        s.cycleCounts ? A.countMinutesWithAI : A.countMinutesManual);
      if (rolls[1] < pVarCount) {
        emit(day, min + 12, 'variance_found', 'bins', null, item.sku,
          'count variance found and corrected before it oversold (sample)',
          'caught', null, nextStaff('cycle-count'), 4);
      }
      return;
    }
  });

  currentLocationId = 'LOC1';
  /* ---- daily signature scans: each toggle visibly changes flow ---- */
  for (var d = 1; d <= cfg.days; d++) {
    var scanRolls = [];
    for (var sr = 0; sr < 16; sr++) scanRolls.push(proc());
    var agingScans = 1 + (s.inventoryDigest ? 3 : 0) +
      (s.markdown ? 3 : 0) + (s.seasonality ? 1 : 0) + (s.kpi ? 1 : 0);
    for (var ai2 = 0; ai2 < agingScans; ai2++) {
      var aRow = agingPool[(d * 7 + ai2 * 3) % agingPool.length];
      var units = 2 + Math.floor(scanRolls[ai2 % 16] * 7);
      emit(d, 60 + ai2 * 35, 'aging_flagged', 'bins', null, aRow.sku,
        'aging stock flagged: ' + units + ' units, ' + aRow.ageDays +
          ' days old' + (s.markdown
            ? ', markdown candidate (sample value at risk $' +
              Math.round(units * aRow.retail * 0.3) + ', not revenue)'
            : ' (sample digest)'),
        'warn', null, nextStaff('cycle-count'), 3,
        { units: units, sampleValueAtRisk: Math.round(units * aRow.retail * 0.3) });
    }
    if (s.inventoryDigest) {
      emit(d, 45, 'inventory_digest', 'office', null, null,
        'inventory-truth digest published: aging, broken size runs, oversell risk (sample)',
        'good', null, 'Mock system (sample)', 2);
    }
    if (s.pickErrorDigest) {
      emit(d, 50, 'pick_error_digest', 'office', null, null,
        'pick-error digest: repeat wrong-size/width patterns flagged; ' +
          'repeat-error rate declining on day ' + d + ' (sample)',
        'good', null, 'Mock system (sample)', 2);
    }
    if (s.training) {
      emit(d, 30, 'training_session', 'office', null, null,
        'training hub session completed with sign-offs updated (sample)',
        'good', null, nextStaff('compliance'), 20);
    }
    var complianceChecks = s.compliance ? 3 : 1;
    for (var ci = 0; ci < complianceChecks; ci++) {
      emit(d, 120 + ci * 150, 'compliance_check', 'office', null, null,
        (s.compliance
          ? 'compliance check passed (returns/FBA/account-health controls, sample)'
          : 'manual spot compliance check (sample)'),
        'good', null, nextStaff('compliance'), s.compliance ? 6 : 10);
    }
    if (s.kpi) {
      emit(d, 480, 'kpi_snapshot', 'office', null, null,
        'KPI scoreboard snapshot published for the day (sample)',
        'info', null, 'Mock system (sample)', 2);
    }
    if (s.seasonality) {
      emit(d, 40, 'seasonality_forecast', 'office', null, null,
        'seasonality forecast updated: stock and staffing risk flagged early (sample)',
        'info', null, 'Mock system (sample)', 3);
    }
    if (s.scheduler) {
      emit(d, 25, 'scheduler_plan', 'office', null, null,
        'scheduler plan published: staff matched to queues (sample)',
        'good', null, 'Mock system (sample)', 3);
    }
    if (s.reviewMining) {
      emit(d, 420, 'review_theme', 'office', null, null,
        'review mining: top complaint themes surfaced for fixes (sample)',
        'info', null, 'Mock system (sample)', 3);
    }
    if (s.markdown) {
      emit(d, 200, 'markdown_suggested', 'office', null, null,
        'markdown planner suggested price moves on aging pairs (sample; no revenue modeled)',
        'info', null, 'Mock system (sample)', 4);
    }
    if (s.slotting) {
      emit(d, 90, 'slotting_move', 'bins', null, null,
        'slotting move: fast movers relocated nearer pack (sample)',
        'good', null, nextStaff('picking'), 8);
    }
    if (s.transferPlanner) {
      for (var ti = 0; ti < 2; ti++) {
        var tRow = agingPool[(d * 5 + ti * 11) % agingPool.length];
        emit(d, 150 + ti * 180, 'transfer_suggested', 'stores', null, tRow.sku,
          'transfer planner suggested moving stock to where it sells (sample)',
          'info', null, nextStaff('picking'), 4);
      }
    }
    if (s.fitIntake) {
      emit(d, 100, 'fit_intake_check', 'returns', null, null,
        'fit intake checks running: size/width guidance before returns (sample)',
        'info', null, nextStaff('returns'), 4);
    }
    if (s.priceMapMonitor) {
      emit(d, 170, 'map_alert', 'office', null, null,
        'price/MAP monitor scan complete across channels (sample)',
        'info', null, 'Mock system (sample)', 2);
    }
  }

  /* Overtime: backlog beyond sample roster capacity, per day. */
  var capacityMinutesPerDay = Math.max(1, staff.length) * 540;
  for (var od = 1; od <= cfg.days; od++) {
    var dayMinutes = 0;
    events.forEach(function (ev) { if (ev.day === od) dayMinutes += ev.minutes; });
    if (dayMinutes > capacityMinutesPerDay) {
      var excess = dayMinutes - capacityMinutesPerDay;
      emit(od, 535, 'overtime', 'office', null, null,
        'overtime to clear backlog: sample excess ' +
          Math.round(excess) + ' task-minutes beyond roster capacity',
        'warn', null, nextStaff(null), excess * 0.5);
    }
  }

  /* Sort, then assign stable ids. */
  events.sort(function (a, b) {
    return a.day - b.day || a.minute - b.minute;
  });
  events.forEach(function (ev, idx) {
    ev.id = 'evt-' + String(idx + 1).padStart(4, '0');
  });
  /* Scans sort chronologically too; event_id is stable for a seed. */
  scanEvents.sort(function (a, b) {
    return a.day - b.day || a.minute - b.minute ||
      String(a.order_id || '').localeCompare(String(b.order_id || '')) ||
      a.scan_type.localeCompare(b.scan_type);
  });
  scanEvents.forEach(function (scan, idx) {
    scan.event_id = 'scan-' + String(idx + 1).padStart(6, '0');
  });

  /* ---- score, derived FROM events so it always reconciles ---- */
  function countType(t) {
    return events.filter(function (e) { return e.type === t; }).length;
  }
  function sumField(t, field) {
    return events.reduce(function (acc, e) {
      return acc + (e.type === t && mwIsNum(e[field]) ? e[field] : 0);
    }, 0);
  }
  var graded = events.filter(function (e) { return e.type === 'return_graded'; });
  var score = {
    ordersArrived: countType('order_arrived'),
    ordersShipped: countType('order_shipped'),
    ordersLate: events.filter(function (e) {
      return e.type === 'order_shipped' && e.late;
    }).length,
    errorsShipped: countType('pick_error_shipped'),
    errorsCaught: countType('error_caught'),
    oversells: countType('oversell'),
    returnsArrived: countType('return_arrived'),
    returnsProcessed: graded.length,
    refundCorrectDollars: mwRound2(sumField('refund_correct', 'money')),
    refundLeakedDollars: mwRound2(sumField('refund_leaked', 'money')),
    refundOverchargedDollars: mwRound2(sumField('refund_overcharged', 'money')),
    returnsCycleHrsAvg: graded.length
      ? mwRound1(graded.reduce(function (a, e) { return a + (e.cycleHrs || 0); }, 0) / graded.length)
      : 0,
    staffHours: mwRound2(events.reduce(function (a, e) {
      return a + (e.minutes || 0);
    }, 0) / 60),
    complaints: countType('complaint'),
    accountRiskEvents: countType('account_risk'),
    listingsPublished: countType('listing_published'),
    listingErrorsShipped: countType('listing_error'),
    listingErrorsCaught: countType('listing_caught'),
    questionsAsked: countType('question_asked'),
    questionsAnsweredFast: countType('question_answered') + countType('deflection_answer'),
    questionsWaiting: countType('question_waiting'),
    agingUnitsFlagged: sumField('aging_flagged', 'units'),
    fbaCartons: countType('fba_carton'),
    fbaErrorsShipped: countType('fba_error'),
    fbaErrorsCaught: countType('fba_caught'),
    restockMistakes: countType('restock_wrong_grade'),
    inboundCartons: countType('inbound_received'),
    variancesFound: countType('variance_found'),
    /* Scanner layer, derived FROM scanEvents so it reconciles.
       scansTotal happened on the floor either way; scansRecorded is
       what the Scribe can actually read. Dollars protected is the
       sample retail value of pairs the gate stopped shipping wrong —
       sample pair value only, not revenue and not a savings claim. */
    scansTotal: scanEvents.length,
    scansRecorded: scanEvents.filter(function (x) { return x.recorded; }).length,
    scanGateCatches: scanEvents.filter(function (x) {
      return x.scan_type === 'pick_scan' && x.result === 'mismatch_caught';
    }).length,
    scanMismatchesShipped: scanEvents.filter(function (x) {
      return x.scan_type === 'pack_verify_scan' &&
        x.result === 'mismatch_shipped';
    }).length,
    scanDollarsProtectedSample: mwRound2(scanEvents.reduce(function (acc, x) {
      return acc + (x.sampleValueProtected || 0);
    }, 0))
  };

  /* Wave 5: per-location scoreboard derived FROM the event/scan log. */
  var locationSummary = MW_LOCATIONS.map(function (loc) {
    var evs = events.filter(function (e) { return e.locationId === loc.id; });
    var scans = scanEvents.filter(function (x) { return x.locationId === loc.id; });
    function ct(type) { return evs.filter(function (e) { return e.type === type; }).length; }
    var arrived = ct('order_arrived'), shipped = ct('order_shipped');
    var peakDayOrders = 0;
    for (var pd = 1; pd <= cfg.days; pd++) {
      var n = evs.filter(function (e) {
        return e.type === 'order_arrived' && e.day === pd;
      }).length;
      if (n > peakDayOrders) peakDayOrders = n;
    }
    return {
      id: loc.id, name: loc.name, kind: loc.kind, isSample: true,
      sampleStaffOnShift: loc.sampleStaffOnShift,
      sampleCapacityOrdersPerDay: loc.sampleCapacityOrdersPerDay,
      ordersArrived: arrived, ordersShipped: shipped,
      ordersLate: evs.filter(function (e) {
        return e.type === 'order_shipped' && e.late;
      }).length,
      oversells: ct('oversell'), errorsShipped: ct('pick_error_shipped'),
      errorsCaught: ct('error_caught'), returnsArrived: ct('return_arrived'),
      complaints: ct('complaint'), questionsWaiting: ct('question_waiting'),
      staffMinutes: mwRound1(evs.reduce(function (a, e) {
        return a + (e.minutes || 0);
      }, 0)),
      scansTotal: scans.length,
      scansRecorded: scans.filter(function (x) { return x.recorded; }).length,
      scanGateCatches: scans.filter(function (x) {
        return x.scan_type === 'pick_scan' && x.result === 'mismatch_caught';
      }).length,
      peakDayOrders: peakDayOrders,
      overCapacityDays: Math.max(0, peakDayOrders - loc.sampleCapacityOrdersPerDay),
      openAtEnd: Math.max(0, arrived - shipped - ct('oversell'))
    };
  });
  var launchOrders = events.filter(function (e) {
    return e.type === 'order_arrived' && launchSet[e.sku];
  }).length;
  var scenarioSummary = {
    isSample: true, scenario: cfg.scenario, label: cfg.scenarioLabel,
    note: MW_SCENARIOS[cfg.scenario].note,
    perDayOrders: demand.perDayOrders || [],
    peakDayOrders: Math.max.apply(null, (demand.perDayOrders || [0]).concat([0])),
    launchSkus: demand.launchSkus || [],
    launchOrders: launchOrders,
    launchSharePct: score.ordersArrived
      ? Math.round(1000 * launchOrders / score.ordersArrived) / 10 : null,
    launchAllocationUnitsSample: launchAllocationUnitsSample,
    locationsOverCapacity: locationSummary.filter(function (l) {
      return l.overCapacityDays > 0;
    }).map(function (l) { return l.id; })
  };

  var totalStart = 0, totalEnd = 0, lowStock = 0, zeroStock = 0;
  catalog.forEach(function (r) {
    var st = stockStart[r.sku];
    totalStart += st.wh + st.store + st.fba;
    totalEnd += r.stockWH + r.stockStore + r.stockFBA;
    if (r.stockWH <= A.lowStockThreshold) lowStock++;
    if (r.stockWH === 0) zeroStock++;
  });

  return {
    config: cfg,
    modeLabel: cfg.label,
    demand: demand.counts,
    demandFingerprint: demand.fingerprint,
    events: events,
    scanEvents: scanEvents,
    scanSummary: {
      isSample: true,
      label: cfg.scanToScribe
        ? 'SAMPLE scans recorded to the Scribe (mock scanner layer)'
        : 'SAMPLE scans happened but were not recorded (Scribe blind to scan truth)',
      scanToScribe: cfg.scanToScribe,
      scansTotal: score.scansTotal,
      scansRecorded: score.scansRecorded,
      scanGateCatches: score.scanGateCatches,
      scanMismatchesShipped: score.scanMismatchesShipped,
      scanDollarsProtectedSample: score.scanDollarsProtectedSample
    },
    score: score,
    locationSummary: locationSummary,
    scenarioSummary: scenarioSummary,
    catalogEnd: {
      isSample: true,
      label: 'SAMPLE catalog end state (mock stock, not Grivet stock)',
      skuCount: catalog.length,
      totalUnitsStart: totalStart,
      totalUnitsEnd: totalEnd,
      lowStockSkus: lowStock,
      zeroStockWarehouseSkus: zeroStock,
      sampleSkus: catalog.slice(0, 12).map(function (r) {
        return {
          sku: r.sku, retail: r.retail, isSample: true,
          stockStart: stockStart[r.sku].wh + stockStart[r.sku].store + stockStart[r.sku].fba,
          stockEnd: r.stockWH + r.stockStore + r.stockFBA
        };
      })
    },
    assumptionsUsed: assumptionsUsed,
    systemEffects: MW_SYSTEM_EFFECTS
  };
}

/* Manual (all off = Grivet today, no AI) vs AI (all on), same demand. */
function compareModes(config) {
  var base = config || {};
  var manual = runSimulation(Object.assign({}, base, { mode: 'manual' }));
  var ai = runSimulation(Object.assign({}, base, { mode: 'ai' }));
  return {
    manual: manual,
    ai: ai,
    demandIdentical: manual.demandFingerprint === ai.demandFingerprint &&
      JSON.stringify(manual.demand) === JSON.stringify(ai.demand)
  };
}

/* Browser globals + Node exports (guarded). */
if (typeof globalThis !== 'undefined') {
  globalThis.MockWarehouseEngine = {
    runSimulation: runSimulation,
    compareModes: compareModes,
    aval: aval,
    calculateRefund: calculateRefund,
    mulberry32: mulberry32,
    ALL_SYSTEMS: MW_ALL_SYSTEMS,
    SCORE_FIELDS: MW_SCORE_FIELDS,
    SYSTEM_EFFECTS: MW_SYSTEM_EFFECTS,
    ZONES: MW_ZONES,
    SCAN_TYPES: MW_SCAN_TYPES,
    SCAN_RESULTS: MW_SCAN_RESULTS,
    LOCATIONS: MW_LOCATIONS,
    SCENARIOS: MW_SCENARIOS
  };
  globalThis.runSimulation = runSimulation;
  globalThis.compareModes = compareModes;
  globalThis.aval = aval;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    runSimulation: runSimulation,
    compareModes: compareModes,
    aval: aval,
    calculateRefund: calculateRefund,
    mulberry32: mulberry32,
    ALL_SYSTEMS: MW_ALL_SYSTEMS,
    SCORE_FIELDS: MW_SCORE_FIELDS,
    SYSTEM_EFFECTS: MW_SYSTEM_EFFECTS,
    ZONES: MW_ZONES,
    SCAN_TYPES: MW_SCAN_TYPES,
    SCAN_RESULTS: MW_SCAN_RESULTS,
    LOCATIONS: MW_LOCATIONS,
    SCENARIOS: MW_SCENARIOS
  };
}
