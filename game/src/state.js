// Oasis Bloom — game state and rules.
// One job: the garden's state and every rule that changes it (plant, water,
// harvest, end of day, sandstorm withering, scoring). Rendering never
// mutates state; input only calls these functions.

import { CROPS, MARKET_ORDERS, SEED_ORDER, SHOP_PRICES, TUNING, seasonOf, harvestValue } from './data.js';

/** A fresh run. `seed` only decorates the garden; rules never read randomness. */
export function createGame(seed = 1) {
  const beds = [];
  for (let i = 0; i < TUNING.beds; i++) {
    beds.push({ crop: null, growth: 0, moisture: 0, withered: false });
  }
  return {
    seed,
    screen: 'title', // 'title' | 'play' | 'end'
    day: 1,
    coins: 0,
    water: TUNING.wellStart,
    hearts: TUNING.heartsStart,
    seeds: { ...TUNING.startingSeeds },
    harvest: { rose: 0, pear: 0, herb: 0, melon: 0, palm: 0, fig: 0 },
    orders: MARKET_ORDERS.map((o) => ({ ...o, done: false, expired: false })),
    beds,
    selectedSeed: 'rose',
    tool: 'can', // 'can' — the watering can is always in hand
    hoverBed: -1,
    message: 'Plant a seed, water it, harvest before the sandstorm.',
    stats: { planted: 0, watered: 0, harvested: 0, withered: 0 },
    finalScore: 0,
    // Shot-mode decoration: a frozen watering pose for the action screenshot.
    actionBed: -1,
    actionKind: null,
  };
}

/** Growth stage 0..3 of a bed: seed, sprout, growing, mature. */
export function bedStage(bed) {
  if (!bed.crop) return -1;
  const crop = CROPS[bed.crop];
  if (bed.growth >= crop.days) return 3;
  return Math.min(2, Math.floor((bed.growth / crop.days) * 3));
}

/** A bed is ready to harvest. */
export function bedReady(bed) {
  return bed.crop !== null && bedStage(bed) === 3;
}

/** Plant the selected seed in an empty bed. Returns a message or null when refused. */
export function plantSeed(game, bedIndex) {
  const bed = game.beds[bedIndex];
  if (!bed || bed.crop) return null;
  const cropId = game.selectedSeed;
  if (game.seeds[cropId] <= 0) {
    game.message = `No ${CROPS[cropId].name} seeds left — pick another packet.`;
    return 'empty';
  }
  bed.crop = cropId;
  bed.growth = 0;
  bed.moisture = 0;
  bed.withered = false;
  game.seeds[cropId]--;
  game.stats.planted++;
  game.message = `${CROPS[cropId].name} planted — water it so it grows.`;
  return 'plant';
}

/** Water a planted bed: 1 well water becomes 1 soil moisture. */
export function waterBed(game, bedIndex) {
  const bed = game.beds[bedIndex];
  if (!bed || !bed.crop) return null;
  if (bedReady(bed)) return null;
  if (game.water <= 0) {
    game.message = 'The well is dry — end the day and it refills a little.';
    return 'dry';
  }
  if (bed.moisture >= 2) {
    game.message = 'This soil is soaked already — save the water.';
    return 'soaked';
  }
  game.water--;
  bed.moisture++;
  game.stats.watered++;
  game.message = `Watered the ${CROPS[bed.crop].name} — moisture carries to tomorrow.`;
  return 'water';
}

/** Harvest a mature bed. Returns coins earned or null. */
export function harvestBed(game, bedIndex) {
  const bed = game.beds[bedIndex];
  if (!bed || !bedReady(bed)) return null;
  const cropId = bed.crop;
  const coins = harvestValue(cropId, game.day);
  game.coins += coins;
  game.harvest[cropId] += CROPS[cropId].yield;
  game.stats.harvested += CROPS[cropId].yield;
  bed.crop = null;
  bed.growth = 0;
  bed.moisture = 0;
  const bonus = seasonOf(game.day).id === 'bloom' ? ' (Bloom bonus!)' : '';
  game.message = `Harvested ${CROPS[cropId].name} for ${coins} coins${bonus}.`;
  return coins;
}

