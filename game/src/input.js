// Sunroot Hollow — input: mouse + keyboard, translated into game actions.
// Hit areas live here so render.js and the click handling can never drift.
import { CROP_ORDER } from './config.js';
import { bedAt } from './soil.js';

// ---- clickable regions on the 1280x720 canvas ----
export const UI = {
  // Top-right buttons
  muteBtn: { x: 1180, y: 10, w: 40, h: 40 },
  helpBtn: { x: 1228, y: 10, w: 40, h: 40 },
  // Bottom centre toolbar
  toolbar: { x: 452, y: 548, w: 376, h: 164 },
  toolPlant: { x: 466, y: 560, w: 110, h: 46 },
  toolWater: { x: 584, y: 560, w: 110, h: 46 },
  toolHarvest: { x: 702, y: 560, w: 110, h: 46 },
  shopBtn: { x: 466, y: 618, w: 168, h: 44 },
  endDayBtn: { x: 644, y: 618, w: 168, h: 44 },
  // Seed inventory panel (bottom-left) and harvest panel (bottom-right)
  seedPanel: { x: 12, y: 548, w: 430, h: 164 },
  harvestPanel: { x: 838, y: 548, w: 430, h: 164 },
  sellAllBtn: { x: 1100, y: 554, w: 152, h: 30 },
  // Shop overlay
  shopPanel: { x: 360, y: 110, w: 560, h: 480 },
  shopClose: { x: 856, y: 122, w: 52, h: 34 },
};

export function seedRowRect(i) {
  return { x: UI.seedPanel.x + 10, y: UI.seedPanel.y + 34 + i * 25, w: UI.seedPanel.w - 20, h: 23 };
}

export function harvestRowRect(i) {
  return { x: UI.harvestPanel.x + 10, y: UI.harvestPanel.y + 34 + i * 25, w: UI.harvestPanel.w - 20, h: 23 };
}

export function shopBuyRect(i) {
  return { x: UI.shopPanel.x + 430, y: UI.shopPanel.y + 78 + i * 74, w: 104, h: 40 };
}

function inside(rect, px, py) {
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

// api: the game object from main.js — startGame, restart, setTool,
// selectSeed, clickBed, endDay, toggleShop, buySeed, sellAll, toggleMute,
// toggleHelp. input never mutates state itself.
export function bindInput(canvas, api) {
  const mouse = { x: 640, y: 360, down: false, seen: false };

  function toCanvas(event) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - r.left) / r.width) * 1280,
      y: ((event.clientY - r.top) / r.height) * 720,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toCanvas(event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.seen = true;
  });

  canvas.addEventListener('mousedown', (event) => {
    const p = toCanvas(event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.down = true;
    handleClick(p.x, p.y);
  });

  canvas.addEventListener('mouseup', () => { mouse.down = false; });
  canvas.addEventListener('mouseleave', () => { mouse.down = false; });

  function handleClick(px, py) {
    const state = api.getState();
    if (state.screen === 'title') { api.startGame(); return; }
    if (state.screen === 'gameover') { api.restart(); return; }

    if (inside(UI.muteBtn, px, py)) { api.toggleMute(); return; }
    if (inside(UI.helpBtn, px, py)) { api.toggleHelp(); return; }

    // Shop overlay eats clicks first when open.
    if (state.shopOpen) {
      if (inside(UI.shopClose, px, py)) { api.toggleShop(); return; }
      for (let i = 0; i < CROP_ORDER.length; i++) {
        if (inside(shopBuyRect(i), px, py)) { api.buySeed(CROP_ORDER[i]); return; }
      }
      return; // clicks outside the panel do nothing while shopping
    }

    if (inside(UI.toolPlant, px, py)) { api.setTool('plant'); return; }
    if (inside(UI.toolWater, px, py)) { api.setTool('water'); return; }
    if (inside(UI.toolHarvest, px, py)) { api.setTool('harvest'); return; }
    if (inside(UI.shopBtn, px, py)) { api.toggleShop(); return; }
    if (inside(UI.endDayBtn, px, py)) { api.endDay(); return; }
    if (inside(UI.sellAllBtn, px, py)) { api.sellAll(); return; }

    for (let i = 0; i < CROP_ORDER.length; i++) {
      if (inside(seedRowRect(i), px, py)) { api.selectSeed(CROP_ORDER[i]); return; }
    }

    const bed = bedAt(px, py);
    if (bed >= 0) { api.clickBed(bed); return; }
  }

  window.addEventListener('keydown', (event) => {
    const state = api.getState();
    if (event.repeat) return;
    const k = event.code;
    if (k === 'KeyM') { api.toggleMute(); return; }
    if (state.screen === 'title') {
      if (k === 'Space' || k === 'Enter') api.startGame();
      return;
    }
    if (state.screen === 'gameover') {
      if (k === 'KeyR' || k === 'Space' || k === 'Enter') api.restart();
      return;
    }
    if (k === 'KeyR') { api.restart(); return; }
    if (k === 'KeyS') { api.toggleShop(); return; }
    if (k === 'KeyE' || k === 'Space') { api.endDay(); return; }
    if (k === 'KeyW' || k === 'Digit2') { api.setTool('water'); return; }
    if (k === 'KeyH' || k === 'Digit3') { api.setTool('harvest'); return; }
    if (k === 'Digit1') { api.setTool('plant'); return; }
    if (k.startsWith('Digit')) {
      const n = Number(k.slice(5));
      if (n >= 4 && n <= 8) {
        const crop = CROP_ORDER[n - 4];
        if (crop) api.selectSeed(crop);
      }
    }
    if (k === 'Escape' && state.shopOpen) api.toggleShop();
  });

  return mouse;
}
