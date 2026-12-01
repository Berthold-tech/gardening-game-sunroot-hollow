// Sunroot Hollow — soil: moisture lives in each bed, carries across days,
// and is the thing that decides whether a crop grows at all.
import { GRID } from './config.js';

export const MOISTURE_MAX = 100;
export const MOISTURE_DRAIN_PER_DAY = 35;
export const WATER_AMOUNT = 100;

export function waterBed(bed) {
  bed.moisture = MOISTURE_MAX;
}

export function drainOneDay(bed) {
  bed.moisture = Math.max(0, bed.moisture - MOISTURE_DRAIN_PER_DAY);
}

export function rainSoaks(bed) {
  bed.moisture = MOISTURE_MAX;
}

// 0 = bone dry, 1 = soaked. Drives the soil colour in the renderer.
export function moistureLevel(bed) {
  return bed.moisture / MOISTURE_MAX;
}

export function needsWater(bed) {
  return bed.crop !== null && bed.moisture < 40;
}

// Bed index (0..19) -> rectangle on the 1280x720 canvas.
export function bedRect(index) {
  const col = index % GRID.cols;
  const row = Math.floor(index / GRID.cols);
  return {
    x: GRID.x + col * (GRID.bedW + GRID.gapX),
    y: GRID.y + row * (GRID.bedH + GRID.gapY),
    w: GRID.bedW,
    h: GRID.bedH,
  };
}

// Canvas point -> bed index, or -1 when the point is not on a bed.
export function bedAt(px, py) {
  for (let i = 0; i < GRID.cols * GRID.rows; i++) {
    const r = bedRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
  }
  return -1;
}
