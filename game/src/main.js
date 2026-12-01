// Sunroot Hollow — main: game state, the day loop, and every player action.
// This is the only file that mutates state; render.js only draws it.
import { VIEW, CROPS, CROP_ORDER, START_COINS, TOTAL_DAYS, RAIN_CHANCE, DAYS_PER_SEASON } from './config.js';
import { makeRandom } from './random.js';
import { emptyBed, stageOf, isReady, growOneDay, computeScore } from './crops.js';
import { waterBed, drainOneDay, rainSoaks, bedRect } from './soil.js';
import { seasonOfDay, seasonChanged, seasonDef, isLastDay } from './seasons.js';
import { buySeed, sellAllHarvest } from './shop.js';
import { bindInput } from './input.js';
import { drawGame } from './render.js';
import { stageShot } from './shots.js';
import { sfx, unlockAudio, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function freshState(seed) {
  return {
    seed,
    rand: makeRandom(seed),
    screen: 'title', // title | playing | gameover
    day: 1,
    seasonKey: 'spring',
    coins: START_COINS,
    beds: Array.from({ length: 20 }, () => emptyBed()),
    seeds: { radish: 5, carrot: 3, sunflower: 2, tomato: 2, pumpkin: 1 },
    harvest: { radish: 0, carrot: 0, sunflower: 0, tomato: 0, pumpkin: 0 },
    tool: 'plant',
    selectedSeed: 'radish',
    shopOpen: false,
    helpOpen: false,
    muted: false,
    banner: null,
    floaters: [],
    rainFlash: false,
    rainedToday: false,
    message: '',
    finalScore: 0,
    stats: { planted: 0, watered: 0, harvested: 0, earned: 0, spent: 0, bestBonus: 1 },
  };
}

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1') || 1;
let state = freshState(seed);

function showBanner(title, sub) {
  state.banner = { title, sub, at: Date.now() };
}

function addFloater(x, y, text, color) {
  state.floaters.push({ x, y, text, color, at: Date.now() });
}

// ---- player actions (the api input.js calls) ----
const api = {
  getState() { return state; },

  startGame() {
    unlockAudio();
    if (state.screen !== 'title') return;
    state.screen = 'playing';
    showBanner('Spring, Day 1', 'Plant something — the valley is waiting!');
    sfx.season();
  },

  restart() {
    unlockAudio();
    const keepSeed = seed;
    state = freshState(keepSeed);
    state.screen = 'playing';
    showBanner('Spring, Day 1', 'A fresh valley, a fresh start!');
  },

  setTool(tool) {
    unlockAudio();
    state.tool = tool;
    if (tool === 'water') sfx.water();
  },

  selectSeed(key) {
    unlockAudio();
    state.selectedSeed = key;
    state.tool = 'plant';
  },

  clickBed(index) {
    unlockAudio();
    if (state.screen !== 'playing' || state.shopOpen || state.helpOpen) return;
    const bed = state.beds[index];
    const rect = bedRect(index);
    if (state.tool === 'plant') {
      if (bed.crop) { state.message = 'That bed is already planted.'; sfx.denied(); return; }
      if ((state.seeds[state.selectedSeed] || 0) <= 0) {
        state.message = `No ${CROPS[state.selectedSeed].name} seeds — visit the shop!`;
        sfx.denied();
        return;
      }
      state.seeds[state.selectedSeed]--;
      bed.crop = state.selectedSeed;
      bed.progress = 0;
      bed.moisture = Math.max(bed.moisture, 60);
      state.stats.planted++;
      addFloater(rect.x + rect.w / 2, rect.y + 10, `🌱 ${CROPS[state.selectedSeed].name}!`, '#2f7a2a');
      sfx.plant();
    } else if (state.tool === 'water') {
      if (bed.moisture >= 100 && bed.crop) {
        state.message = 'That bed is already soaked.';
        return;
      }
      waterBed(bed);
      state.stats.watered++;
      addFloater(rect.x + rect.w / 2, rect.y + 10, '💧', '#4a90c2');
      sfx.water();
    } else if (state.tool === 'harvest') {
      if (!bed.crop) { state.message = 'Nothing planted here yet.'; return; }
      if (!isReady(bed)) {
        state.message = `${CROPS[bed.crop].name} is ${['sprouting', 'growing', 'flowering'][stageOf(bed)]} — not ready yet.`;
        sfx.denied();
        return;
      }
      const value = CROPS[bed.crop].sell;
      state.harvest[bed.crop] = (state.harvest[bed.crop] || 0) + 1;
      state.stats.harvested++;
      addFloater(rect.x + rect.w / 2, rect.y + 6, `+1 ${CROPS[bed.crop].name}`, '#e8a90c');
      bed.crop = null;
      bed.progress = 0;
      sfx.harvest();
      void value;
    }
  },

  endDay() {
    unlockAudio();
    if (state.screen !== 'playing') return;
    state.shopOpen = false;
    state.helpOpen = false;
    const season = seasonOfDay(state.day);
    const rained = state.rand() < RAIN_CHANCE;
    state.rainedToday = rained;
    let readyCount = 0;
    let thirstyCount = 0;
    for (const bed of state.beds) {
      if (rained) rainSoaks(bed);
      const note = growOneDay(bed, season);
      if (note === 'ready') readyCount++;
      if (note === 'thirsty') thirstyCount++;
      drainOneDay(bed);
    }
    if (rained) {
      state.rainFlash = true;
      setTimeout(() => { state.rainFlash = false; }, 1800);
      sfx.rain();
    } else {
      sfx.endDay();
    }
    const nextDay = state.day + 1;
    if (nextDay > TOTAL_DAYS) {
      state.finalScore = computeScore(state);
      state.screen = 'gameover';
      sfx.gameOver();
      return;
    }
    state.day = nextDay;
    const nextSeason = seasonOfDay(nextDay);
    state.seasonKey = nextSeason;
    if (seasonChanged(nextDay - 1, nextDay)) {
      const def = seasonDef(nextDay);
      showBanner(`${def.icon} ${def.name} has arrived!`, def.tip);
      sfx.season();
    } else if (rained) {
      showBanner('🌧 Rain overnight!', 'Every bed is soaked — free watering!');
    } else if (readyCount > 0) {
      showBanner(`Day ${nextDay} — ${readyCount} crop${readyCount > 1 ? 's' : ''} ready!`, 'Switch to the harvest tool (3) and collect them.');
    } else if (thirstyCount > 0) {
      showBanner(`Day ${nextDay}`, `${thirstyCount} crop${thirstyCount > 1 ? 's' : ''} went thirsty — water them!`);
    } else {
      showBanner(`Day ${nextDay}`, seasonDef(nextDay).tip);
    }
  },

  toggleShop() {
    unlockAudio();
    if (state.screen !== 'playing') return;
    state.shopOpen = !state.shopOpen;
    state.helpOpen = false;
  },

  buySeed(key) {
    unlockAudio();
    if (buySeed(state, key)) {
      sfx.buy();
      addFloater(640, 200, `+1 ${CROPS[key].name} seed`, '#2f7a2a');
    } else {
      sfx.denied();
    }
  },

  sellAll() {
    unlockAudio();
    const earned = sellAllHarvest(state);
    if (earned > 0) {
      addFloater(1050, 600, `+$${earned} coins!`, '#e8a90c');
      sfx.coin();
    } else {
      sfx.denied();
    }
  },

  toggleMute() {
    state.muted = toggleMute();
  },

  toggleHelp() {
    state.helpOpen = !state.helpOpen;
  },
};

const mouse = bindInput(canvas, api);

// ---- frame loop ----
function frame(now) {
  const time = now / 1000;
  drawGame(ctx, state, mouse, time);
  requestAnimationFrame(frame);
}

// Stage a screenshot (or not) and go.
stageShot(state, params);
// For staged play shots, park the mouse over a bed so the tool cursor
// (watering can, basket, seed packet) is visible in the screenshot.
if (params.get('shot') && params.get('shot') !== 'start') {
  mouse.x = 448;
  mouse.y = 150;
  mouse.seen = true;
}
requestAnimationFrame(frame);

// Playtest hook: a live snapshot of the game for automated checks.
window.__game = {
  get screen() { return state.screen; },
  get day() { return state.day; },
  get coins() { return state.coins; },
  get score() { return computeScore(state); },
  get tool() { return state.tool; },
  get selectedSeed() { return state.selectedSeed; },
  get season() { return state.seasonKey; },
  get shopOpen() { return state.shopOpen; },
  get state() { return state; },
  api,
};
