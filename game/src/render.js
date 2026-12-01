// Sunroot Hollow — render, part 1: the valley itself — sky, sun, hills,
// beds, and every crop at every growth stage, all drawn procedurally.
import { VIEW, GRID, CROPS, CROP_ORDER, PALETTE, TOTAL_DAYS } from './config.js';
import { bedRect, moistureLevel } from './soil.js';
import { stageOf } from './crops.js';
import { seasonDef, dayInSeason } from './seasons.js';
import { calendarModel } from './seasons.js';

const TAU = Math.PI * 2;

function lerp(a, b, t) { return a + (b - a) * t; }

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

// ---- sky and landscape ----
function drawSky(ctx, state, time) {
  const season = seasonDef(state.day);
  const g = ctx.createLinearGradient(0, 0, 0, 520);
  g.addColorStop(0, season.skyTop);
  g.addColorStop(1, season.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, 520);

  // Sun with a soft halo (pale in winter).
  const sunX = 1120, sunY = 76;
  ctx.fillStyle = state.seasonKey === 'winter' ? 'rgba(255,246,214,0.85)' : '#ffd94d';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 30, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 217, 77, 0.55)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 40, 0, TAU);
  ctx.stroke();

  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 3; i++) {
    const cx = ((time * 12 + i * 430) % 1500) - 110;
    const cy = 44 + i * 26;
    ellipse(ctx, cx, cy, 46, 16);
    ellipse(ctx, cx + 30, cy + 6, 36, 13);
    ellipse(ctx, cx - 32, cy + 7, 30, 12);
  }

  // Rolling hills behind the beds.
  ctx.fillStyle = season.hill;
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.quadraticCurveTo(320, 440, 640, 500);
  ctx.quadraticCurveTo(960, 545, 1280, 470);
  ctx.lineTo(1280, 520);
  ctx.closePath();
  ctx.fill();

  // Grass ground.
  ctx.fillStyle = '#79c25f';
  ctx.fillRect(0, 516, VIEW.width, 204);
  ctx.fillStyle = '#6ab550';
  for (let i = 0; i < 26; i++) {
    const gx = (i * 97 + 13) % 1280;
    const gy = 528 + ((i * 53) % 180);
    ctx.fillRect(gx, gy, 3, 7);
  }

  // White picket fence along the back of the garden.
  ctx.fillStyle = '#f7f2e4';
  for (let x = 150; x < 1140; x += 34) {
    ctx.fillRect(x, 74, 12, 34);
    ctx.beginPath();
    ctx.moveTo(x, 74);
    ctx.lineTo(x + 6, 66);
    ctx.lineTo(x + 12, 74);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(140, 92, 1000, 6);

  // Winter snowflakes drifting.
  if (state.seasonKey === 'winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 24; i++) {
      const fx = (i * 137 + time * 18) % 1280;
      const fy = (i * 89 + time * 42) % 520;
      ctx.beginPath();
      ctx.arc(fx, fy, 2.5, 0, TAU);
      ctx.fill();
    }
  }
}

// ---- one bed and the plant in it ----
function soilColor(bed) {
  const m = moistureLevel(bed);
  const dry = [138, 90, 51];
  const wet = [93, 58, 30];
  const c = dry.map((d, i) => Math.round(lerp(d, wet[i], m)));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function drawBed(ctx, state, index, time) {
  const bed = state.beds[index];
  const r = bedRect(index);
  // Grass rim, then soil.
  ctx.fillStyle = '#5da24a';
  roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 12);
  ctx.fill();
  ctx.fillStyle = soilColor(bed);
  roundRect(ctx, r.x, r.y, r.w, r.h, 9);
  ctx.fill();
  // Furrow lines.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 8, r.y + (r.h / 3) * i);
    ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 3) * i);
    ctx.stroke();
  }
  // Moisture droplet when the bed is thirsty.
  if (bed.crop && bed.moisture < 40) {
    ctx.fillStyle = '#7ec8f7';
    const bx = r.x + r.w - 18;
    const by = r.y + 16 + Math.sin(time * 3 + index) * 2;
    ctx.beginPath();
    ctx.moveTo(bx, by - 7);
    ctx.quadraticCurveTo(bx + 6, by + 2, bx, by + 7);
    ctx.quadraticCurveTo(bx - 6, by + 2, bx, by - 7);
    ctx.fill();
  }
  if (bed.crop) drawPlant(ctx, bed, r, time);
}

