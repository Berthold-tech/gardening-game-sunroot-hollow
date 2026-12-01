// Sunroot Hollow — shared tuning: view size, garden grid, crops, seasons.
// One file, one job: every number the rest of the game agrees on lives here.
export const VIEW = { width: 1280, height: 720 };

// Garden beds: 5 columns x 4 rows, the hero of the screen.
export const GRID = {
  cols: 5,
  rows: 4,
  x: 166,
  y: 96,
  bedW: 180,
  bedH: 96,
  gapX: 12,
  gapY: 12,
};

export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28; // four seasons, then the game ends
export const START_COINS = 30;
export const RAIN_CHANCE = 0.25;

// A crop: how many watered days to ripen, what a seed costs, what the
// harvest sells for, which seasons double its growth, and whether it
// survives the cold of winter at all.
export const CROPS = {
  radish: {
    key: 'radish', name: 'Radish', plural: 'Radishes',
    days: 1, price: 2, sell: 6,
    seasons: ['spring', 'winter'], cold: true,
    fruit: '#e24545', leaf: '#3f9e4d', flower: '#ff8fb0',
    blurb: 'Fastest crop. Ready tomorrow.',
  },
  carrot: {
    key: 'carrot', name: 'Carrot', plural: 'Carrots',
    days: 2, price: 3, sell: 10,
    seasons: ['spring', 'autumn', 'winter'], cold: true,
    fruit: '#f5821f', leaf: '#4caf50', flower: '#ffffff',
    blurb: 'Sweet roots, loves cool soil.',
  },
  sunflower: {
    key: 'sunflower', name: 'Sunflower', plural: 'Sunflowers',
    days: 2, price: 4, sell: 12,
    seasons: ['summer'], cold: false,
    fruit: '#ffc93c', leaf: '#57a83c', flower: '#ffcf3d',
    blurb: 'Turns its face to the sun.',
  },
  tomato: {
    key: 'tomato', name: 'Tomato', plural: 'Tomatoes',
    days: 3, price: 5, sell: 18,
    seasons: ['summer'], cold: false,
    fruit: '#e5382e', leaf: '#2f8f3a', flower: '#ffe066',
    blurb: 'Summer fruit, worth the wait.',
  },
  pumpkin: {
    key: 'pumpkin', name: 'Pumpkin', plural: 'Pumpkins',
    days: 4, price: 6, sell: 30,
    seasons: ['autumn'], cold: false,
    fruit: '#f07b1d', leaf: '#3d8b40', flower: '#ffb347',
    blurb: 'Biggest payout of the valley.',
  },
};
export const CROP_ORDER = ['radish', 'carrot', 'sunflower', 'tomato', 'pumpkin'];

// Growth stages, as fractions of a crop's ripening progress.
export const STAGES = [
  { at: 0, name: 'sprout' },
  { at: 0.25, name: 'young' },
  { at: 0.55, name: 'flowering' },
  { at: 1, name: 'ready' },
];

export const SEASONS = {
  spring: {
    key: 'spring', name: 'Spring', day0: 1,
    skyTop: '#7ec8f7', skyBottom: '#dff3c9', hill: '#7cc46a',
    accent: '#ff8fb0', icon: '🌸',
    tip: 'Radish & Carrot grow 2x faster!',
  },
  summer: {
    key: 'summer', name: 'Summer', day0: 8,
    skyTop: '#4fb3f6', skyBottom: '#fff3b0', hill: '#5fb84e',
    accent: '#ffc93c', icon: '☀️',
    tip: 'Tomato & Sunflower grow 2x faster!',
  },
  autumn: {
    key: 'autumn', name: 'Autumn', day0: 15,
    skyTop: '#f2a65e', skyBottom: '#ffe9c2', hill: '#c98a3d',
    accent: '#f07b1d', icon: '🍂',
    tip: 'Pumpkin & Carrot grow 2x faster!',
  },
  winter: {
    key: 'winter', name: 'Winter', day0: 22,
    skyTop: '#a8c6e8', skyBottom: '#eef4fb', hill: '#8fa8c8',
    accent: '#9fc3e8', icon: '❄️',
    tip: 'Only Radish & Carrot grow — slowly.',
  },
};
export const SEASON_ORDER = ['spring', 'summer', 'autumn', 'winter'];

export const PALETTE = {
  soilDry: '#8a5a33',
  soilWet: '#5d3a1e',
  soilEdge: '#6b4423',
  bedGrass: '#69b455',
  panel: 'rgba(255, 253, 240, 0.94)',
  panelEdge: '#7a5a34',
  ink: '#3a2a18',
  softInk: '#6b563e',
  gold: '#e8a90c',
  toolbar: 'rgba(58, 42, 24, 0.92)',
};
