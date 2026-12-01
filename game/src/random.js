// Sunroot Hollow — seeded randomness: one tiny mulberry32 so a fixed seed
// always grows the same garden (screenshots and playtests stay repeatable).
export function makeRandom(seed) {
  let a = (seed >>> 0) || 1;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick one item from a list with the given random function.
export function pick(rand, list) {
  return list[Math.floor(rand() * list.length)];
}

// Integer in [min, max] inclusive.
export function randInt(rand, min, max) {
  return min + Math.floor(rand() * (max - min + 1));
}
