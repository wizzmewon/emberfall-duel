// Emberfall Duel — the Ashen Warden's brain. Readable, counterable choices:
// he develops his board, removes your biggest threat, trades when the trade is free,
// and goes for your face when he can smell lethal. He returns a list of actions so
// main.js can animate them one by one instead of resolving the turn instantly.

import { attack, attackTargets, legalTargets, playCard, playable, targetKind } from './state.js';

const value = (c) => c.atk * 2 + c.hp + c.cost;

// Pick the spell target the Warden would pick.
function spellTarget(game, foe, card) {
  const targets = legalTargets(game, foe, card);
  if (!targets.length) return null;
  const creatures = targets.filter((t) => t.creature);
  if (card.fx === 'buff3') {
    return creatures.sort((a, b) => value(b.creature) - value(a.creature))[0] || null;
  }
  if (card.fx === 'frost') {
    // Remove the scariest thing it can kill, else the scariest thing.
    const killable = creatures.filter((t) => t.creature.hp <= 4 && !t.creature.wardUp);
    const pool = killable.length ? killable : creatures;
    return pool.sort((a, b) => value(b.creature) - value(a.creature))[0] || null;
  }
  if (card.fx === 'bounce') {
    return creatures.sort((a, b) => b.creature.cost - a.creature.cost)[0] || null;
  }
  if (card.fx === 'damage3') {
    if (game.me.life <= 3) return { hero: game.me };
    const killable = creatures.filter((t) => t.owner === game.me && t.creature.hp <= 3 && !t.creature.wardUp);
    if (killable.length) return killable.sort((a, b) => value(b.creature) - value(a.creature))[0];
    return { hero: game.me };
  }
  return targets[0];
}

// One Warden decision at a time; returns true while he still has a move.
export function wardenStep(game) {
  const foe = game.foe;
  if (game.over) return false;

  // 1) Play the most expensive card he can afford (spells need a sane target).
  const playableCards = foe.hand
    .map((card, index) => ({ card, index }))
    .filter(({ card }) => playable(game, foe, card))
    .sort((a, b) => b.card.cost - a.card.cost);
  for (const { card, index } of playableCards) {
    if (card.kind === 'spell' && targetKind(card)) {
      const target = spellTarget(game, foe, card);
      if (!target) continue;
      if (card.fx === 'buff3' && foe.board.length === 0) continue;
      return playCard(game, foe, index, target);
    }
    if (card.fx === 'aoe2' && game.me.board.length < 2) continue;
    if (card.fx === 'heal6' && foe.life > 22) continue;
    return playCard(game, foe, index);
  }

  // 2) Attack with each ready creature.
  const ready = foe.board.filter((c) => c.ready && c.atk > 0);
  if (!ready.length) return false;
  const attacker = ready[0];
  const targets = attackTargets(game, foe);
  const face = targets.find((t) => t.hero);
  const guards = targets.filter((t) => t.creature && t.creature.keywords.includes('guard'));

  if (guards.length) {
    // Smash the weakest guard he can kill, else soften the strongest.
    const killable = guards.filter((t) => t.creature.hp <= attacker.atk || attacker.keywords.includes('venom'));
    const pick = (killable.length ? killable : guards)
      .sort((a, b) => a.creature.hp - b.creature.hp)[0];
    return attack(game, foe, attacker, pick);
  }

  const readyDamage = ready.reduce((sum, c) => sum + c.atk, 0);
  if (face && readyDamage >= game.me.life) return attack(game, foe, attacker, face);

  // Free trade: kill something and live. Good trade: kill something bigger than him.
  const trades = targets.filter((t) => t.creature)
    .map((t) => ({
      t,
      kills: t.creature.hp <= attacker.atk || attacker.keywords.includes('venom'),
      lives: attacker.hp > t.creature.atk && !t.creature.keywords.includes('venom'),
      gain: value(t.creature) - value(attacker),
    }))
    .filter((x) => x.kills && (x.lives || x.gain > 4))
    .sort((a, b) => b.gain - a.gain);
  if (trades.length) return attack(game, foe, attacker, trades[0].t);
  if (face) return attack(game, foe, attacker, face);
  return attack(game, foe, attacker, targets[0]);
}
