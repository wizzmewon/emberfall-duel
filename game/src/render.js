// Emberfall Duel — rendering. Cards are DOM (crisp text at any size, readable in a
// thumbnail), the table is layered CSS gradients, and every state change re-renders
// from the pure game state in state.js.

import { SUITS } from './cards.js';
import { artFor } from './art.js';

const $ = (id) => document.getElementById(id);

export function keywordBadges(c) {
  const names = { guard: '🛡 Guard', rush: '⚡ Rush', venom: '☠ Venom', ward: '◈ Ward' };
  return (c.keywords || []).map((k) => `<span class="kw kw-${k}">${names[k]}</span>`).join('');
}

// A hand card (full rules text) — also used for the title-screen fan.
export function handCardEl(card, opts = {}) {
  const suit = SUITS[card.suit];
  const el = document.createElement('div');
  el.className = `card suit-${card.suit} ${opts.cls || ''}`;
  el.style.setProperty('--suit', suit.color);
  el.style.setProperty('--suit-deep', suit.deep);
  const stats = card.kind === 'creature'
    ? `<div class="stat atk" title="Attack">${card.atk}</div><div class="stat hp" title="Health">${card.hp}</div>` : '';
  el.innerHTML = `
    <div class="card-head"><span class="card-name">${card.name}</span><span class="cost" title="Mana cost">${card.cost}</span></div>
    <div class="card-art">${artFor(card)}<span class="suit-glyph">${suit.glyph}</span></div>
    <div class="card-type">${suit.label} ${card.kind === 'creature' ? 'Creature' : 'Spell'}</div>
    <div class="card-text">${card.text}</div>
    ${stats}`;
  return el;
}

// A creature on the battlefield (big numbers first, name and keywords under).
export function boardCardEl(c, opts = {}) {
  const suit = SUITS[c.suit];
  const el = document.createElement('div');
  el.className = `unit suit-${c.suit} ${opts.cls || ''}`;
  el.dataset.uid = c.uid;
  el.style.setProperty('--suit', suit.color);
  el.style.setProperty('--suit-deep', suit.deep);
  const hurt = c.hp < c.maxHp ? ' hurt' : '';
  el.innerHTML = `
    <div class="unit-art">${artFor(c)}${c.wardUp ? '<span class="ward-ring" title="Ward: ignores the first damage"></span>' : ''}</div>
    <div class="unit-name">${c.name}</div>
    <div class="unit-kw">${keywordBadges(c)}</div>
    <div class="stat atk" title="Attack">${c.atk}</div>
    <div class="stat hp${hurt}" title="Health">${c.hp}</div>
    ${opts.ready ? '<div class="ready-glow"></div>' : ''}`;
  return el;
}

function manaEl(hero) {
  let html = '';
  for (let i = 0; i < hero.maxMana; i++) {
    html += `<span class="gem ${i < hero.mana ? 'full' : 'spent'}"></span>`;
  }
  return html + `<span class="mana-num">${hero.mana}/${hero.maxMana}</span>`;
}

function cardBackEl() {
  const el = document.createElement('div');
  el.className = 'card-back';
  el.innerHTML = '<span>▲</span>';
  return el;
}

