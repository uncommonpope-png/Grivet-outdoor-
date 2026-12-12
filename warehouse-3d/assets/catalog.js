/*
 * catalog-source.js — Mock Grivet Warehouse digital twin (Builder A)
 * =====================================================================
 * SAMPLE / MOCK DATA ONLY. Nothing in this file is Grivet Outdoors'
 * real catalog, real stock, real staff, real wages, real error rates,
 * or real financials. No revenue figures. No build prices.
 * Stefan Shering is never described as owner here (role unconfirmed).
 * Nothing here is deployed or sent anywhere; contact nobody.
 *
 * Plain JS, browser + Node compatible. No import/export syntax.
 * In a browser: load/inline this file, then use MOCK_ASSUMPTIONS,
 * buildMockCatalog(), MOCK_STAFF, MOCK_CHANNELS, MOCK_META.
 * In Node: const src = require('./catalog-source.js');
 *
 * Deterministic: buildMockCatalog() uses a seeded generator, never
 * Math.random(), so every run returns the identical catalog. That
 * makes with-AI vs without-AI simulation runs directly comparable.
 */

const MOCK_META = {
  isSample: true,
  label: 'SAMPLE / MOCK — digital-twin simulation data, not Grivet Outdoors data',
  retailerContext:
    'Grivet Outdoors, Memphis running retailer. Brands below are the brands ' +
    'the study found Grivet carries; models, colors, prices, stock, bins, ' +
    'ages and grades are invented sample values for simulation.',
  brandsCarriedPerStudy: [
    'Hoka', 'Brooks', 'Altra', 'Saucony', 'On', 'New Balance', 'Merrell', 'Oboz'
  ],
  channelsPerStudy: [
    'Shopify', 'Amazon FBA', 'Amazon seller-fulfilled', 'eBay', 'Walmart', 'stores'
  ],
  currentStateNote:
    'Per Pope (Dec 2026): Grivet uses NO AI currently. "Manual / without AI" ' +
    'is therefore the current-state baseline in the twin; "with AI" is the ' +
    'simulated alternative. Neither side uses Grivet\'s real numbers.',
  returnsPolicyConflict: {
    flag: 'CONFLICT — confirm with Grivet before encoding any refund logic',
    returnsPageSays:
      '15% restocking fee + $8.95 return label; shoes must be unworn, in box.',
    faqSays:
      '30-day returns even if the shoes have been run in.',
    twinHandling:
      'The twin surfaces both versions and does NOT silently pick one. ' +
      'Refund math in simulation is labeled SAMPLE until Grivet confirms ' +
      'which policy governs, per channel.'
  },
  hardRules: [
    'No revenue figures anywhere.',
    'Stefan Shering is never called owner (role unconfirmed in public sources).',
    'No invented build prices.',
    'All mock data labeled SAMPLE/MOCK.',
    'Nothing deployed, nothing sent, contact nobody.'
  ]
};

/* ---------------------------------------------------------------------
 * MOCK_ASSUMPTIONS
 * Every leaf is { value, label, source }. Every value is a SAMPLE
 * assumption for simulation — replace each one with Grivet's real
 * logs before drawing any real-world conclusion. Where the study
 * found an industry range, the source says so; otherwise the source
 * says plainly that the number is illustrative.
 * ------------------------------------------------------------------- */
