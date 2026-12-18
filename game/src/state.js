// Emberfall Duel — game state and rules. Pure logic, no DOM: main.js renders what this returns.
// A duel: two heroes at 30 life, mana that grows by one each round, 24-card decks, a board of
// at most five creatures a side. Guard must be attacked first; Rush attacks at once; Venom
// destroys any creature it damages; Ward ignores the first damage it would take.

import { buildDeck, cardById, mulberry32 } from './cards.js';

let uid = 1;

export function newHero(name, deck) {
  return {
    name, life: 30, maxLife: 30, mana: 0, maxMana: 0,
    deck, hand: [], board: [], fatigue: 0, score: 0,
  };
}

export function newGame(seed = Date.now() % 2147483647) {
  const rng = mulberry32(seed);
  const me = newHero('You', buildDeck(rng));
  const foe = newHero('The Ashen Warden', buildDeck(rng));
  const game = { me, foe, round: 1, turn: 'me', over: null, log: [], rng, seed, played: 0, kills: 0 };
  draw(game, me, 4);
  draw(game, foe, 4);
  startTurn(game, me, true);
  say(game, 'The duel begins. Your move, Emberkeeper.');
  return game;
}

export function say(game, text) {
  game.log.push(text);
  if (game.log.length > 40) game.log.shift();
}

export function draw(game, hero, n = 1) {
  for (let i = 0; i < n; i++) {
    if (hero.deck.length === 0) {
      hero.fatigue += 1;
      hero.life -= hero.fatigue;
      say(game, `${hero.name} has no cards left — fatigue bites for ${hero.fatigue}.`);
      checkOver(game);
      continue;
    }
    if (hero.hand.length < 8) hero.hand.push(hero.deck.pop());
  }
}

export function startTurn(game, hero, first = false) {
  hero.maxMana = Math.min(10, hero.maxMana + 1);
  hero.mana = hero.maxMana;
  for (const c of hero.board) c.ready = true;
  if (!first) draw(game, hero, 1);
}

export function endTurn(game) {
  if (game.over) return;
  if (game.turn === 'me') {
    game.turn = 'foe';
    startTurn(game, game.foe);
  } else {
    game.turn = 'me';
    game.round += 1;
    startTurn(game, game.me);
    say(game, `Round ${game.round}. Your turn.`);
  }
}

const other = (game, hero) => (hero === game.me ? game.foe : game.me);

function summon(card) {
  return {
    uid: uid++, id: card.id, name: card.name, suit: card.suit, art: card.art,
    atk: card.atk, hp: card.hp, maxHp: card.hp, cost: card.cost,
    keywords: [...(card.keywords || [])], death: card.death || null,
    ready: (card.keywords || []).includes('rush'), wardUp: (card.keywords || []).includes('ward'),
    justPlayed: true,
  };
}

// Can this hand card be played right now (ignoring target choice)?
export function playable(game, hero, card) {
  if (game.over || hero.mana < card.cost) return false;
  if (card.kind === 'creature' && hero.board.length >= 5) return false;
  return true;
}

// Does this card need a chosen target, and of what kind?
export function targetKind(card) {
  if (card.kind !== 'spell') return null;
  if (card.fx === 'damage3') return 'any';
  if (card.fx === 'frost' || card.fx === 'bounce') return 'foe-creature';
  if (card.fx === 'buff3') return 'my-creature';
  return null; // aoe2, heal6, starfall resolve immediately
}

export function legalTargets(game, hero, card) {
  const foe = other(game, hero);
  const kind = targetKind(card);
  if (kind === 'any') return [{ hero: foe }, { hero }, ...foe.board.map((c) => ({ creature: c, owner: foe })), ...hero.board.map((c) => ({ creature: c, owner: hero }))];
  if (kind === 'foe-creature') return foe.board.map((c) => ({ creature: c, owner: foe }));
  if (kind === 'my-creature') return hero.board.map((c) => ({ creature: c, owner: hero }));
  return [];
}

// Play hand[index]; target is {hero} or {creature, owner} when the card needs one.
export function playCard(game, hero, index, target = null) {
  const card = hero.hand[index];
  if (!card || !playable(game, hero, card)) return false;
  const foe = other(game, hero);
  hero.hand.splice(index, 1);
  hero.mana -= card.cost;
  if (hero === game.me) game.played += 1;

  if (card.kind === 'creature') {
    const c = summon(card);
    hero.board.push(c);
    say(game, `${hero.name} plays ${card.name} (${card.atk}/${card.hp}).`);
    if (card.battlecry === 'draw1') draw(game, hero, 1);
    if (card.battlecry === 'draw2') draw(game, hero, 2);
    return true;
  }

  say(game, `${hero.name} casts ${card.name}.`);
  switch (card.fx) {
    case 'damage3': damageTarget(game, hero, target, 3); break;
    case 'frost': if (target) damageCreature(game, hero, target.owner, target.creature, 4); draw(game, hero, 1); break;
    case 'bounce': if (target) bounce(game, target.owner, target.creature); break;
    case 'buff3': if (target) { target.creature.atk += 3; target.creature.hp += 3; target.creature.maxHp += 3; } break;
    case 'aoe2': for (const c of [...foe.board]) damageCreature(game, hero, foe, c, 2); break;
    case 'heal6': hero.life = Math.min(hero.maxLife, hero.life + 6); draw(game, hero, 1); break;
    case 'starfall':
      foe.life -= 5;
      for (const c of [...foe.board]) damageCreature(game, hero, foe, c, 2);
      break;
  }
  sweep(game);
  checkOver(game);
  return true;
}