// selection: {type:'hand'|'unit'|'targeting', index?, uid?, targets?:Set<string>}
export function render(game, selection = {}, handlers = {}) {
  const { me, foe } = game;
  $('foe-life').querySelector('span').textContent = Math.max(0, foe.life);
  $('my-life').querySelector('span').textContent = Math.max(0, me.life);
  $('foe-life').classList.toggle('low', foe.life <= 8);
  $('my-life').classList.toggle('low', me.life <= 8);
  $('foe-mana').innerHTML = manaEl(foe);
  $('my-mana').innerHTML = manaEl(me);
  $('score').textContent = me.score;
  $('round').textContent = game.round;
  $('foe-deck').querySelector('span').textContent = foe.deck.length;
  $('my-deck').querySelector('span').textContent = me.deck.length;
  $('log-line').textContent = game.log[game.log.length - 1] || '';
  $('turn-banner').textContent = game.over
    ? (game.over === 'win' ? 'Victory!' : 'Defeat')
    : game.turn === 'me' ? 'Your turn' : 'Warden\u2019s turn';
  $('turn-banner').className = game.turn === 'me' && !game.over ? 'mine' : 'theirs';
  $('end-turn').disabled = game.turn !== 'me' || !!game.over;

  const foeHand = $('foe-hand');
  foeHand.innerHTML = '';
  foe.hand.forEach(() => foeHand.appendChild(cardBackEl()));

  const foeBoard = $('foe-board');
  foeBoard.innerHTML = '';
  if (!foe.board.length) foeBoard.innerHTML = '<div class="empty-row">The Warden\u2019s side is empty — strike!</div>';
  for (const c of foe.board) {
    const targetable = selection.targets && selection.targets.has('u' + c.uid);
    const el = boardCardEl(c, { cls: targetable ? 'targetable' : '' });
    el.addEventListener('click', () => handlers.onUnit && handlers.onUnit(c, foe));
    foeBoard.appendChild(el);
  }
  $('foe-portrait').classList.toggle('targetable', !!(selection.targets && selection.targets.has('foe-hero')));
  $('my-portrait').classList.toggle('targetable', !!(selection.targets && selection.targets.has('me-hero')));

  const myBoard = $('my-board');
  myBoard.innerHTML = '';
  if (!me.board.length) myBoard.innerHTML = '<div class="empty-row">Play a creature from your hand to hold the line.</div>';
  for (const c of me.board) {
    const ready = game.turn === 'me' && c.ready && c.atk > 0 && !game.over;
    const targetable = selection.targets && selection.targets.has('u' + c.uid);
    const el = boardCardEl(c, {
      ready,
      cls: [ready ? 'ready' : 'spent-unit', selection.uid === c.uid ? 'selected' : '', targetable ? 'targetable' : ''].join(' '),
    });
    el.addEventListener('click', () => handlers.onUnit && handlers.onUnit(c, me));
    myBoard.appendChild(el);
  }

  const hand = $('hand');
  hand.innerHTML = '';
  me.hand.forEach((card, i) => {
    const afford = game.turn === 'me' && !game.over && me.mana >= card.cost &&
      (card.kind !== 'creature' || me.board.length < 5);
    const el = handCardEl(card, {
      cls: [afford ? 'playable' : 'unplayable', selection.index === i ? 'selected' : ''].join(' '),
    });
    el.style.setProperty('--tilt', `${(i - (me.hand.length - 1) / 2) * 2.2}deg`);
    el.style.setProperty('--lift', `${Math.abs(i - (me.hand.length - 1) / 2) * 4}px`);
    el.innerHTML += `<span class="hotkey">${i + 1}</span>`;
    el.addEventListener('click', () => handlers.onHand && handlers.onHand(i));
    hand.appendChild(el);
  });
}

export function showEnd(game) {
  const win = game.over === 'win';
  $('end-emblem').textContent = win ? '★' : '☾';
  $('end-title').textContent = win ? 'VICTORY' : 'THE EMBER FADES';
  $('end-text').textContent = win
    ? 'The Ashen Warden kneels. The last ember burns on — because of you.'
    : 'The Warden takes the last ember into the dark. Shuffle up and try again.';
  $('end-stats').innerHTML = `
    <div><b>${game.me.score}</b><span>score</span></div>
    <div><b>${game.round}</b><span>rounds</span></div>
    <div><b>${game.kills}</b><span>creatures felled</span></div>
    <div><b>${Math.max(0, game.me.life)}</b><span>life left</span></div>`;
  $('end-screen').classList.remove('hidden');
}

// Floating combat numbers and a burst of embers, purely cosmetic.
export function floatText(anchorEl, text, cls = 'dmg') {
  if (!anchorEl) return;
  const layer = $('fx-layer');
  const r = anchorEl.getBoundingClientRect();
  const s = $('stage').getBoundingClientRect();
  const el = document.createElement('div');
  el.className = `float-num ${cls}`;
  el.textContent = text;
  el.style.left = `${r.left - s.left + r.width / 2}px`;
  el.style.top = `${r.top - s.top + r.height / 3}px`;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1150);
}

export function emberBurst(n = 42) {
  const layer = $('fx-layer');
  for (let i = 0; i < n; i++) {
    const el = document.createElement('div');
    el.className = 'ember';
    el.style.left = `${8 + Math.random() * 84}%`;
    el.style.animationDelay = `${Math.random() * 0.7}s`;
    el.style.setProperty('--drift', `${(Math.random() - 0.5) * 160}px`);
    el.style.background = ['#ffb347', '#ff7a45', '#ffd166', '#5fce7a'][i % 4];
    layer.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }
}
