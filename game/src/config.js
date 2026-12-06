// Warung Senja — configuration: canvas size, palette, hotspot geometry.
// One job: every number the rest of the game agrees on lives here.
export const VIEW = { width: 1280, height: 720 };

export const STEP = 1 / 60;

/** Seconds a full walk across the counter takes at most; pacing never waits. */
export const WALK_SPEED = 620;

/** Seconds the cezve needs on the stove before a cup is ready. */
export const BREW_SECONDS = 1.4;

/** Palette: dusk outside, lamplight inside. */
export const PALETTE = {
  wall: '#3a2b3f',
  wallLow: '#2c2130',
  floor: '#241a20',
  counterTop: '#8a5a33',
  counterFront: '#5e3a22',
  counterEdge: '#c98d54',
  lampGlow: '#ffd9a0',
  neonPink: '#ff5e8a',
  neonGlow: 'rgba(255, 94, 138, 0.55)',
  windowSkyTop: '#2b2350',
  windowSkyLow: '#e8865a',
  rain: 'rgba(190, 210, 255, 0.55)',
  dialogueBg: 'rgba(20, 14, 22, 0.92)',
  dialogueBorder: '#c98d54',
  inventoryBg: '#241a20',
  slotBg: '#3a2b3f',
  slotSelected: '#ffd9a0',
  text: '#f7ead7',
  textDim: '#c9b18f',
  gold: '#ffc857',
};

/** Hotspots: id, label, rect (x, y, w, h) in view coordinates, and Moka's station x. */
export const HOTSPOTS = {
  machine: { id: 'machine', label: 'Mesin Kopi — klik untuk menyeduh', x: 130, y: 372, w: 170, h: 108, stationX: 370 },
  sugar: { id: 'sugar', label: 'Toples Gula — sudah habis', x: 1008, y: 128, w: 96, h: 118, stationX: 1056 },
  radio: { id: 'radio', label: 'Radio Tua — klik untuk menyalakan', x: 1062, y: 398, w: 138, h: 82, stationX: 1131 },
  window: { id: 'window', label: 'Jendela — hujan di luar', x: 64, y: 64, w: 356, h: 268, stationX: 242 },
  customer: { id: 'customer', label: 'Pelanggan — klik untuk menyapa', x: 620, y: 300, w: 360, h: 280, stationX: 800 },
};

/** The counter line Moka walks behind; customers stand in front of it. */
export const COUNTER = { x0: 80, x1: 1200, topY: 480, bottomY: 580 };
export const MOKA = { y: 428, minX: 180, maxX: 1080, startX: 640 };
export const CUSTOMER_SPOT = { x: 800, y: 580 };

/** Dialogue box and inventory strip geometry (bottom band). */
export const UI = {
  bandY: 588,
  dialogue: { x: 16, y: 596, w: 824, h: 108 },
  inventory: { x: 856, y: 596, w: 408, h: 108 },
  slotSize: 76,
  slotGap: 12,
};

export const BEST_KEY = 'warung-senja-best';
