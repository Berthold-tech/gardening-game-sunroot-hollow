// Sunroot Hollow — the seed shop: spend coins on seeds, sell the harvest
// basket, and keep the economy honest (never below zero coins).
import { CROPS, CROP_ORDER } from './config.js';
import { totalHarvestValue } from './crops.js';

export function canBuy(state, cropKey) {
  return state.coins >= CROPS[cropKey].price;
}

export function buySeed(state, cropKey) {
  if (!canBuy(state, cropKey)) return false;
  state.coins -= CROPS[cropKey].price;
  state.seeds[cropKey] = (state.seeds[cropKey] || 0) + 1;
  state.stats.spent += CROPS[cropKey].price;
  return true;
}

// Sell the whole harvest basket at once. Returns the coins earned.
export function sellAllHarvest(state) {
  const value = totalHarvestValue(state.harvest);
  if (value <= 0) return 0;
  state.coins += value;
  state.stats.earned += value;
  for (const key of CROP_ORDER) state.harvest[key] = 0;
  return value;
}

// Rows the shop panel draws: one per crop, with price, season note and
// whether the player can afford it right now.
export function shopRows(state) {
  return CROP_ORDER.map((key) => {
    const def = CROPS[key];
    return {
      key,
      name: def.name,
      price: def.price,
      sell: def.sell,
      days: def.days,
      seasons: def.seasons.map((s) => s[0].toUpperCase() + s.slice(1)).join(' / '),
      blurb: def.blurb,
      owned: state.seeds[key] || 0,
      affordable: state.coins >= def.price,
    };
  });
}