const MOCK_ASSUMPTIONS = {
  isSample: true,
  disclaimer:
    'SAMPLE assumptions for simulation only — none of these are Grivet ' +
    'Outdoors\' real rates, costs, or volumes.',

  picking: {
    pickErrorRateManual: {
      value: 0.012, unit: 'errors per pick',
      label: 'SAMPLE manual pick error rate (1.2% of picks wrong item/size/width)',
      source: 'Illustrative sample in the range commonly cited for manual ' +
        'warehouse picking; replace with Grivet pick-error log.'
    },
    aiCatchRate: {
      value: 0.85, unit: 'share of manual errors caught before ship',
      label: 'SAMPLE share of pick errors an AI scan/verify step catches',
      source: 'Illustrative sample; replace with pilot measurement.'
    },
    pickErrorRateWithAI: {
      value: 0.0018, unit: 'errors per pick',
      label: 'SAMPLE pick error rate with AI verify (manual rate x (1 - catch rate), rounded)',
      source: 'Derived from the two SAMPLE values above; not measured.'
    },
    pickMinutesManual: {
      value: 4.5, unit: 'minutes per order line',
      label: 'SAMPLE manual pick time per line',
      source: 'Illustrative sample; replace with time study.'
    },
    pickMinutesWithAI: {
      value: 3.2, unit: 'minutes per order line',
      label: 'SAMPLE pick time per line with AI-directed pick path + scan verify',
      source: 'Illustrative sample; replace with pilot measurement.'
    }
  },

  oversell: {
    oversellProbManual: {
      value: 0.008, unit: 'probability per order',
      label: 'SAMPLE probability an order oversells (sold unit not actually available), manual inventory sync',
      source: 'Illustrative sample; replace with Grivet oversell/cancel log.'
    },
    oversellProbWithAI: {
      value: 0.0015, unit: 'probability per order',
      label: 'SAMPLE oversell probability with AI inventory-truth checks across channels',
      source: 'Illustrative sample; replace with pilot measurement.'
    }
  },

  returnsAndRefunds: {
    footwearReturnRate: {
      value: 0.24, unit: 'share of footwear orders returned',
      label: 'SAMPLE footwear return rate (24%)',
      source: 'Study note: footwear e-commerce returns commonly cited at ' +
        '20-30% industry-wide. Sample midpoint-ish value; NOT Grivet\'s rate.'
    },
    returnRateStore: {
      value: 0.10, unit: 'share of in-store footwear sales returned',
      label: 'SAMPLE in-store return rate (fit checked in person, lower)',
      source: 'Illustrative sample below the online range; replace with POS returns log.'
    },
    returnRateMarketplace: {
      value: 0.28, unit: 'share of marketplace footwear orders returned',
      label: 'SAMPLE marketplace (Amazon/eBay/Walmart) return rate, top of study range',
      source: 'Study range 20-30% for footwear e-commerce; sample value at ' +
        'the high end for marketplaces. Not Grivet\'s rate.'
    },
    refundMistakeRateManual: {
      value: 0.06, unit: 'share of refunds with a mistake',
      label: 'SAMPLE manual refund mistake rate (wrong restocking fee, label fee, grade, or amount)',
      source: 'Illustrative sample; the returns-page vs FAQ policy conflict ' +
        '(see MOCK_META) is exactly the kind of ambiguity that drives this. ' +
        'Replace with Grivet refund audit.'
    },
    refundMistakeRateWithAI: {
      value: 0.01, unit: 'share of refunds with a mistake',
      label: 'SAMPLE refund mistake rate with AI grading + policy-checked refund math',
      source: 'Illustrative sample; replace with pilot measurement.'
    },
    gradingMinutesManual: {
      value: 9, unit: 'minutes per returned pair',
      label: 'SAMPLE manual returns grading/inspection time per pair',
      source: 'Illustrative sample; replace with time study.'
    },
    gradingMinutesWithAI: {
      value: 4, unit: 'minutes per returned pair',
      label: 'SAMPLE grading time per pair with AI photo grading assist',
      source: 'Illustrative sample; replace with pilot measurement.'
    },
    restockingFeeSample: {
      value: 0.15, unit: 'share of item price',
      label: 'Restocking fee as stated on returns page (15%) — POLICY CONFLICT, see MOCK_META',
      source: 'Grivet returns page per study; FAQ disagrees. Confirm before use.'
    },
    returnLabelFeeSample: {
      value: 8.95, unit: 'USD per return label',
      label: 'Return label fee as stated on returns page ($8.95) — POLICY CONFLICT, see MOCK_META',
      source: 'Grivet returns page per study; FAQ disagrees. Confirm before use.'
    }
  },

  listing: {
    listingErrorRateManual: {
      value: 0.045, unit: 'share of listings with an error',
      label: 'SAMPLE manual listing error rate (size/width/color/MAP/photo mismatch)',
      source: 'Illustrative sample; replace with listing QA log.'
    },
    listingErrorRateWithAI: {
      value: 0.008, unit: 'share of listings with an error',
      label: 'SAMPLE listing error rate with AI MAP/QA checks before publish',
      source: 'Illustrative sample; replace with pilot measurement.'
    },
    listingMinutesManual: {
      value: 18, unit: 'minutes per new listing',
      label: 'SAMPLE manual time to create one channel listing',
      source: 'Illustrative sample; replace with time study.'
    },
    listingMinutesWithAI: {
      value: 7, unit: 'minutes per new listing',
      label: 'SAMPLE listing time with AI-drafted copy + human approve',
      source: 'Illustrative sample; replace with pilot measurement.'
    }
  },

  customerQuestions: {
    questionWaitMinutesManual: {
      value: 240, unit: 'minutes to first answer',
      label: 'SAMPLE customer/staff question wait, manual (next business-hours check)',
      source: 'Illustrative sample; replace with inbox/marketplace message log.'
    },
    questionWaitMinutesWithAI: {
      value: 5, unit: 'minutes to first answer',
      label: 'SAMPLE question wait with AI staff/customer assistant answering from policy docs',
      source: 'Illustrative sample; assistant must say "I don\'t know — ask a lead" ' +
        'when policy docs do not cover it. Replace with pilot measurement.'
    },
    questionsPerDaySample: {
      value: 35, unit: 'questions per day',
      label: 'SAMPLE inbound customer + staff questions per day, all channels',
      source: 'Illustrative sample volume; replace with message log counts.'
    }
  },

  complaintsAndAccountRisk: {
    complaintProbPerError: {
      value: 0.35, unit: 'probability per shipped error',
      label: 'SAMPLE probability a shipped error (wrong shoe, oversell cancel, refund mistake) becomes a complaint/negative review',
      source: 'Illustrative sample; replace with review/complaint log matched to errors.'
    },
    accountRiskProbPerError: {
      value: 0.02, unit: 'probability per marketplace error',
      label: 'SAMPLE probability a marketplace error contributes to an account-health warning metric',
      source: 'Illustrative sample; marketplaces track defect/late/cancel rates. ' +
        'Replace with Grivet account-health history.'
    },
    accountRiskProbManual: {
      value: 0.10, unit: 'probability per simulated month',
      label: 'SAMPLE monthly probability of an account-health warning, manual operations',
      source: 'Illustrative sample derived from error volumes above; not measured.'
    },
    accountRiskProbWithAI: {
      value: 0.02, unit: 'probability per simulated month',
      label: 'SAMPLE monthly probability of an account-health warning, with AI checks',
      source: 'Illustrative sample derived from error volumes above; not measured.'
    }
  },

  labor: {
    staffHourlySampleCost: {
      value: 18, unit: 'USD per hour, fully loaded, SAMPLE',
      label: 'SAMPLE fully-loaded staff cost per hour for time-saved math ONLY',
      source: 'Illustrative sample placeholder — NOT a Grivet wage figure. ' +
        'Replace with Grivet\'s real loaded cost, or hide dollar math and ' +
        'show hours only.'
    },
    staffCountSample: {
      value: 200, unit: 'employees company-wide, 8 locations (scale context)',
      label: 'SAMPLE roster size in MOCK_STAFF (fictional people)',
      source: 'Mock roster size chosen for simulation; not Grivet headcount.'
    }
  },

  channelMix: {
    shopify: {
      value: 0.28, unit: 'share of sample orders',
      label: 'SAMPLE order mix — Shopify (own store)',
      source: 'Illustrative sample mix summing to 1.0; replace with order history.'
    },
    amazonFBA: {
      value: 0.24, unit: 'share of sample orders',
      label: 'SAMPLE order mix — Amazon FBA',
      source: 'Illustrative sample mix; replace with order history.'
    },
    amazonSellerFulfilled: {
      value: 0.14, unit: 'share of sample orders',
      label: 'SAMPLE order mix — Amazon seller-fulfilled',
      source: 'Illustrative sample mix; replace with order history.'
    },
    ebay: {
      value: 0.10, unit: 'share of sample orders',
      label: 'SAMPLE order mix — eBay',
      source: 'Illustrative sample mix; replace with order history.'
    },
    walmart: {
      value: 0.08, unit: 'share of sample orders',
      label: 'SAMPLE order mix — Walmart Marketplace',
      source: 'Illustrative sample mix; replace with order history.'
    },
    stores: {
      value: 0.16, unit: 'share of sample orders',
      label: 'SAMPLE order mix — physical stores / POS',
      source: 'Illustrative sample mix; replace with POS history.'
    }
  },

  volume: {
    ordersPerDaySample: {
      value: 700, unit: 'orders per day, SAMPLE',
      label: 'SAMPLE simulated order volume per day, all channels',
      source: 'Illustrative sample volume for the twin; NOT Grivet order volume. ' +
        'No revenue is derived from this anywhere.'
    },
    linesPerOrderSample: {
      value: 1.15, unit: 'lines per order',
      label: 'SAMPLE average lines per order (mostly single-pair shoe orders)',
      source: 'Illustrative sample; replace with order history.'
    },
    simulatedDaysDefault: {
      value: 30, unit: 'days',
      label: 'SAMPLE default simulation horizon',
      source: 'Twin default so with/without runs compare over one month.'
    }
  },

  processingTimes: {
    receiveMinutesPerCaseManual: {
      value: 14, unit: 'minutes per inbound case',
      label: 'SAMPLE manual receiving/check-in time per case',
      source: 'Illustrative sample; replace with receiving log.'
    },
    receiveMinutesPerCaseWithAI: {
      value: 9, unit: 'minutes per inbound case',
      label: 'SAMPLE receiving time with AI PO-match + discrepancy flags',
      source: 'Illustrative sample; replace with pilot measurement.'
    },
    packMinutesManual: {
      value: 3.5, unit: 'minutes per order',
      label: 'SAMPLE manual pack/label time per order',
      source: 'Illustrative sample; replace with time study.'
    },
    packMinutesWithAI: {
      value: 2.8, unit: 'minutes per order',
      label: 'SAMPLE pack time with AI carton/label checks',
      source: 'Illustrative sample; replace with pilot measurement.'
    },
    cycleCountMinutesPerBinManual: {
      value: 6, unit: 'minutes per bin',
      label: 'SAMPLE manual cycle-count time per bin',
      source: 'Illustrative sample; replace with count log.'
    },
    cycleCountMinutesPerBinWithAI: {
      value: 3.5, unit: 'minutes per bin',
      label: 'SAMPLE cycle-count time with AI-prioritized count list (count what is likely wrong)',
      source: 'Illustrative sample; replace with pilot measurement.'
    },
    fbaPrepMinutesPerUnitManual: {
      value: 2.2, unit: 'minutes per unit',
      label: 'SAMPLE manual FBA prep/label/QC time per unit',
      source: 'Illustrative sample; replace with prep log.'
    },
    fbaPrepMinutesPerUnitWithAI: {
      value: 1.4, unit: 'minutes per unit',
      label: 'SAMPLE FBA prep time with AI QC checklist + sign-off gate',
      source: 'Illustrative sample; replace with pilot measurement.'
    },
    returnProcessingDaysManual: {
      value: 5, unit: 'days door-to-refund',
      label: 'SAMPLE manual return processing time, receipt to refund',
      source: 'Illustrative sample; replace with returns log timestamps.'
    },
    returnProcessingDaysWithAI: {
      value: 2, unit: 'days door-to-refund',
      label: 'SAMPLE return processing time with AI grading triage',
      source: 'Illustrative sample; replace with pilot measurement.'
    }
  },

  inventoryHealth: {
    agingThresholdDays: {
      value: 180, unit: 'days in stock',
      label: 'SAMPLE aging-stock threshold (flag pairs older than this)',
      source: 'Twin convention for the inventory-truth digest; tune to Grivet policy.'
    },
    brokenRunDefinition: {
      value: 0.4, unit: 'share of core sizes missing',
      label: 'SAMPLE broken size-run definition: 40%+ of core sizes at zero = broken run',
      source: 'Twin convention; core sizes are M 9-11 / W 7-9 in the mock catalog.'
    },
    lowStockThreshold: {
      value: 2, unit: 'pairs',
      label: 'SAMPLE low-stock flag at or below this many pairs in warehouse',
      source: 'Twin convention; tune to Grivet reorder points.'
    }
  }
};

