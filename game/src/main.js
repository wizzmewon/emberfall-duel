// Emberfall Duel — wiring: input (mouse + keyboard), the Warden's animated turn,
// screen flow (title -> duel -> win/loss), and ?shot= staged scenes for screenshots.
// The rules live in state.js, the Warden in ai.js, the pixels in render.js/style.css.

import { cardById } from './cards.js';
import {
  attack, attackTargets, endTurn, legalTargets, newGame, playCard,
  playable, stagedGame, targetKind,
} from './state.js';
import { wardenStep } from './ai.js';
import { emberBurst, floatText, handCardEl, render, showEnd } from './render.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed')) || undefined;

let game = null;
let selection = {}; // {index} hand card awaiting target | {uid} creature awaiting target
let busy = false;   // the Warden is acting; input is locked

function targetKeys(targets) {
  return new Set(targets.map((t) => (t.hero ? (t.hero === game.foe ? 'foe-hero' : 'me-hero') : 'u' + t.creature.uid)));
}

function draw() {
  const sel = { ...selection };
  if (selection.index !== undefined) {
    sel.targets = targetKeys(legalTargets(game, game.me, game.me.hand[selection.index]));
  } else if (selection.uid !== undefined) {
    sel.targets = targetKeys(attackTargets(game, game.me));
  }
  render(game, sel, { onHand, onUnit });
}

function afterAction(before) {
  const foeLost = before.foeLife - game.foe.life;
  const meLost = before.meLife - game.me.life;
  if (foeLost > 0) { floatText($('foe-portrait'), `-${foeLost}`); sfx.hurt(); }
  if (meLost > 0) {
    floatText($('my-portrait'), `-${meLost}`);
    $('stage').classList.remove('shake'); void $('stage').offsetWidth; $('stage').classList.add('shake');
  }
  if (game.me.life > before.meLife) floatText($('my-portrait'), `+${game.me.life - before.meLife}`, 'heal');
  if (before.kills < game.kills) sfx.death();
  draw();
  if (game.over) finish();
}

const snapshot = () => ({ foeLife: game.foe.life, meLife: game.me.life, kills: game.kills });

function finish() {
  busy = false;
  selection = {};
  draw();
  setTimeout(() => {
    showEnd(game);
    if (game.over === 'win') { sfx.win(); emberBurst(60); } else sfx.loss();
  }, shot ? 0 : 650);
}

function onHand(index) {
  if (busy || game.over || game.turn !== 'me') return;
  const card = game.me.hand[index];
  if (!card || !playable(game, game.me, card)) return;
  if (targetKind(card)) {
    if (!legalTargets(game, game.me, card).length) {
      floatText($('hand'), 'No target', 'info');
      return;
    }
    selection = selection.index === index ? {} : { index };
    draw();
    return;
  }
  const before = snapshot();
  selection = {};
  if (playCard(game, game.me, index)) {
    if (card.kind === 'spell') sfx.spell(); else sfx.play();
    afterAction(before);
  }
}

function onUnit(creature, owner) {
  if (busy || game.over || game.turn !== 'me') return;
  // Resolving a chosen target?
  if (selection.index !== undefined) {
    const card = game.me.hand[selection.index];
    const target = legalTargets(game, game.me, card)
      .find((t) => t.creature && t.creature.uid === creature.uid);
    if (target) {
      const before = snapshot();
      const index = selection.index;
      selection = {};
      if (playCard(game, game.me, index, target)) { sfx.spell(); afterAction(before); }
    }
    return;
  }
  if (selection.uid !== undefined) {
    const attacker = game.me.board.find((c) => c.uid === selection.uid);
    const target = attackTargets(game, game.me)
      .find((t) => t.creature && t.creature.uid === creature.uid);
    if (attacker && target) {
      const before = snapshot();
      selection = {};
      if (attack(game, game.me, attacker, target)) { sfx.attack(); afterAction(before); }
      return;
    }
  }
  if (owner === game.me && creature.ready && creature.atk > 0) {
    selection = selection.uid === creature.uid ? {} : { uid: creature.uid };
    draw();
  }
}