function drawPlant(ctx, bed, r, time) {
  const def = CROPS[bed.crop];
  const stage = stageOf(bed);
  const cx = r.x + r.w / 2;
  const base = r.y + r.h - 12;
  const sway = Math.sin(time * 1.6 + r.x * 0.05) * 2;

  if (stage === 0) {
    // Sprout: two tiny leaves poking out of the soil.
    leaf(ctx, cx - 4, base - 4, 12, -0.6, def.leaf);
    leaf(ctx, cx + 4, base - 4, 12, 0.6, def.leaf);
    return;
  }

  // Stem.
  ctx.strokeStyle = def.leaf;
  ctx.lineWidth = stage === 1 ? 4 : 6;
  ctx.beginPath();
  ctx.moveTo(cx, base);
  const topY = base - (stage === 1 ? 22 : stage === 2 ? 36 : 44);
  ctx.quadraticCurveTo(cx + sway, base - 18, cx + sway, topY);
  ctx.stroke();

  // Leaves.
  const ly = base - 14;
  leaf(ctx, cx, ly, 20, -0.9, def.leaf);
  leaf(ctx, cx, ly - 6, 20, 0.9, def.leaf);
  if (stage >= 2) {
    leaf(ctx, cx + sway, topY + 12, 16, -0.5, def.leaf);
    leaf(ctx, cx + sway, topY + 12, 16, 0.5, def.leaf);
  }

  if (stage === 2) {
    // Flowering / fruiting: a flower or small fruit on top.
    drawFlower(ctx, cx + sway, topY - 4, def, 0.8);
    return;
  }

  // Ready: the full crop, plus a golden sparkle so it reads instantly.
  drawRipeCrop(ctx, def, cx + sway, base, topY, time);
  const sx = cx + 34;
  const sy = base - 52 + Math.sin(time * 4) * 3;
  ctx.fillStyle = '#ffe066';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✦', sx, sy);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('READY', cx, r.y + 14);
}

function drawFlower(ctx, x, y, def, scale) {
  ctx.fillStyle = def.flower;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    ellipse(ctx, x + Math.cos(a) * 8 * scale, y + Math.sin(a) * 8 * scale, 6 * scale, 6 * scale);
  }
  ctx.fillStyle = def.fruit;
  ellipse(ctx, x, y, 5 * scale, 5 * scale);
}

function drawRipeCrop(ctx, def, cx, base, topY, time) {
  const bob = Math.sin(time * 2 + cx) * 1.5;
  if (def.key === 'radish') {
    ctx.fillStyle = def.fruit;
    ellipse(ctx, cx, base - 8 + bob, 13, 12);
    ctx.fillStyle = '#c22f2f';
    ellipse(ctx, cx - 4, base - 10 + bob, 5, 4);
  } else if (def.key === 'carrot') {
    ctx.fillStyle = def.fruit;
    ctx.beginPath();
    ctx.moveTo(cx - 9, base - 16 + bob);
    ctx.lineTo(cx + 9, base - 16 + bob);
    ctx.lineTo(cx, base - 2);
    ctx.closePath();
    ctx.fill();
  } else if (def.key === 'sunflower') {
    ctx.fillStyle = def.flower;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      ellipse(ctx, cx + Math.cos(a) * 15, topY - 6 + Math.sin(a) * 15, 7, 7);
    }
    ctx.fillStyle = '#6b4423';
    ellipse(ctx, cx, topY - 6, 11, 11);
    ctx.fillStyle = '#3a2a18';
    ellipse(ctx, cx - 3, topY - 8, 2, 2);
    ellipse(ctx, cx + 3, topY - 4, 2, 2);
  } else if (def.key === 'tomato') {
    ctx.fillStyle = def.fruit;
    ellipse(ctx, cx - 12, base - 16 + bob, 10, 10);
    ellipse(ctx, cx + 11, base - 12 + bob, 10, 10);
    ellipse(ctx, cx, base - 26 + bob, 11, 11);
    ctx.fillStyle = '#ff8a80';
    ellipse(ctx, cx - 14, base - 19 + bob, 3, 3);
    ellipse(ctx, cx - 2, base - 29 + bob, 3, 3);
  } else if (def.key === 'pumpkin') {
    ctx.fillStyle = def.fruit;
    ellipse(ctx, cx, base - 12 + bob, 22, 17);
    ctx.strokeStyle = '#d35400';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 8, base - 27 + bob);
    ctx.quadraticCurveTo(cx - 6, base - 10, cx - 8, base + 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 8, base - 27 + bob);
    ctx.quadraticCurveTo(cx + 6, base - 10, cx + 8, base + 2);
    ctx.stroke();
    ctx.strokeStyle = '#3d8b40';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, base - 28 + bob);
    ctx.lineTo(cx + 3, base - 34 + bob);
    ctx.stroke();
  }
}

