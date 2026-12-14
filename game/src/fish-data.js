// The lake's twelve species: where they feed, when, on what bait, how hard
// they fight, and what the shop pays per kilo. Rarity 1 is common, 5 is legend.
export const SPECIES = [
  { id: 'minnow',   name: 'Glass Minnow',    rarity: 1, kg: [0.05, 0.3],  price: 6,   fight: 0.15, spots: [0, 1],    hours: [6, 19],  bait: ['worm'],            body: '#b8d8e8', fin: '#7fb2cc', stripe: '#e8f4fa' },
  { id: 'perch',    name: 'Ember Perch',     rarity: 1, kg: [0.2, 0.9],   price: 14,  fight: 0.3,  spots: [0, 1],    hours: [6, 12],  bait: ['worm', 'shrimp'],  body: '#e8843c', fin: '#b85a24', stripe: '#f7c873' },
  { id: 'bream',    name: 'Dusk Bream',      rarity: 2, kg: [0.4, 1.6],   price: 18,  fight: 0.35, spots: [0, 2],    hours: [15, 19], bait: ['worm'],            body: '#c9a86a', fin: '#9a7c46', stripe: '#e8d5a8' },
  { id: 'trout',    name: 'Reed Trout',      rarity: 2, kg: [0.5, 2.2],   price: 26,  fight: 0.55, spots: [1],       hours: [6, 10],  bait: ['lure', 'shrimp'],  body: '#7fae8e', fin: '#527a60', stripe: '#e8b4b8' },
  { id: 'catfish',  name: 'Mud Catfish',     rarity: 2, kg: [0.8, 3.5],   price: 16,  fight: 0.5,  spots: [2],       hours: [16, 19], bait: ['worm', 'shrimp'],  body: '#6b6f7e', fin: '#474b58', stripe: '#9aa0b4' },
  { id: 'pike',     name: 'Spear Pike',      rarity: 3, kg: [1.0, 4.5],   price: 34,  fight: 0.75, spots: [1, 2],    hours: [7, 17],  bait: ['lure'],            body: '#5e7d4f', fin: '#3d5734', stripe: '#cfe0b0' },
  { id: 'koi',      name: 'Lantern Koi',     rarity: 3, kg: [0.6, 2.8],   price: 60,  fight: 0.45, spots: [0, 1],    hours: [17, 19], bait: ['shrimp'],          body: '#f2ede2', fin: '#e07840', stripe: '#d84f35' },
  { id: 'sturgeon', name: 'Stone Sturgeon',  rarity: 4, kg: [3.0, 12.0],  price: 48,  fight: 0.9,  spots: [2],       hours: [6, 19],  bait: ['shrimp', 'worm'],  body: '#8a8f96', fin: '#5c6066', stripe: '#c8ccd2' },
  { id: 'eel',      name: 'Velvet Eel',      rarity: 3, kg: [0.4, 1.8],   price: 42,  fight: 0.65, spots: [1, 2],    hours: [18, 19], bait: ['worm'],            body: '#4a4e69', fin: '#2e3049', stripe: '#8e94b8' },
  { id: 'salmon',   name: 'Copper Salmon',   rarity: 4, kg: [1.5, 6.0],   price: 55,  fight: 0.85, spots: [2],       hours: [6, 9],   bait: ['lure', 'shrimp'],  body: '#c96f4a', fin: '#96502f', stripe: '#e8c8a8' },
  { id: 'moonfish', name: 'Moonfish',        rarity: 5, kg: [0.8, 3.0],   price: 140, fight: 0.6,  spots: [0, 2],    hours: [18, 19], bait: ['lure'],            body: '#dfe6f2', fin: '#a8b8d8', stripe: '#f7e8b0' },
  { id: 'oldking',  name: 'The Old King',    rarity: 5, kg: [6.0, 18.0],  price: 110, fight: 1.0,  spots: [2],       hours: [17, 19], bait: ['shrimp', 'lure'],  body: '#b8862e', fin: '#7d5a1a', stripe: '#f2d488' },
];

export const SPOTS = [
  { name: 'Lantern Pier',   hint: 'calm water, perch at dawn, koi at dusk' },
  { name: 'Reed Shallows',  hint: 'trout early, pike all day, eels at last light' },
  { name: 'The Deep Channel', hint: 'big fish, hard fights, salmon at first light' },
];

export const RODS = [
  { name: 'Bamboo Rod',    cost: 0,   range: 1.0,  grip: 1.0,  blurb: 'the family rod' },
  { name: 'Cedar Rod',     cost: 450, range: 1.18, grip: 1.25, blurb: 'casts farther, forgives tension' },
  { name: 'Emberglass Rod', cost: 1400, range: 1.38, grip: 1.55, blurb: 'reaches the deep, holds a king' },
];

export const BAITS = [
  { id: 'worm',   name: 'Garden Worm', cost: 0,   blurb: 'everything nibbles' },
  { id: 'shrimp', name: 'River Shrimp', cost: 220, blurb: 'koi, sturgeon, kings' },
  { id: 'lure',   name: 'Copper Lure', cost: 550, blurb: 'pike, salmon, moonfish' },
];