/* ---------------------------------------------------------------------
 * MOCK_CHANNELS — channels per study; mix/return values are SAMPLE
 * and mirror MOCK_ASSUMPTIONS so the engine can read either place.
 * ------------------------------------------------------------------- */
const MOCK_CHANNELS = [
  {
    id: 'shopify', label: 'Shopify (own store)', type: 'own-ecommerce',
    fulfillment: 'warehouse', isSample: true,
    mixShareSample: 0.28, returnRateSample: 0.24,
    note: 'SAMPLE mix/return values. Own-store orders pick from warehouse stock.'
  },
  {
    id: 'amazon-fba', label: 'Amazon FBA', type: 'marketplace',
    fulfillment: 'amazon', isSample: true,
    mixShareSample: 0.24, returnRateSample: 0.28,
    note: 'SAMPLE mix/return values. Stock pre-positioned at Amazon (stockFBA); ' +
      'prep/QC errors risk account health and stranded inventory.'
  },
  {
    id: 'amazon-seller-fulfilled', label: 'Amazon seller-fulfilled', type: 'marketplace',
    fulfillment: 'warehouse', isSample: true,
    mixShareSample: 0.14, returnRateSample: 0.28,
    note: 'SAMPLE mix/return values. Ships from warehouse against Amazon ' +
      'late-shipment / valid-tracking metrics.'
  },
  {
    id: 'ebay', label: 'eBay', type: 'marketplace',
    fulfillment: 'warehouse', isSample: true,
    mixShareSample: 0.10, returnRateSample: 0.26,
    note: 'SAMPLE mix/return values. Open-box grades A/B/C often clear here.'
  },
  {
    id: 'walmart', label: 'Walmart Marketplace', type: 'marketplace',
    fulfillment: 'warehouse', isSample: true,
    mixShareSample: 0.08, returnRateSample: 0.26,
    note: 'SAMPLE mix/return values.'
  },
  {
    id: 'stores', label: 'Stores (POS)', type: 'retail-store',
    fulfillment: 'store', isSample: true,
    mixShareSample: 0.16, returnRateSample: 0.10,
    note: 'SAMPLE mix/return values. Draws on stockStore; fit checked in ' +
      'person, so sample return rate is lower.'
  }
];