// ---- rain streaks while the rain flash is on ----
function drawRain(ctx, time) {
  ctx.strokeStyle = 'rgba(174, 214, 241, 0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    const x = (i * 173 + time * 260) % 1320 - 20;
    const y = (i * 97 + time * 520) % 560;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 16);
    ctx.stroke();
  }
}

// ---- HUD: calendar, coins, inventories, toolbar ----
import { UI, seedRowRect, harvestRowRect, shopBuyRect } from './input.js';
import { shopRows } from './shop.js';
import { computeScore } from './crops.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawCalendar(ctx, state) {
  const season = seasonDef(state.day);
  panel(ctx, 12, 8, 336, 84);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Day ${state.day} of ${TOTAL_DAYS}  ·  ${season.name} — day ${dayInSeason(state.day)} of 7`, 24, 30);
  const chips = calendarModel(state.day);
  chips.forEach((chip, i) => {
    const x = 22 + i * 80;
    const y = 40;
    ctx.fillStyle = chip.current ? chip.accent : chip.past ? '#c9c2b2' : '#efe8d6';
    roundRect(ctx, x, y, 72, 40, 9);
    ctx.fill();
    if (chip.current) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    ctx.fillStyle = chip.current ? '#3a2a18' : '#6b563e';
    ctx.font = '15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(chip.icon, x + 36, y + 17);
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(chip.name, x + 36, y + 32);
  });
}

function drawTopBar(ctx, state) {
  // Coins + score pill, top centre.
  panel(ctx, 470, 10, 340, 44);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 19px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e8a90c';
  ctx.beginPath();
  ctx.arc(496, 32, 11, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#8a5a00';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('$', 496, 37);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 19px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${state.coins} coins`, 514, 38);
  ctx.fillStyle = PALETTE.softInk;
  ctx.font = '15px sans-serif';
  ctx.fillText(`Score ${computeScore(state)}`, 660, 38);

  // Mute + help buttons, top right.
  for (const [rect, label] of [[UI.muteBtn, state.muted ? '🔇' : '🔊'], [UI.helpBtn, '?']]) {
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 9);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 6);
  }
}

function drawSeedPanel(ctx, state) {
  panel(ctx, UI.seedPanel.x, UI.seedPanel.y, UI.seedPanel.w, UI.seedPanel.h);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌱 Seed Inventory  (click to select · keys 4–8)', UI.seedPanel.x + 12, UI.seedPanel.y + 22);
  CROP_ORDER.forEach((key, i) => {
    const def = CROPS[key];
    const r = seedRowRect(i);
    const selected = state.tool === 'plant' && state.selectedSeed === key;
    if (selected) {
      ctx.fillStyle = '#ffe9a8';
      roundRect(ctx, r.x, r.y, r.w, r.h, 6);
      ctx.fill();
    }
    ctx.fillStyle = def.fruit;
    ellipse(ctx, r.x + 12, r.y + 12, 7, 7);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(def.name, r.x + 26, r.y + 17);
    ctx.fillStyle = PALETTE.softInk;
    ctx.fillText(`${def.days}d · ${def.seasons.map((s) => s[0].toUpperCase() + s.slice(1)).join('/')}`, r.x + 120, r.y + 17);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`× ${state.seeds[key] || 0}`, r.x + r.w - 8, r.y + 17);
  });
}

