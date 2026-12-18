// Emberfall Duel — the card pool. Four suits, each with a colour, a shape and a temperament:
// Ember ▲ aggression, Wave ● control, Grove ◆ endurance, Star ★ tricks.
// Every card is original to this game: names, art direction and rules text.

export const SUITS = {
  ember: { glyph: '▲', label: 'Ember', color: '#ff7a45', deep: '#7a2d12' },
  wave:  { glyph: '●', label: 'Wave',  color: '#38b6d3', deep: '#0d4a5e' },
  grove: { glyph: '◆', label: 'Grove', color: '#5fce7a', deep: '#14532d' },
  star:  { glyph: '★', label: 'Star',  color: '#e8b34b', deep: '#6b4a08' },
};

// kind: 'creature' | 'spell'. fx codes are resolved in state.js.
// keywords: guard (must be attacked first), rush (attacks the turn it lands),
// venom (destroys any creature it damages), ward (ignores the first damage).
export const CARDS = [
  // --- Ember: fast and hot ---
  { id: 'cinder-imp',   name: 'Cinder Imp',      suit: 'ember', cost: 1, atk: 2, hp: 1, kind: 'creature', art: 'imp',
    text: 'Rush. It arrives already swinging.', keywords: ['rush'] },
  { id: 'ash-hound',    name: 'Ash Hound',       suit: 'ember', cost: 2, atk: 3, hp: 2, kind: 'creature', art: 'hound',
    text: 'It fetches sparks. Mostly from enemies.', keywords: [] },
  { id: 'magma-brute',  name: 'Magma Brute',     suit: 'ember', cost: 4, atk: 5, hp: 4, kind: 'creature', art: 'brute',
    text: 'Slow to anger. Worse to stand near.', keywords: [] },
  { id: 'phoenix',      name: 'Ember Phoenix',   suit: 'ember', cost: 6, atk: 6, hp: 5, kind: 'creature', art: 'phoenix',
    text: 'Rush. When it falls, deal 2 to the enemy hero.', keywords: ['rush'], death: 'burn2' },
  { id: 'flare',        name: 'Solar Flare',     suit: 'ember', cost: 2, kind: 'spell', art: 'flare',
    text: 'Deal 3 damage to any target.', fx: 'damage3' },
  { id: 'firestorm',    name: 'Ember Storm',     suit: 'ember', cost: 5, kind: 'spell', art: 'storm',
    text: 'Deal 2 damage to ALL enemy creatures.', fx: 'aoe2' },

  // --- Wave: patient control ---
  { id: 'tide-sprite',  name: 'Tide Sprite',     suit: 'wave', cost: 1, atk: 1, hp: 2, kind: 'creature', art: 'sprite',
    text: 'When played, draw a card.', keywords: [], battlecry: 'draw1' },
  { id: 'reef-warden',  name: 'Reef Warden',     suit: 'wave', cost: 3, atk: 2, hp: 5, kind: 'creature', art: 'turtle',
    text: 'Guard. The reef does not move for anyone.', keywords: ['guard'] },
  { id: 'abyss-serpent',name: 'Abyss Serpent',   suit: 'wave', cost: 5, atk: 5, hp: 6, kind: 'creature', art: 'serpent',
    text: 'It has seen the bottom. It was not impressed.', keywords: [] },
  { id: 'frostbite',    name: 'Deep Frost',      suit: 'wave', cost: 3, kind: 'spell', art: 'frost',
    text: 'Deal 4 damage to a creature. Draw a card.', fx: 'frost' },
  { id: 'undertow',     name: 'Undertow',        suit: 'wave', cost: 4, kind: 'spell', art: 'wave',
    text: 'Return an enemy creature to its owner\u2019s hand.', fx: 'bounce' },

  // --- Grove: endurance and growth ---
  { id: 'moss-pup',     name: 'Moss Pup',        suit: 'grove', cost: 1, atk: 1, hp: 3, kind: 'creature', art: 'pup',
    text: 'Guard. Small. Brave. Slightly damp.', keywords: ['guard'] },
  { id: 'thorn-dryad',  name: 'Thorn Dryad',     suit: 'grove', cost: 3, atk: 3, hp: 3, kind: 'creature', art: 'dryad',
    text: 'Venom. One scratch is the whole argument.', keywords: ['venom'] },
  { id: 'elder-oak',    name: 'Elder Oakheart',  suit: 'grove', cost: 6, atk: 4, hp: 9, kind: 'creature', art: 'oak',
    text: 'Guard. It remembers when the stars were hung.', keywords: ['guard'] },
  { id: 'bloom',        name: 'Second Bloom',    suit: 'grove', cost: 2, kind: 'spell', art: 'bloom',
    text: 'Restore 6 life to your hero. Draw a card.', fx: 'heal6' },
  { id: 'wildgrowth',   name: 'Wildgrowth',      suit: 'grove', cost: 3, kind: 'spell', art: 'growth',
    text: 'Give a friendly creature +3/+3.', fx: 'buff3' },

  // --- Star: tricks and timing ---
  { id: 'star-moth',    name: 'Star Moth',       suit: 'star', cost: 2, atk: 2, hp: 2, kind: 'creature', art: 'moth',
    text: 'Ward. It dodges the first blow entirely.', keywords: ['ward'] },
  { id: 'comet-knight', name: 'Comet Knight',    suit: 'star', cost: 4, atk: 4, hp: 4, kind: 'creature', art: 'knight',
    text: 'Rush. It arrives with the light behind it.', keywords: ['rush'] },
  { id: 'void-oracle',  name: 'Void Oracle',     suit: 'star', cost: 5, atk: 4, hp: 5, kind: 'creature', art: 'oracle',
    text: 'When played, draw 2 cards.', keywords: [], battlecry: 'draw2' },
  { id: 'starfall',     name: 'Starfall',        suit: 'star', cost: 7, kind: 'spell', art: 'starfall',
    text: 'Deal 5 damage to the enemy hero and 2 to their creatures.', fx: 'starfall' },
];

export const cardById = (id) => CARDS.find((c) => c.id === id);

// A 24-card deck: a curve of cheap plays into finishers, doubled staples.
export function buildDeck(rng) {
  const recipe = [
    'cinder-imp', 'cinder-imp', 'tide-sprite', 'moss-pup', 'moss-pup',
    'ash-hound', 'ash-hound', 'star-moth', 'flare', 'flare',
    'reef-warden', 'thorn-dryad', 'thorn-dryad', 'bloom', 'wildgrowth',
    'magma-brute', 'comet-knight', 'frostbite', 'undertow',
    'abyss-serpent', 'void-oracle', 'phoenix', 'elder-oak', 'starfall',
  ];
  const deck = recipe.map((id) => ({ ...cardById(id) }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// Tiny deterministic RNG so ?seed= screenshots and tests are reproducible.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