function bounce(game, owner, creature) {
  owner.board = owner.board.filter((c) => c !== creature);
  if (owner.hand.length < 8) owner.hand.push({ ...cardById(creature.id) });
  say(game, `${creature.name} is swept back to ${owner.name}\u2019s hand.`);
}

export function damageTarget(game, source, target, amount) {
  if (!target) return;
  if (target.hero) { target.hero.life -= amount; say(game, `${target.hero.name} takes ${amount}.`); }
  else damageCreature(game, source, target.owner, target.creature, amount);
}

export function damageCreature(game, source, owner, creature, amount) {
  if (creature.wardUp && amount > 0) {
    creature.wardUp = false;
    say(game, `${creature.name}\u2019s ward shrugs off the blow.`);
    return 0;
  }
  creature.hp -= amount;
  creature.lastHit = amount;
  return amount;
}

// Attack targets for a ready creature: Guard creatures first, else anything.
export function attackTargets(game, hero) {
  const foe = other(game, hero);
  const guards = foe.board.filter((c) => c.keywords.includes('guard'));
  if (guards.length) return guards.map((c) => ({ creature: c, owner: foe }));
  return [{ hero: foe }, ...foe.board.map((c) => ({ creature: c, owner: foe }))];
}

export function attack(game, hero, creature, target) {
  if (game.over || !creature.ready || creature.atk <= 0) return false;
  const foe = other(game, hero);
  creature.ready = false;
  if (target.hero) {
    target.hero.life -= creature.atk;
    say(game, `${creature.name} strikes ${target.hero.name} for ${creature.atk}.`);
    if (hero === game.me) hero.score += creature.atk * 10;
  } else {
    const defender = target.creature;
    say(game, `${creature.name} (${creature.atk}/${creature.hp}) attacks ${defender.name} (${defender.atk}/${defender.hp}).`);
    const dealt = damageCreature(game, hero, foe, defender, creature.atk);
    if (dealt > 0 && creature.keywords.includes('venom')) defender.hp = Math.min(defender.hp, 0);
    const back = damageCreature(game, foe, hero, creature, defender.atk);
    if (back > 0 && defender.keywords.includes('venom')) creature.hp = Math.min(creature.hp, 0);
  }
  sweep(game);
  checkOver(game);
  return true;
}

// Remove dead creatures, resolve death effects, keep score.
export function sweep(game) {
  for (const hero of [game.me, game.foe]) {
    const dead = hero.board.filter((c) => c.hp <= 0);
    if (!dead.length) continue;
    hero.board = hero.board.filter((c) => c.hp > 0);
    for (const c of dead) {
      say(game, `${c.name} falls.`);
      if (hero === game.foe) { game.kills += 1; game.me.score += 25 + c.cost * 5; }
      if (c.death === 'burn2') other(game, hero).life -= 2;
    }
  }
}

export function checkOver(game) {
  if (game.over) return game.over;
  if (game.foe.life <= 0 && game.me.life > 0) game.over = 'win';
  else if (game.me.life <= 0) game.over = 'loss';
  if (game.over === 'win') game.me.score += 100 + game.me.life * 5;
  return game.over;
}

// A staged mid-duel position for screenshots: real cards through the real rules objects.
export function stagedGame(kind) {
  const game = newGame(20261218);
  const { me, foe } = game;
  me.life = 24; foe.life = 19; me.maxMana = 6; me.mana = 4; foe.maxMana = 6; foe.mana = 1;
  me.score = 145; game.round = 6; game.played = 9; game.kills = 3;
  const put = (hero, id, ready = true) => {
    const c = summon(cardById(id));
    c.ready = ready; c.justPlayed = false;
    hero.board.push(c);
    return c;
  };
  put(foe, 'reef-warden'); put(foe, 'abyss-serpent'); put(foe, 'star-moth');
  put(me, 'comet-knight'); put(me, 'thorn-dryad'); put(me, 'ash-hound');
  me.hand = ['phoenix', 'flare', 'elder-oak', 'bloom'].map((id) => ({ ...cardById(id) }));
  foe.hand = foe.hand.slice(0, 3);
  me.deck = me.deck.slice(0, 13); foe.deck = foe.deck.slice(0, 14);
  say(game, 'Round 6. The Warden\u2019s Reef Warden holds the line — your move.');
  if (kind === 'win') { foe.life = 0; game.over = 'win'; me.score = 320; }
  if (kind === 'loss') { me.life = 0; game.over = 'loss'; }
  return game;
}