function drawHarvestPanel(ctx, state) {
  panel(ctx, UI.harvestPanel.x, UI.harvestPanel.y, UI.harvestPanel.w, UI.harvestPanel.h);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🧺 Harvest Basket', UI.harvestPanel.x + 12, UI.harvestPanel.y + 22);
  CROP_ORDER.forEach((key, i) => {
    const def = CROPS[key];
    const r = harvestRowRect(i);
    ctx.fillStyle = def.fruit;
    ellipse(ctx, r.x + 12, r.y + 12, 7, 7);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(def.plural, r.x + 26, r.y + 17);
    ctx.fillStyle = PALETTE.softInk;
    ctx.fillText(`sells $${def.sell} each`, r.x + 120, r.y + 17);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`× ${state.harvest[key] || 0}`, r.x + r.w - 8, r.y + 17);
  });
  // Sell all button, top-right of the panel so it never covers a row.
  const b = UI.sellAllBtn;
  const value = CROP_ORDER.reduce((s, k) => s + (state.harvest[k] || 0) * CROPS[k].sell, 0);
  ctx.fillStyle = value > 0 ? '#2f9e44' : '#9a938a';
  roundRect(ctx, b.x, b.y, b.w, b.h, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(value > 0 ? `Sell all · +$${value}` : 'Sell all', b.x + b.w / 2, b.y + 21);
}

function toolButton(ctx, rect, label, sub, active, key) {
  ctx.fillStyle = active ? '#ffd94d' : '#f3ead2';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 9);
  ctx.fill();
  ctx.strokeStyle = active ? '#b8860b' : PALETTE.panelEdge;
  ctx.lineWidth = active ? 3 : 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + 20);
  ctx.fillStyle = PALETTE.softInk;
  ctx.font = '11px sans-serif';
  ctx.fillText(sub, rect.x + rect.w / 2, rect.y + 36);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 10px sans-serif';
  ctx.fillText(key, rect.x + rect.w - 12, rect.y + 13);
}

function drawToolbar(ctx, state) {
  panel(ctx, UI.toolbar.x, UI.toolbar.y, UI.toolbar.w, UI.toolbar.h);
  toolButton(ctx, UI.toolPlant, '🌱 Plant', CROPS[state.selectedSeed].name, state.tool === 'plant', '1');
  toolButton(ctx, UI.toolWater, '🚿 Water', 'soil stays wet', state.tool === 'water', '2');
  toolButton(ctx, UI.toolHarvest, '🧺 Harvest', 'ready crops', state.tool === 'harvest', '3');
  // Shop + End Day.
  const s = UI.shopBtn;
  ctx.fillStyle = '#7a5a34';
  roundRect(ctx, s.x, s.y, s.w, s.h, 9);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🛒 Seed Shop (S)', s.x + s.w / 2, s.y + 28);
  const e = UI.endDayBtn;
  ctx.fillStyle = '#2f6fb2';
  roundRect(ctx, e.x, e.y, e.w, e.h, 9);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('🌙 End Day (E)', e.x + e.w / 2, e.y + 28);
  ctx.fillStyle = PALETTE.softInk;
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Watered crops grow overnight. Rain may help!', 640, UI.toolbar.y + 152);
}

