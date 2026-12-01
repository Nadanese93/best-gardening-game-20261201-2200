// Oasis Bloom — input.
// One job: turn mouse and keyboard events into game actions.
// Hit-testing reuses the renderer's bed geometry so clicks land where
// the beds are drawn.

import { actOnBed, buySeed, endDay, createGame, fulfillOrder } from './state.js';
import { sfx, toggleMute, startMusic } from './audio.js';
import { bedRect, orderRect, shopRect } from './render.js';
import { SEED_ORDER } from './data.js';

/** Seed-packet hit boxes in the bottom bar (same geometry as render.js). */
function packetAt(x, y) {
  if (y < 604 || y > 682) return -1;
  for (let i = 0; i < 6; i++) {
    const px = 44 + i * 104;
    if (x >= px && x <= px + 100) return i;
  }
  return -1;
}

/** Market order row (0..2) or seed-shop chip (0..5) at a canvas point, or null. */
function marketAt(x, y) {
  for (let i = 0; i < 3; i++) {
    const r = orderRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return { type: 'order', index: i };
  }
  for (let i = 0; i < 6; i++) {
    const r = shopRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return { type: 'shop', index: i };
  }
  return null;
}

/** Which bed (0..11) a canvas point sits on, or -1. */
function bedAt(x, y) {
  for (let i = 0; i < 12; i++) {
    const r = bedRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

/** Canvas coordinates of a pointer event. */
function canvasPoint(canvas, e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * 1280,
    y: ((e.clientY - rect.top) / rect.height) * 720,
  };
}

/**
 * Wire mouse + keyboard to the game. `hooks` lets main.js react:
 * onStart (title -> play), onRestart (fresh run), onAction (a sound cue).
 */
export function attachInput(canvas, game, hooks) {
  const SEED_IDS = [...SEED_ORDER];

  function clickAt(x, y) {
    if (game.screen === 'title') {
      hooks.onStart();
      return;
    }
    if (game.screen === 'end') return;
    // END DAY button
    if (x >= 1040 && x <= 1200 && y >= 604 && y <= 644) {
      const before = game.hearts;
      endDay(game);
      if (game.screen === 'end') sfx.win();
      else if (game.hearts < before) sfx.wither();
      else sfx.day();
      hooks.onAction('day');
      return;
    }
    // RESTART button
    if (x >= 1040 && x <= 1200 && y >= 652 && y <= 682) {
      hooks.onRestart();
      return;
    }
    // Market: deliver an order or buy a seed.
    const m = marketAt(x, y);
    if (m) {
      if (m.type === 'order') {
        const result = fulfillOrder(game, game.orders[m.index].id);
        if (result === 'deliver') sfx.harvest();
        else if (result === 'short') sfx.dry();
      } else {
        const result = buySeed(game, SEED_IDS[m.index]);
        if (result === 'buy') sfx.click();
        else if (result === 'poor') sfx.dry();
      }
      hooks.onAction(m.type);
      return;
    }
    const p = packetAt(x, y);
    if (p >= 0) {
      game.selectedSeed = SEED_IDS[p];
      game.message = `Picked ${SEED_IDS[p]} seeds — click an empty bed to plant.`;
      sfx.click();
      return;
    }
    const b = bedAt(x, y);
    if (b >= 0) {
      const result = actOnBed(game, b);
      if (result === 'plant') sfx.plant();
      else if (result === 'water') sfx.water();
      else if (result === 'harvest') sfx.harvest();
      else if (result === 'dry' || result === 'empty') sfx.dry();
      hooks.onAction(result);
    }
  }

  canvas.addEventListener('click', (e) => {
    startMusic();
    const p = canvasPoint(canvas, e);
    clickAt(p.x, p.y);
  });

  canvas.addEventListener('mousemove', (e) => {
    const p = canvasPoint(canvas, e);
    game.hoverBed = game.screen === 'play' ? bedAt(p.x, p.y) : -1;
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && game.screen === 'title') {
      startMusic();
      hooks.onStart();
      return;
    }
    if (e.key === 'r' || e.key === 'R') {
      hooks.onRestart();
      return;
    }
    if (game.screen !== 'play') return;
    if (e.key >= '1' && e.key <= '6') {
      game.selectedSeed = SEED_IDS[Number(e.key) - 1];
      sfx.click();
      return;
    }
    if (e.key === ' ') {
      e.preventDefault();
      const before = game.hearts;
      endDay(game);
      if (game.screen === 'end') sfx.win();
      else if (game.hearts < before) sfx.wither();
      else sfx.day();
      hooks.onAction('day');
      return;
    }
    if (e.key === 'm' || e.key === 'M') toggleMute();
  });
}
