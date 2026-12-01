// Oasis Bloom — seeded random numbers.
// One job: deterministic randomness (mulberry32) so a ?seed= URL always
// renders the same garden. Never Math.random anywhere in the game.

/** A mulberry32 generator seeded from a small integer. */
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** An integer in [min, max] from a generator. */
export function rngInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

/** Pick one element of an array from a generator. */
export function rngPick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}
