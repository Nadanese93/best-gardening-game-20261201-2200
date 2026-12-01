// Oasis Bloom — sound.
// One job: every sound the game makes, synthesized with WebAudio.
// No audio files, no network — oscillators and filtered noise only.
// All calls are safe before any user gesture (context starts lazily).

let ctx = null;
let muted = false;
let musicTimer = null;

/** The shared AudioContext, created on the first user gesture. */
function audioCtx() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

/** Mute toggle. Returns the new muted state. */
export function toggleMute() {
  muted = !muted;
  if (muted) stopMusic();
  return muted;
}

export function isMuted() {
  return muted;
}

/** A short oscillator blip. */
function blip(freq, dur, type = 'sine', vol = 0.12, when = 0, slideTo = null) {
  if (muted) return;
  const ac = audioCtx();
  if (!ac) return;
  try {
    const t = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  } catch {
    /* sound is decoration — never break the game */
  }
}

/** A splash of filtered noise (watering). */
function splash() {
  if (muted) return;
  const ac = audioCtx();
  if (!ac) return;
  try {
    const dur = 0.28;
    const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, ac.currentTime);
    filter.frequency.exponentialRampToValueAtTime(500, ac.currentTime + dur);
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.18, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start();
  } catch {
    /* sound is decoration */
  }
}

/** Named game sounds. */
export const sfx = {
  plant() {
    blip(320, 0.12, 'triangle', 0.14);
    blip(480, 0.1, 'triangle', 0.1, 0.07);
  },
  water() {
    splash();
    blip(520, 0.16, 'sine', 0.08, 0.05, 760);
  },
  harvest() {
    blip(660, 0.1, 'sine', 0.14);
    blip(880, 0.12, 'sine', 0.14, 0.08);
    blip(1320, 0.18, 'sine', 0.12, 0.16);
  },
  dry() {
    blip(180, 0.18, 'sawtooth', 0.06, 0, 120);
  },
  wither() {
    blip(300, 0.3, 'sawtooth', 0.07, 0, 90);
  },
  day() {
    blip(440, 0.12, 'triangle', 0.1);
    blip(554, 0.14, 'triangle', 0.1, 0.1);
  },
  click() {
    blip(700, 0.06, 'square', 0.05);
  },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => blip(f, 0.22, 'triangle', 0.12, i * 0.12));
  },
};

/** A gentle desert-evening loop: a slow pentatonic pluck, started after a gesture. */
export function startMusic() {
  if (muted || musicTimer !== null) return;
  const ac = audioCtx();
  if (!ac) return;
  const scale = [220, 261.63, 293.66, 329.63, 392, 440];
  let step = 0;
  // Deterministic walk so the loop never sounds random-loud.
  const walk = [0, 2, 4, 3, 5, 4, 2, 1, 0, 3, 2, 4];
  musicTimer = setInterval(() => {
    if (muted) return;
    const note = scale[walk[step % walk.length]];
    blip(note, 0.9, 'sine', 0.045);
    if (step % 4 === 0) blip(note / 2, 1.4, 'triangle', 0.03);
    step++;
  }, 620);
}

/** Stop the music loop. */
export function stopMusic() {
  if (musicTimer !== null) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}