/* ---------------------------------------------------------------------
 * MOCK_STAFF — fictional roster, labeled mock. NOT Grivet employees.
 * skill: 0-1 sample proficiency multiplier (1 = fully proficient).
 * signedOff: systems this mock person is trained/signed off on.
 * ------------------------------------------------------------------- */
const MOCK_STAFF = [
  { name: 'Mock Alex R.',   isMock: true, role: 'lead',     skill: 0.95, skillLabel: 'expert (sample)',
    signedOff: ['receiving', 'picking', 'grading', 'listing', 'packing', 'cycle-count', 'returns', 'fba-prep', 'staff-assistant', 'compliance'] },
  { name: 'Mock Bailey T.', isMock: true, role: 'lead',     skill: 0.88, skillLabel: 'advanced (sample)',
    signedOff: ['picking', 'grading', 'returns', 'cycle-count', 'compliance', 'staff-assistant'] },
  { name: 'Mock Casey M.',  isMock: true, role: 'receiver', skill: 0.82, skillLabel: 'advanced (sample)',
    signedOff: ['receiving', 'cycle-count', 'fba-prep'] },
  { name: 'Mock Devon P.',  isMock: true, role: 'receiver', skill: 0.64, skillLabel: 'developing (sample)',
    signedOff: ['receiving'] },
  { name: 'Mock Ellis J.',  isMock: true, role: 'picker',   skill: 0.90, skillLabel: 'expert (sample)',
    signedOff: ['picking', 'packing', 'cycle-count'] },
  { name: 'Mock Finley S.', isMock: true, role: 'picker',   skill: 0.74, skillLabel: 'proficient (sample)',
    signedOff: ['picking', 'packing'] },
  { name: 'Mock Gray H.',   isMock: true, role: 'picker',   skill: 0.55, skillLabel: 'novice (sample)',
    signedOff: ['picking'] },
  { name: 'Mock Harper L.', isMock: true, role: 'grader',   skill: 0.92, skillLabel: 'expert (sample)',
    signedOff: ['grading', 'returns', 'compliance'] },
  { name: 'Mock Indigo W.', isMock: true, role: 'grader',   skill: 0.70, skillLabel: 'proficient (sample)',
    signedOff: ['grading', 'returns'] },
  { name: 'Mock Jordan K.', isMock: true, role: 'lister',   skill: 0.85, skillLabel: 'advanced (sample)',
    signedOff: ['listing', 'staff-assistant'] },
  { name: 'Mock Kai N.',    isMock: true, role: 'lister',   skill: 0.62, skillLabel: 'developing (sample)',
    signedOff: ['listing'] },
  { name: 'Mock Logan B.',  isMock: true, role: 'packer',   skill: 0.80, skillLabel: 'advanced (sample)',
    signedOff: ['packing', 'fba-prep', 'picking'] },
  { name: 'Mock Morgan D.', isMock: true, role: 'packer',   skill: 0.58, skillLabel: 'novice (sample)',
    signedOff: ['packing'] }
];

