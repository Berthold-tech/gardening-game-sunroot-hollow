// Sunroot Hollow — crops: what a bed holds, how it grows, and what it is worth.
// A bed is { crop, progress, moisture } — progress 0..1, moisture 0..100.
import { CROPS, CROP_ORDER, STAGES, SEASONS } from './config.js';

export function emptyBed() {
  return { crop: null, progress: 0, moisture: 45 };
}

export function cropDef(key) {
  return CROPS[key];
}

export function cropName(key) {
  return CROPS[key].name;
}

// Stage index 0 sprout, 1 young, 2 flowering/fruiting, 3 ready to harvest.
export function stageOf(bed) {
  if (!bed.crop) return -1;
  if (bed.progress >= 1) return 3;
  if (bed.progress >= STAGES[2].at) return 2;
  if (bed.progress >= STAGES[1].at) return 1;
  return 0;
}

export function isReady(bed) {
  return bed.crop !== null && bed.progress >= 1;
}

// Growth multiplier for one watered day: 2x in the crop's season, half speed
// for cold-hardy crops in winter, frozen solid for anything else in winter.
export function growthRate(cropKey, seasonKey) {
  const def = CROPS[cropKey];
  if (seasonKey === 'winter') return def.cold ? 0.5 : 0;
  return def.seasons.includes(seasonKey) ? 2 : 1;
}

// One day of growth for a bed that was watered (moisture > 0).
// Returns a short note when something notable happened, else ''.
export function growOneDay(bed, seasonKey) {
  if (!bed.crop) return '';
  if (bed.moisture <= 0) return 'thirsty';
  const def = CROPS[bed.crop];
  const rate = growthRate(bed.crop, seasonKey);
  if (rate === 0) return 'frozen';
  bed.progress = Math.min(1, bed.progress + (rate / def.days));
  return bed.progress >= 1 ? 'ready' : '';
}

// What the player pockets by harvesting this bed, and how many of the crop
// go into the harvest basket.
export function harvestValue(bed) {
  return CROPS[bed.crop].sell;
}

export function totalHarvestValue(harvest) {
  let sum = 0;
  for (const key of CROP_ORDER) sum += (harvest[key] || 0) * CROPS[key].sell;
  return sum;
}

export function totalSeedValue(seeds) {
  let sum = 0;
  for (const key of CROP_ORDER) sum += (seeds[key] || 0) * CROPS[key].price;
  return sum;
}

// Score = coins in hand + value of the un-sold harvest basket.
export function computeScore(state) {
  return state.coins + totalHarvestValue(state.harvest);
}
