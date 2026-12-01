// Sunroot Hollow — seasons: 7 days each, four to a year; the calendar the
// player plans around, and the bonus that makes "plant now or wait" a real
// choice.
import { DAYS_PER_SEASON, SEASONS, SEASON_ORDER, TOTAL_DAYS } from './config.js';

export function seasonOfDay(day) {
  const idx = Math.min(SEASON_ORDER.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return SEASON_ORDER[idx];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function seasonDef(day) {
  return SEASONS[seasonOfDay(day)];
}

export function isLastDay(day) {
  return day >= TOTAL_DAYS;
}

// True when the day that just ended was the last day of its season.
export function seasonChanged(fromDay, toDay) {
  return seasonOfDay(fromDay) !== seasonOfDay(toDay);
}

// The four season chips the calendar draws: name, day range, whether it is
// the current one, and whether it is already past.
export function calendarModel(day) {
  const current = seasonOfDay(day);
  return SEASON_ORDER.map((key) => {
    const def = SEASONS[key];
    return {
      key,
      name: def.name,
      icon: def.icon,
      accent: def.accent,
      days: `${def.day0}–${def.day0 + DAYS_PER_SEASON - 1}`,
      current: key === current,
      past: def.day0 + DAYS_PER_SEASON - 1 < day,
    };
  });
}