/* ---------------------------------------------------------------------
 * buildMockCatalog()
 * Fresh array every call, identical contents every call (seeded).
 * >=180 variants across the 8 brands Grivet carries per study.
 * Deliberate simulation features:
 *  - size runs with half sizes and widths (W: B/D, M: D/2E, some 4E)
 *  - broken runs: some core sizes at zero warehouse stock
 *  - low stock on edge sizes, healthy stock on core sizes
 *  - aging stock: a tail of variants aged 180-540 days
 *  - open-box grades A/B/C on a minority (returns re-stock), mostly 'new'
 *  - stock split across warehouse / store / FBA
 * Prices are SAMPLE retail/MAP values in USD, realistic for the model
 * class, not Grivet's actual prices.
 * ------------------------------------------------------------------- */
function buildMockCatalog() {
  // Seeded LCG — deterministic, no Math.random().
  let seed = 2222026;
  function rnd() {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  }
  function pick(arr) { return arr[Math.floor(rnd() * arr.length)]; }
  function intBetween(lo, hi) { return lo + Math.floor(rnd() * (hi - lo + 1)); }

  // brand prefix, model, model code, sample retail, category
  const MODELS = [
    // Hoka
    ['Hoka', 'Clifton 9', 'CLF9', 145, 'road'],
    ['Hoka', 'Bondi 8', 'BON8', 165, 'road'],
    ['Hoka', 'Arahi 7', 'ARA7', 145, 'road-stability'],
    ['Hoka', 'Mach 6', 'MAC6', 140, 'road'],
    ['Hoka', 'Challenger 7', 'CHA7', 145, 'trail'],
    ['Hoka', 'Speedgoat 5', 'SPG5', 155, 'trail'],
    // Brooks
    ['Brooks', 'Ghost 16', 'GHO16', 140, 'road'],
    ['Brooks', 'Adrenaline GTS 23', 'ADR23', 140, 'road-stability'],
    ['Brooks', 'Glycerin 21', 'GLY21', 160, 'road'],
    ['Brooks', 'Launch 10', 'LAU10', 110, 'road'],
    ['Brooks', 'Cascadia 17', 'CAS17', 140, 'trail'],
    // Altra
    ['Altra', 'Torin 7', 'TOR7', 150, 'road'],
    ['Altra', 'Escalante 4', 'ESC4', 130, 'road'],
    ['Altra', 'Experience Flow', 'EXF1', 140, 'road'],
    ['Altra', 'Lone Peak 8', 'LPK8', 140, 'trail'],
    ['Altra', 'Olympus 5', 'OLY5', 170, 'trail'],
    // Saucony
    ['Saucony', 'Ride 17', 'RID17', 140, 'road'],
    ['Saucony', 'Triumph 22', 'TRI22', 160, 'road'],
    ['Saucony', 'Guide 17', 'GUI17', 140, 'road-stability'],
    ['Saucony', 'Kinvara 15', 'KIN15', 120, 'road'],
    ['Saucony', 'Peregrine 14', 'PER14', 140, 'trail'],
    // On
    ['On', 'Cloudsurfer', 'CLS1', 160, 'road'],
    ['On', 'Cloudmonster', 'CLM1', 170, 'road'],
    ['On', 'Cloudrunner', 'CLR1', 150, 'road-stability'],
    ['On', 'Cloudvista', 'CLV1', 150, 'trail'],
    // New Balance
    ['New Balance', 'Fresh Foam X 1080v13', '1080V13', 165, 'road'],
    ['New Balance', 'Fresh Foam X 880v14', '880V14', 140, 'road'],
    ['New Balance', 'FuelCell Rebel v4', 'REB4', 140, 'road'],
    ['New Balance', 'Fresh Foam X Hierro v8', 'HIE8', 150, 'trail'],
    // Merrell
    ['Merrell', 'Agility Peak 5', 'AGP5', 140, 'trail'],
    ['Merrell', 'Antora 4', 'ANT4', 125, 'trail'],
    ['Merrell', 'Trail Glove 7', 'TGL7', 110, 'trail'],
    ['Merrell', 'Moab 3', 'MOA3', 120, 'hike'],
    // Oboz
    ['Oboz', 'Sawtooth X', 'SAW X'.replace(' ', ''), 145, 'hike'],
    ['Oboz', 'Bridger Mid', 'BRI1', 190, 'hike'],
    ['Oboz', 'Katabatic', 'KAT1', 155, 'trail']
  ];

  const BRAND_PREFIX = {
    'Hoka': 'HOK', 'Brooks': 'BRK', 'Altra': 'ALT', 'Saucony': 'SAU',
    'On': 'ONR', 'New Balance': 'NBL', 'Merrell': 'MER', 'Oboz': 'OBZ'
  };

  const COLORS = [
    ['Black / Black', 'BLK'], ['White / Grey', 'WHT'], ['Blue / Navy', 'BLU'],
    ['Grey / Silver', 'GRY'], ['Red / Orange', 'RED'], ['Green / Teal', 'GRN'],
    ['Pink / Rose', 'PNK'], ['Sand / Tan', 'SND']
  ];

  const MEN_SIZES = [8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 13];
  const WOMEN_SIZES = [6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 11];

  function sizeToken(size) {
    // 10 -> "10", 10.5 -> "105" (standard footwear SKU convention)
    return Number.isInteger(size) ? String(size) : String(Math.floor(size)) + '5';
  }
  function isCoreSize(gender, size) {
    return gender === 'M' ? (size >= 9 && size <= 11) : (size >= 7 && size <= 9);
  }

  const catalog = [];
  const seenSku = {};

  MODELS.forEach(function (entry, modelIdx) {
    const brand = entry[0], model = entry[1], code = entry[2];
    const retail = entry[3];

    // Two colorways per model, rotated deterministically by model index.
    const colorA = COLORS[modelIdx % COLORS.length];
    const colorB = COLORS[(modelIdx + 3) % COLORS.length];
    const colorways = [colorA, colorB];

    ['M', 'W'].forEach(function (gender) {
      const sizes = gender === 'M' ? MEN_SIZES : WOMEN_SIZES;
      // One primary colorway carries the full size run; the second
      // colorway carries core sizes only — realistic depth pattern.
      colorways.forEach(function (color, colorIdx) {
        sizes.forEach(function (size, sizeIdx) {
          if (colorIdx === 1 && !isCoreSize(gender, size)) return;
          // Deliberately thin the run: skip a patterned slice so the
          // catalog is a believable subset, not a full cartesian grid.
          if ((modelIdx + sizeIdx + colorIdx) % 7 === 3 && !isCoreSize(gender, size)) return;

          // Widths: standard width on every variant; wide width on a
          // patterned subset (more often on stability/road models).
          const widths = [gender === 'M' ? 'D' : 'B'];
          const wideChance = entry[4].indexOf('stability') >= 0 ? 0.55 : 0.35;
          if (isCoreSize(gender, size) && rnd() < wideChance) {
            widths.push(gender === 'M' ? '2E' : 'D');
          }
          if (gender === 'M' && size === 10 && modelIdx % 5 === 0) widths.push('4E');

          widths.forEach(function (width) {
            const sku = BRAND_PREFIX[brand] + '-' + code + '-' + gender +
              sizeToken(size) + width + '-' + color[1];
            if (seenSku[sku]) return;
            seenSku[sku] = true;

            const core = isCoreSize(gender, size);
            const roll = rnd();

            // Stock: core sizes healthy, edge sizes thin, a deliberate
            // slice at zero (broken runs / oversell bait for the sim).
            let stockWH;
            if (roll < 0.10) stockWH = 0;                       // broken run
            else if (core) stockWH = intBetween(4, 18);
            else stockWH = intBetween(0, 5);
            if (width === '4E') stockWH = intBetween(0, 2);     // rare width, thin
            if (width === '2E' || (gender === 'W' && width === 'D')) {
              stockWH = Math.max(0, Math.floor(stockWH / 2));   // wide = shallower
            }

            const stockStore = rnd() < 0.45 ? intBetween(1, core ? 6 : 3) : 0;
            const stockFBA = rnd() < 0.40 ? intBetween(2, core ? 24 : 8) : 0;

            // Grade: mostly new; open-box tail from returns re-stock.
            const gradeRoll = rnd();
            let grade = 'new';
            if (gradeRoll >= 0.93) grade = 'C';
            else if (gradeRoll >= 0.885) grade = 'B';
            else if (gradeRoll >= 0.82) grade = 'A';
            if (grade !== 'new') stockWH = Math.min(stockWH, intBetween(1, 3));

            // Age: most fresh, deliberate aging tail for markdown digest.
            const ageRoll = rnd();
            let ageDays;
            if (ageRoll < 0.62) ageDays = intBetween(3, 90);
            else if (ageRoll < 0.85) ageDays = intBetween(91, 180);
            else if (ageRoll < 0.96) ageDays = intBetween(181, 365);
            else ageDays = intBetween(366, 540);

            // Bin: aisle by brand block, bay by model/size, level 1-4.
            const aisle = 'ABCDEFGH'[Object.keys(BRAND_PREFIX).indexOf(brand)];
            const bay = String(((modelIdx * 3 + sizeIdx) % 24) + 1).padStart(2, '0');
            const level = 1 + ((sizeIdx + colorIdx) % 4);
            const bin = aisle + '-' + bay + '-' + level;

            // MAP: equals sample retail on current models; a patterned
            // slice sits below retail (older colorway) — never above.
            const map = (modelIdx % 4 === 3 && colorIdx === 1)
              ? Math.round(retail * 0.9)
              : retail;

            catalog.push({
              sku: sku,
              brand: brand,
              model: model,
              gender: gender,               // 'M' | 'W'
              size: size,                   // US size, half sizes included
              width: width,                 // 'B' | 'D' | '2E' | '4E'
              color: color[0],
              retail: retail,               // SAMPLE USD
              map: map,                     // SAMPLE USD, map <= retail
              bin: bin,                     // aisle-bay-level, e.g. 'A-03-2'
              stockWH: stockWH,
              stockStore: stockStore,
              stockFBA: stockFBA,
              grade: grade,                 // 'new' | 'A' | 'B' | 'C' (open-box)
              ageDays: ageDays,
              isSample: true
            });
          });
        });
      });
    });
  });

  return catalog;
}

/* Node / CommonJS guard — harmless inline in a browser. */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    MOCK_META: MOCK_META,
    MOCK_ASSUMPTIONS: MOCK_ASSUMPTIONS,
    MOCK_CHANNELS: MOCK_CHANNELS,
    MOCK_STAFF: MOCK_STAFF,
    buildMockCatalog: buildMockCatalog
  };
}
