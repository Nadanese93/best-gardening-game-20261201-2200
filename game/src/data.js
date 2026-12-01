// Oasis Bloom — crop, season and tuning data.
// One job: everything the garden knows about plants and seasons lives here.
// No other file hard-codes a crop's days, thirst or value.

/** Every plantable crop. days = watered days to mature. water = moisture the crop drinks over its life. */
export const CROPS = {
  rose: {
    id: 'rose', key: '1', name: 'Desert Rose', short: 'ROSE',
    days: 1, water: 1, yield: 1, value: 4,
    color: '#e75480', leaf: '#2e7d5b', blurb: 'Blooms in a day',
  },
  pear: {
    id: 'pear', key: '2', name: 'Prickly Pear', short: 'PEAR',
    days: 2, water: 1, yield: 2, value: 6,
    color: '#3fae6a', leaf: '#2e7d5b', blurb: 'Sips water, fruits fast',
  },
  herb: {
    id: 'herb', key: '3', name: 'Oasis Herb', short: 'HERB',
    days: 2, water: 2, yield: 3, value: 7,
    color: '#7fb069', leaf: '#4a7c59', blurb: 'Three sprigs a harvest',
  },
  melon: {
    id: 'melon', key: '4', name: 'Sand Melon', short: 'MELON',
    days: 3, water: 3, yield: 2, value: 10,
    color: '#5cb85c', leaf: '#2e7d5b', blurb: 'Thirsty — water daily',
  },
  palm: {
    id: 'palm', key: '5', name: 'Date Palm', short: 'PALM',
    days: 4, water: 2, yield: 3, value: 12,
    color: '#8a5a2b', leaf: '#1f6f4a', blurb: 'Deep roots, slow, rich',
  },
  fig: {
    id: 'fig', key: '6', name: 'Desert Fig', short: 'FIG',
    days: 5, water: 2, yield: 2, value: 15,
    color: '#8e44ad', leaf: '#4a7c59', blurb: 'Slowest, richest — plant early',
  },
};

/** Seed packets in the order they sit in the inventory bar. */
export const SEED_ORDER = ['rose', 'pear', 'herb', 'melon', 'palm', 'fig'];

/** The three seasons of one 9-day run. Bloom pays a harvest bonus. */
export const SEASONS = [
  { id: 'dry', name: 'DRY SEASON', days: [1, 2, 3], color: '#d9a441', dark: '#8a6a1f', note: 'Water is scarce — the well refills slowly' },
  { id: 'bloom', name: 'BLOOM SEASON', days: [4, 5, 6], color: '#e75480', dark: '#9c2b52', note: 'Harvests pay +50% while the oasis blooms' },
  { id: 'storm', name: 'SANDSTORM SEASON', days: [7, 8, 9], color: '#c96f4a', dark: '#8a3f22', note: 'Young unwatered shoots wither in the storm' },
];

/** Tuning for one run. */
export const TUNING = {
  beds: 12,
  daysTotal: 9,
  wellMax: 10,
  wellStart: 8,
  wellRefillPerDay: 3,
  heartsStart: 3,
  bloomBonus: 0.5,
  startingSeeds: { rose: 6, pear: 5, herb: 4, melon: 3, palm: 2, fig: 2 },
};

/** Traders at the market: fixed orders, same every run (deterministic).
 *  qty = harvest pieces wanted, reward = coins on delivery, byDay = last day to deliver.
 *  The fig order is the payoff for planting figs early: a fig sown on day 1–2
 *  ripens in Bloom season, one sown late ripens into the sandstorm. */
export const MARKET_ORDERS = [
  { id: 'o1', trader: 'Trader Amira', crop: 'herb', qty: 3, reward: 30, byDay: 6 },
  { id: 'o2', trader: 'Trader Basil', crop: 'melon', qty: 2, reward: 28, byDay: 8 },
  { id: 'o3', trader: 'Trader Zafira', crop: 'fig', qty: 2, reward: 45, byDay: 9 },
];

/** Seed shop: coins for one seed packet of a crop. */
export const SHOP_PRICES = { rose: 2, pear: 3, herb: 4, melon: 5, palm: 6, fig: 8 };

/** The season a day belongs to. */
export function seasonOf(day) {
  for (const s of SEASONS) if (s.days.includes(day)) return s;
  return SEASONS[SEASONS.length - 1];
}

/** Coin value of one harvest of a crop on a given day (Bloom bonus applied). */
export function harvestValue(cropId, day) {
  const crop = CROPS[cropId];
  const base = crop.value * crop.yield;
  return seasonOf(day).id === 'bloom' ? Math.round(base * (1 + TUNING.bloomBonus)) : base;
}
