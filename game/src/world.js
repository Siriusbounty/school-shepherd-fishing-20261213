// world.js — lagoon geometry, the school's flocking brain, and the trap gate.
// The shepherd's whole skill lives here: a slow lure smells like food and the
// school follows it; a fast lure reads as a predator and the school bursts.

import { pickSpecies } from "./species.js";

export const VIEW = { w: 1280, h: 720 };
export const WATER = { top: 118, bottom: 598, left: 24, right: 1256 };

// The trap pen on the right bank. Its only mouth is the gap in the left wall;
// the gate door slides down across that gap when the shepherd snaps it shut.
export const PEN = { x: 1006, y: 168, w: 250, h: 392 };
export const MOUTH = { top: 292, bottom: 436 };

export function makeRng(seed) {
  let state = seed >>> 0;
  return function rand() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function spawnSchool(rand, count, goldenBonus = 0) {
  const fish = [];
  const cx = 300 + rand() * 180;
  const cy = 300 + rand() * 140;
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * 150;
    fish.push({
      x: cx + Math.cos(a) * r * 1.5,
      y: cy + Math.sin(a) * r * 0.62,
      vx: 26 + rand() * 30,
      vy: (rand() - 0.5) * 36,
      species: pickSpecies(rand, goldenBonus),
      phase: rand() * Math.PI * 2,
      boldness: 0.45 + rand() * 0.75, // stragglers trust the scent less
      panic: 0,
      caught: false,
      leader: i === 0,
    });
  }
  return fish;
}

export function insidePen(f) {
  return f.x > PEN.x + 14 && f.x < PEN.x + PEN.w - 8 && f.y > PEN.y + 10 && f.y < PEN.y + PEN.h - 10;
}

function steer(f, tx, ty, strength, dt) {
  const dx = tx - f.x;
  const dy = ty - f.y;
  const d = Math.hypot(dx, dy) || 1;
  f.vx += (dx / d) * strength * dt;
  f.vy += (dy / d) * strength * dt;
}

// One flocking step. lure = {x, y, speed}; calmRadius grows with shop upgrades.
export function stepSchool(fish, lure, dt, time, opts) {
  const { calmRadius, gateOpen } = opts;
  for (const f of fish) {
    if (f.caught) continue;
    // Neighbourhood: cohesion, alignment, separation in one pass.
    let n = 0, cx = 0, cy = 0, ax = 0, ay = 0, sx = 0, sy = 0;
    for (const o of fish) {
      if (o === f || o.caught) continue;
      const dx = o.x - f.x;
      const dy = o.y - f.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < 110 * 110) {
        n++; cx += o.x; cy += o.y; ax += o.vx; ay += o.vy;
        if (d2 < 34 * 34 && d2 > 0.01) {
          const d = Math.sqrt(d2);
          sx -= dx / d; sy -= dy / d;
        }
      }
    }
    if (n > 0) {
      steer(f, cx / n, cy / n, 34, dt);            // stay with the school
      f.vx += (ax / n - f.vx) * 0.55 * dt;         // swim the same way
      f.vy += (ay / n - f.vy) * 0.55 * dt;
      f.vx += sx * 130 * dt;                       // but not on top of each other
      f.vy += sy * 130 * dt;
    }

    // The lure: food when slow, predator when fast. This is the game.
    const ldx = lure.x - f.x;
    const ldy = lure.y - f.y;
    const ld = Math.hypot(ldx, ldy) || 1;
    const lureSpeed = lure.speed;
    if (lureSpeed > 340 && ld < 240) {
      f.panic = Math.min(1, f.panic + dt * 3.2 * f.species.nerve);
    } else {
      f.panic = Math.max(0, f.panic - dt * 0.55);
    }
    if (f.panic > 0.35) {
      f.vx -= (ldx / ld) * 420 * f.panic * dt;     // burst away from the shadow
      f.vy -= (ldy / ld) * 420 * f.panic * dt;
    } else if (ld < calmRadius) {
      const pull = (150 * (1 - ld / calmRadius) + 46) * f.boldness;
      steer(f, lure.x, lure.y, pull, dt);          // drift toward the scent
    }

    // A gentle current and a wander, so the school is never a statue.
    f.vx += Math.sin(time * 0.7 + f.phase) * 9 * dt;
    f.vy += Math.cos(time * 0.9 + f.phase * 1.7) * 11 * dt;

    // Banks and surface push back softly.
    if (f.x < WATER.left + 40) f.vx += 190 * dt;
    if (f.y < WATER.top + 34) f.vy += 190 * dt;
    if (f.y > WATER.bottom - 34) f.vy -= 190 * dt;

    // The pen walls: solid except the mouth while the gate is open.
    const inMouthBand = f.y > MOUTH.top && f.y < MOUTH.bottom;
    if (f.x > PEN.x - 26 && f.x < PEN.x + 30) {
      const crossing = !inMouthBand || !gateOpen;
      if (crossing && f.y > PEN.y - 16 && f.y < PEN.y + PEN.h + 16) {
        f.vx += (f.x < PEN.x ? -1 : 1) * 520 * dt;
      }
    }
    if (insidePen(f)) {
      // Inside the pen the net calms them; they mill instead of fleeing.
      f.panic = Math.max(0, f.panic - dt * 1.6);
      if (f.x > PEN.x + PEN.w - 44) f.vx -= 220 * dt;
      if (f.y < PEN.y + 40) f.vy += 160 * dt;
      if (f.y > PEN.y + PEN.h - 40) f.vy -= 160 * dt;
    } else if (f.x > PEN.x + PEN.w - 30) {
      f.vx -= 260 * dt;
    }

    // Speed limit: panic is fast, herding is a drift.
    const sp = Math.hypot(f.vx, f.vy) || 1;
    const max = 92 + f.panic * 265;
    const min = 30;
    const target = Math.max(min, Math.min(max, sp));
    f.vx = (f.vx / sp) * target;
    f.vy = (f.vy / sp) * target;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.phase += dt * (5 + sp * 0.045);
  }
}

export function countInPen(fish) {
  let n = 0;
  for (const f of fish) if (!f.caught && insidePen(f)) n++;
  return n;
}