// ---- overlays: shop, title, game over, banner, floaters ----
function drawShop(ctx, state) {
  ctx.fillStyle = 'rgba(40, 30, 15, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const p = UI.shopPanel;
  panel(ctx, p.x, p.y, p.w, p.h);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🛒 Seed Shop', p.x + 20, p.y + 36);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = PALETTE.softInk;
  ctx.fillText(`You have ${state.coins} coins — in-season crops grow 2x faster.`, p.x + 20, p.y + 58);
  const c = UI.shopClose;
  ctx.fillStyle = '#c0392b';
  roundRect(ctx, c.x, c.y, c.w, c.h, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✕', c.x + c.w / 2, c.y + 23);
  shopRows(state).forEach((row, i) => {
    const y = p.y + 78 + i * 74;
    ctx.fillStyle = i % 2 ? '#f7f0dc' : '#fffdf0';
    roundRect(ctx, p.x + 16, y, p.w - 32, 64, 10);
    ctx.fill();
    ctx.fillStyle = CROPS[row.key].fruit;
    ellipse(ctx, p.x + 44, y + 32, 13, 13);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${row.name}  ·  $${row.price}  ·  sells $${row.sell}`, p.x + 66, y + 26);
    ctx.fillStyle = PALETTE.softInk;
    ctx.font = '13px sans-serif';
    ctx.fillText(`${row.days} day${row.days > 1 ? 's' : ''} · Best: ${row.seasons} · ${row.blurb}`, p.x + 66, y + 48);
    ctx.fillStyle = PALETTE.softInk;
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`owned ×${row.owned}`, p.x + 420, y + 32);
    const b = shopBuyRect(i);
    ctx.fillStyle = row.affordable ? '#2f9e44' : '#9a938a';
    roundRect(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Buy', b.x + b.w / 2, b.y + 26);
  });
}

function drawTitle(ctx, state, time) {
  ctx.fillStyle = 'rgba(30, 60, 30, 0.35)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = 'rgba(255, 253, 240, 0.95)';
  roundRect(ctx, 290, 100, 700, 420, 20);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2f7a2a';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('Sunroot Hollow', 640, 185);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '20px sans-serif';
  ctx.fillText('A sunny little gardening game — 28 days, four seasons,', 640, 228);
  ctx.fillText('one very thirsty valley.', 640, 256);
  ctx.font = '17px sans-serif';
  ctx.fillStyle = PALETTE.softInk;
  const lines = [
    '🌱  Plant seeds (click a seed, then a bed)   🚿  Water them (tool 2)',
    '🧺  Harvest when READY, sell the basket, buy more seeds',
    '☀️  In-season crops grow 2× faster  ·  🌧  Rain waters for free',
    '🌙  End Day to grow overnight — Winter ends the game on Day 28',
    '',
    'Keys: 1 Plant · 2 Water · 3 Harvest · 4–8 pick a seed · S Shop · E End Day · R Restart',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, 296 + i * 27));
  const pulse = 0.75 + Math.sin(time * 3) * 0.25;
  ctx.fillStyle = `rgba(47, 122, 42, ${pulse})`;
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('Click or press Space to start', 640, 492);
}

function drawGameOver(ctx, state) {
  ctx.fillStyle = 'rgba(30, 30, 50, 0.5)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = 'rgba(255, 253, 240, 0.97)';
  roundRect(ctx, 330, 130, 620, 420, 20);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2f7a2a';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('Winter has passed ❄️', 640, 200);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '20px sans-serif';
  ctx.fillText('The valley rests under snow. Your harvest is in!', 640, 238);
  ctx.font = 'bold 34px sans-serif';
  ctx.fillStyle = '#b8860b';
  ctx.fillText(`Final score: ${state.finalScore}`, 640, 300);
  ctx.fillStyle = PALETTE.softInk;
  ctx.font = '17px sans-serif';
  const s = state.stats;
  ctx.fillText(`Coins ${state.coins}  ·  Planted ${s.planted}  ·  Watered ${s.watered}  ·  Harvested ${s.harvested}  ·  Earned $${s.earned}`, 640, 340);
  ctx.fillText(`Best season bonus: ${s.bestBonus}x growth on in-season crops`, 640, 368);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '17px sans-serif';
  ctx.fillText('Thanks for tending Sunroot Hollow!', 640, 412);
  const pulse = 0.75 + Math.sin(Date.now() / 300) * 0.25;
  ctx.fillStyle = `rgba(47, 122, 42, ${pulse})`;
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Press R to play again', 640, 500);
}

function drawBanner(ctx, state) {
  if (!state.banner) return;
  const b = state.banner;
  const age = (Date.now() - b.at) / 1000;
  if (age > 3.2) return;
  const alpha = age < 0.3 ? age / 0.3 : age > 2.6 ? (3.2 - age) / 0.6 : 1;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.fillStyle = 'rgba(58, 42, 24, 0.9)';
  roundRect(ctx, 390, 180, 500, 92, 14);
  ctx.fill();
  ctx.fillStyle = '#ffe066';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(b.title, 640, 222);
  ctx.fillStyle = '#fff';
  ctx.font = '17px sans-serif';
  ctx.fillText(b.sub, 640, 252);
  ctx.restore();
}

function drawFloaters(ctx, state) {
  const now = Date.now();
  ctx.textAlign = 'center';
  state.floaters = state.floaters.filter((f) => now - f.at < 1400);
  for (const f of state.floaters) {
    const age = (now - f.at) / 1400;
    ctx.globalAlpha = 1 - age;
    ctx.fillStyle = f.color || '#fff';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(f.text, f.x, f.y - age * 46);
  }
  ctx.globalAlpha = 1;
}

// ---- the watering-can cursor (and friends) ----
function drawCursor(ctx, state, mouse) {
  if (!mouse.seen) return;
  const { x, y } = mouse;
  ctx.save();
  if (state.tool === 'water') {
    // A watering can in hand.
    ctx.translate(x, y);
    ctx.fillStyle = '#4a90c2';
    roundRect(ctx, -16, -12, 30, 22, 6);
    ctx.fill();
    ctx.fillStyle = '#3a78a8';
    ctx.beginPath();
    ctx.moveTo(12, -6);
    ctx.lineTo(30, 4);
    ctx.lineTo(28, 10);
    ctx.lineTo(10, 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7ec8f7';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(32 + i * 2, 12 + i * 5, 2, 0, TAU);
      ctx.fill();
    }
    ctx.strokeStyle = '#3a78a8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-6, -12, 9, Math.PI, 0);
    ctx.stroke();
  } else if (state.tool === 'harvest') {
    ctx.translate(x, y);
    ctx.fillStyle = '#b07a3a';
    ctx.beginPath();
    ctx.moveTo(-14, -4);
    ctx.lineTo(14, -4);
    ctx.lineTo(10, 12);
    ctx.lineTo(-10, 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7a5a34';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -4, 10, Math.PI, 0);
    ctx.stroke();
  } else {
    // Plant tool: a little seed packet.
    ctx.translate(x, y);
    ctx.fillStyle = '#f3ead2';
    roundRect(ctx, -11, -14, 22, 28, 4);
    ctx.fill();
    ctx.strokeStyle = '#7a5a34';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = CROPS[state.selectedSeed].fruit;
    ellipse(ctx, 0, 0, 6, 6);
    ctx.fillStyle = '#3f9e4d';
    ellipse(ctx, -5, -6, 3, 3);
    ellipse(ctx, 5, -6, 3, 3);
  }
  ctx.restore();
}

// ---- the frame ----
export function drawGame(ctx, state, mouse, time) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawSky(ctx, state, time);
  for (let i = 0; i < state.beds.length; i++) drawBed(ctx, state, i, time);
  if (state.rainFlash) drawRain(ctx, time);
  drawCalendar(ctx, state);
  drawTopBar(ctx, state);
  drawSeedPanel(ctx, state);
  drawHarvestPanel(ctx, state);
  drawToolbar(ctx, state);
  drawFloaters(ctx, state);
  drawBanner(ctx, state);
  if (state.shopOpen) drawShop(ctx, state);
  if (state.helpOpen) {
    ctx.fillStyle = 'rgba(40, 30, 15, 0.45)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    panel(ctx, 340, 200, 600, 240);
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'center';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('How to play', 640, 240);
    ctx.font = '16px sans-serif';
    ctx.fillStyle = PALETTE.softInk;
    ctx.fillText('Plant seeds in empty beds, water them, and harvest when READY.', 640, 278);
    ctx.fillText('Dry soil stops growth. Rain waters everything for free.', 640, 306);
    ctx.fillText('In-season crops grow twice as fast — check the calendar!', 640, 334);
    ctx.fillText('Sell your harvest, buy more seeds, and beat Winter.', 640, 362);
    ctx.fillStyle = '#2f7a2a';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('Click ? again or press anywhere to close', 640, 404);
  }
  if (state.screen === 'title') drawTitle(ctx, state, time);
  if (state.screen === 'gameover') drawGameOver(ctx, state);
  if (state.screen === 'playing') drawCursor(ctx, state, mouse);
}
