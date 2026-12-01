// Sunroot Hollow — shots: stage each screenshot query (?shot=play etc.)
// into a busy, readable frame, then raise window.__shotReady for the
// screenshot runner. The game itself never reads these helpers.
import { CROPS } from './config.js';
import { emptyBed } from './crops.js';

// A full, mid-game garden: every growth stage visible at once, the
// watering can in hand, both inventories stocked, coins in the purse.
function stagePlayGarden(state) {
  state.screen = 'playing';
  state.day = 9; // Summer, day 2 — tomatoes and sunflowers in season
  state.seasonKey = 'summer';
  state.coins = 87;
  state.tool = 'water';
  state.selectedSeed = 'tomato';
  state.seeds = { radish: 4, carrot: 6, sunflower: 3, tomato: 5, pumpkin: 2 };
  state.harvest = { radish: 5, carrot: 3, sunflower: 2, tomato: 1, pumpkin: 0 };
  state.stats = { planted: 14, watered: 22, harvested: 11, earned: 96, spent: 41, bestBonus: 2 };
  // Layout: one row per growth story, every stage on screen at once.
  const plan = [
    // row 0: sprouts + young
    ['radish', 0.12], ['carrot', 0.18], ['sunflower', 0.35], ['tomato', 0.4], ['pumpkin', 0.3],
    // row 1: flowering / fruiting
    ['sunflower', 0.7], ['tomato', 0.75], ['carrot', 0.65], ['pumpkin', 0.6], ['radish', 0.8],
    // row 2: ready to harvest
    ['tomato', 1], ['pumpkin', 1], ['sunflower', 1], ['carrot', 1], ['radish', 1],
    // row 3: mixed, one empty bed for breathing room
    ['carrot', 0.5], ['radish', 0.22], [null, 0], ['tomato', 0.85], ['sunflower', 0.45],
  ];
  state.beds = plan.map(([crop, progress]) => {
    const bed = emptyBed();
    if (crop) {
      bed.crop = crop;
      bed.progress = progress;
      // Moisture varies so wet and dry soil both read in the shot.
      bed.moisture = crop === 'radish' ? 25 : 55 + ((CROPS[crop].days * 17) % 45);
    } else {
      bed.moisture = 70;
    }
    return bed;
  });
}

function stageHarvestMoment(state) {
  stagePlayGarden(state);
  state.day = 12; // Summer, day 5
  state.coins = 124;
  state.harvest = { radish: 8, carrot: 6, sunflower: 5, tomato: 4, pumpkin: 2 };
  state.tool = 'harvest';
  // Most beds ripe and glowing; a few still growing behind them.
  const ripe = ['tomato', 'pumpkin', 'sunflower', 'carrot', 'radish'];
  state.beds = state.beds.map((bed, i) => {
    if (i < 12) {
      bed.crop = ripe[i % ripe.length];
      bed.progress = 1;
      bed.moisture = 60;
    } else if (i === 17) {
      bed.crop = null;
      bed.progress = 0;
      bed.moisture = 80;
    } else {
      bed.progress = 0.7;
      bed.moisture = 70;
    }
    return bed;
  });
  state.floaters = [
    { x: 430, y: 200, text: '+1 Tomato', color: '#e8a90c', at: Date.now() + 900 },
    { x: 760, y: 300, text: '+$18', color: '#e8a90c', at: Date.now() + 900 },
    { x: 1020, y: 190, text: '+1 Pumpkin', color: '#e8a90c', at: Date.now() + 900 },
  ];
}

function stageSeasonChange(state) {
  stagePlayGarden(state);
  state.day = 15; // Autumn, day 1
  state.seasonKey = 'autumn';
  state.coins = 96;
  state.tool = 'plant';
  state.selectedSeed = 'pumpkin';
  state.banner = {
    title: '🍂 Autumn has arrived!',
    sub: 'Pumpkin & Carrot grow 2x faster!',
    at: Date.now(),
  };
}

export function stageShot(state, params) {
  const shot = params.get('shot');
  if (!shot) return;
  if (shot === 'start') {
    state.screen = 'title';
  } else if (shot === 'play') {
    stagePlayGarden(state);
  } else if (shot === 'harvest') {
    stageHarvestMoment(state);
  } else if (shot === 'season') {
    stageSeasonChange(state);
  }
  // Let one frame paint, then tell the screenshot runner the shot is ready.
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      window.__shotReady = true;
    });
  });
}
