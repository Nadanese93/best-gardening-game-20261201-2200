// Oasis Bloom — boot and game loop.
// One job: start the game, wire input to state, and paint every frame.
// ?shot=start|play|action|end&seed=N renders one frozen, deterministic
// state for screenshots (fixed clock, fixed garden) — the live game never
// uses these paths.

import { createGame, endSeason } from './state.js';
import { render, W, H } from './render.js';
import { attachInput } from './input.js';
import { sfx } from './audio.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '1') || 1;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let game = createGame(seed);

/** The mid-game garden every screenshot shares: crops at several stages. */
function presetPlay(g) {
  g.screen = 'play';
  g.day = 5; // Bloom season — harvests pay +50%
  g.coins = 47;
  g.water = 6;
  g.seeds = { rose: 4, pear: 3, herb: 2, melon: 2, palm: 1, fig: 2 };
  g.harvest = { rose: 2, pear: 1, herb: 3, melon: 0, palm: 1, fig: 1 };
  g.selectedSeed = 'melon';
  const preset = [
    ['palm', 4, 0], // mature, ready
    ['melon', 2, 1], // growing, watered
    ['pear', 1, 1], // sprout
    ['rose', 0, 0], // just sown
    ['herb', 2, 0], // mature, ready
    ['melon', 1, 0], // sprout, thirsty
    ['palm', 3, 1], // growing tall
    ['rose', 1, 0], // mature, ready
    ['pear', 2, 1], // growing
    ['herb', 1, 1], // sprout, watered
    ['fig', 3, 1], // desert fig, growing tall
    ['fig', 1, 0], // desert fig, young sprout
  ];
  preset.forEach(([crop, growth, moisture], i) => {
    g.beds[i].crop = crop;
    g.beds[i].growth = growth;
    g.beds[i].moisture = moisture;
  });
  g.message = 'Bloom season! Harvests pay +50% — Amira will pay 30c for 3 herbs.';
  return g;
}

/** Apply a deterministic screenshot state, or null for live play. */
function applyShot(g) {
  if (shot === 'start') {
    g.screen = 'title';
  } else if (shot === 'play') {
    presetPlay(g);
    g.hoverBed = 1; // the watering can in hand, over the melons
  } else if (shot === 'action') {
    presetPlay(g);
    g.hoverBed = 1;
    g.actionBed = 1;
    g.actionKind = 'water';
  } else if (shot === 'end') {
    presetPlay(g);
    g.day = 9;
    g.coins = 86;
    g.hearts = 2;
    g.harvest = { rose: 4, pear: 3, herb: 5, melon: 2, palm: 3, fig: 3 };
    g.stats = { planted: 14, watered: 19, harvested: 17, withered: 1 };
    endSeason(g);
  }
  return g;
}

applyShot(game);

attachInput(canvas, game, {
  onStart() {
    game.screen = 'play';
    game.message = 'Day 1 — plant a seed, then water it.';
    sfx.click();
  },
  onRestart() {
    const fresh = createGame(seed);
    // Keep the shot state frozen for screenshots; live play restarts fresh.
    if (shot) {
      game = applyShot(fresh);
    } else {
      game = fresh;
      game.screen = 'play';
    }
    sfx.click();
  },
  onAction() {
    /* sounds are fired inside the input handlers */
  },
});

// In shot mode the hint line is hidden so the 1280x720 canvas fills the viewport exactly.
if (shot) {
  const hint = document.querySelector('.hint');
  if (hint) hint.style.display = 'none';
}

// Fixed clock in shot mode so every render is byte-identical; live clock otherwise.
const SHOT_T = 1.2;
function frame(now) {
  const t = shot ? SHOT_T : now / 1000;
  render(ctx, game, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Keep the canvas crisp on any screen; the game itself is always 1280x720.
function fit() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fit);
fit();