function onHero(hero) {
  if (busy || game.over || game.turn !== 'me') return;
  if (selection.index !== undefined) {
    const card = game.me.hand[selection.index];
    const target = legalTargets(game, game.me, card).find((t) => t.hero === hero);
    if (target) {
      const before = snapshot();
      const index = selection.index;
      selection = {};
      if (playCard(game, game.me, index, target)) { sfx.spell(); afterAction(before); }
    }
    return;
  }
  if (selection.uid !== undefined) {
    const attacker = game.me.board.find((c) => c.uid === selection.uid);
    const target = attackTargets(game, game.me).find((t) => t.hero === hero);
    if (attacker && target) {
      const before = snapshot();
      selection = {};
      if (attack(game, game.me, attacker, target)) { sfx.attack(); afterAction(before); }
    } else if (attacker) {
      floatText($('foe-portrait'), 'Guard first!', 'info');
    }
  }
}

function wardenTurn() {
  busy = true;
  draw();
  const step = () => {
    if (game.over) { finish(); return; }
    const before = snapshot();
    const acted = wardenStep(game);
    if (acted) {
      sfx.play();
      afterAction(before);
      if (!game.over) setTimeout(step, 780);
      return;
    }
    endTurn(game); // back to the player: new round, draw, mana grows
    busy = false;
    sfx.turn();
    floatText($('my-portrait'), 'Your turn', 'info');
    draw();
  };
  setTimeout(step, 620);
}

function playerEndTurn() {
  if (busy || game.over || game.turn !== 'me') return;
  selection = {};
  endTurn(game); // to the Warden
  sfx.turn();
  wardenTurn();
}

function startDuel() {
  game = newGame(seed);
  selection = {};
  busy = false;
  $('title-screen').style.display = 'none';
  $('end-screen').classList.add('hidden');
  sfx.draw();
  draw();
}

// Title-screen fan of real cards.
function titleFan() {
  const fan = $('title-fan');
  ['phoenix', 'abyss-serpent', 'elder-oak', 'comet-knight', 'thorn-dryad'].forEach((id, i, arr) => {
    const el = handCardEl(cardById(id));
    el.style.setProperty('--tilt', `${(i - (arr.length - 1) / 2) * 5}deg`);
    el.style.setProperty('--lift', `${Math.abs(i - (arr.length - 1) / 2) * 9}px`);
    fan.appendChild(el);
  });
}

// Scale the fixed stage to the window.
function fit() {
  const s = Math.min(innerWidth / 1280, innerHeight / 800);
  $('stage').style.transform = `scale(${s})`;
}
addEventListener('resize', fit);

$('start-btn').addEventListener('click', startDuel);
$('again-btn').addEventListener('click', startDuel);
$('end-turn').addEventListener('click', playerEndTurn);
$('foe-portrait').addEventListener('click', () => game && onHero(game.foe));
$('my-portrait').addEventListener('click', () => game && onHero(game.me));

addEventListener('keydown', (e) => {
  if (!$('title-screen').style.display || $('title-screen').style.display !== 'none') {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); startDuel(); }
    return;
  }
  if (!game || busy) return;
  if (e.key >= '1' && e.key <= '8') onHand(Number(e.key) - 1);
  else if (e.key === 'e' || e.key === 'E' || e.key === 'Enter') playerEndTurn();
  else if (e.key === 'Escape') { selection = {}; draw(); }
  else if (e.key === 'f' || e.key === 'F') onHero(game.foe); // attack/cast at the Warden's face
});

titleFan();
fit();

// Screenshot scenes (?shot=title|battle|win|loss): the game's own code rendering
// a staged position, so the entry screenshots are real renders of this build.
if (shot === 'battle' || shot === 'win' || shot === 'loss') {
  game = stagedGame(shot);
  $('title-screen').style.display = 'none';
  draw();
  if (game.over) showEnd(game);
} else {
  game = stagedGame('battle'); // a living table behind the title screen
  draw();
}