/** Deliver a market order: hand over the wanted harvest for its coin reward. */
export function fulfillOrder(game, orderId) {
  const order = game.orders.find((o) => o.id === orderId);
  if (!order || order.done || order.expired) return null;
  const have = game.harvest[order.crop];
  if (have < order.qty) {
    game.message = `${order.trader} wants ${order.qty} ${CROPS[order.crop].name} — you have ${have}. Harvest more first.`;
    return 'short';
  }
  game.harvest[order.crop] -= order.qty;
  game.coins += order.reward;
  order.done = true;
  game.message = `Delivered ${order.qty} ${CROPS[order.crop].name} to ${order.trader} — ${order.reward} coins!`;
  return 'deliver';
}

/** Buy one seed of a crop from the seed shop. */
export function buySeed(game, cropId) {
  const price = SHOP_PRICES[cropId];
  if (price === undefined) return null;
  if (game.coins < price) {
    game.message = `${CROPS[cropId].name} seeds cost ${price} coins — you have ${game.coins}. Sell a harvest first.`;
    return 'poor';
  }
  game.coins -= price;
  game.seeds[cropId]++;
  game.message = `Bought 1 ${CROPS[cropId].name} seed for ${price} coins.`;
  return 'buy';
}

/** One click on a bed does the obvious thing: plant, water, or harvest. */
export function actOnBed(game, bedIndex) {
  const bed = game.beds[bedIndex];
  if (!bed) return null;
  if (!bed.crop) return plantSeed(game, bedIndex);
  if (bedReady(bed)) {
    const coins = harvestBed(game, bedIndex);
    return coins === null ? null : 'harvest';
  }
  return waterBed(game, bedIndex);
}

/** End the day: crops drink their moisture and grow; the well refills slowly. */
export function endDay(game) {
  if (game.screen !== 'play') return;
  const season = seasonOf(game.day);
  let grew = 0;
  let lost = 0;
  for (const bed of game.beds) {
    if (!bed.crop) continue;
    if (bed.moisture > 0) {
      bed.moisture--;
      bed.growth++;
      grew++;
    } else if (bed.crop === 'palm' && game.day % 2 === 0) {
      // Deep roots: a date palm drinks from the spring on alternate dry days.
      bed.growth++;
      grew++;
    } else if (season.id === 'storm' && bedStage(bed) < 2) {
      // A young shoot with no water withers in the sandstorm.
      bed.crop = null;
      bed.growth = 0;
      bed.moisture = 0;
      bed.withered = true;
      game.stats.withered++;
      game.hearts--;
      lost++;
    }
  }
  game.water = Math.min(TUNING.wellMax, game.water + TUNING.wellRefillPerDay);
  game.day++;
  // Orders whose last day has passed lapse unfilled.
  for (const o of game.orders) {
    if (!o.done && !o.expired && game.day > o.byDay) o.expired = true;
  }
  if (lost > 0) {
    game.message = `The sandstorm withered ${lost} young shoot${lost > 1 ? 's' : ''} — water them before storm days!`;
  } else if (grew > 0) {
    game.message = `Day ${game.day}: ${grew} crop${grew > 1 ? 's' : ''} grew overnight. The well refilled a little.`;
  } else {
    game.message = `Day ${game.day}: nothing grew — dry soil grows nothing. Water your beds!`;
  }
  if (game.day > TUNING.daysTotal || game.hearts <= 0) {
    endSeason(game);
  }
}

/** Close the run and compute the final harvest score. */
export function endSeason(game) {
  game.screen = 'end';
  const harvested = Object.values(game.harvest).reduce((a, b) => a + b, 0);
  game.finalScore = game.coins + harvested * 2 + game.hearts * 5;
  game.message =
    game.hearts <= 0
      ? 'The oasis ran dry — the garden could not survive the storm.'
      : 'The season is over — the oasis kept its bloom.';
}

/** Total harvested pieces, for the end screen. */
export function totalHarvested(game) {
  return Object.values(game.harvest).reduce((a, b) => a + b, 0);
}

/** Seed packet labels for the inventory bar. */
export function seedPackets(game) {
  return SEED_ORDER.map((id) => ({
    id,
    name: CROPS[id].name,
    short: CROPS[id].short,
    count: game.seeds[id],
    key: CROPS[id].key,
    color: CROPS[id].color,
    days: CROPS[id].days,
    value: CROPS[id].value,
  }));
}
