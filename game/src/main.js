// main.js — School Shepherd's loop, input, days, gate snaps, and shop.
// You never cast at one fish. You walk a whole school home with a smell,
// then decide the one moment the gate is worth more shut than open.

import { VIEW, WATER, PEN, MOUTH, makeRng, spawnSchool, stepSchool, insidePen, countInPen } from "./world.js";
import { SPECIES } from "./species.js";
import { drawScene } from "./render.js";
import { wakeAudio, scentChime, gateSnap, coinTick, scatterAlarm, dayBell } from "./audio.js";

const canvas = document.getElementById("lagoon");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const scene = params.get("scene") || "";
const rng = makeRng(scene ? 20261213 : (Date.now() % 2147483647));

const SHOP_DEFS = [
  { id: "scent", name: "Calm Scent", desc: "wider trust ring", base: 30, max: 5 },
  { id: "daylight", name: "Long Daylight", desc: "+18s each day", base: 40, max: 5 },
  { id: "golden", name: "Golden Scent", desc: "Moon Eels visit", base: 60, max: 4 },
  { id: "school", name: "Rich Water", desc: "+9 fish a school", base: 45, max: 5 },
];

const g = {
  time: 0,
  phase: "herd",
  day: 1,
  quota: 18,
  caughtToday: 0,
  coins: 24,
  dayWorth: 0,
  ledger: {},
  dayLength: 80,
  timer: 80,
  fish: [],
  lure: { x: 470, y: 360, tx: 470, ty: 360, speed: 0 },
  calmRadius: 215,
  gateOpen: 1,
  gateState: "open", // open | closing | shut | opening
  gateTimer: 0,
  message: "",
  messageUntil: 0,
  banner: "",
  particles: [],
  floaters: [],
  shopItems: SHOP_DEFS.map((d) => ({ ...d, level: 0, cost: d.base })),
  keys: new Set(),
  pointerSeen: false,
  lastScatterAt: -9,
  schoolsHerded: 0,
};

function shopLevel(id) {
  return g.shopItems.find((i) => i.id === id).level;
}

function newSchool() {
  const count = 46 + shopLevel("school") * 9 + Math.min(18, g.day * 2);
  g.fish = spawnSchool(rng, count, shopLevel("golden") * 4);
  g.schoolsHerded++;
}

function say(message, seconds = 3.2) {
  g.message = message;
  g.messageUntil = g.time + seconds;
}

function floater(text, x, y, color, size) {
  g.floaters.push({ text, x, y, color, size, life: 1.6 });
}

function splash(x, y, n, color) {
  for (let i = 0; i < n; i++) {
    g.particles.push({
      x: x + (rng() - 0.5) * 30,
      y: y + (rng() - 0.5) * 30,
      vx: (rng() - 0.5) * 130,
      vy: -30 - rng() * 90,
      r: 2 + rng() * 4,
      life: 0.7 + rng() * 0.7,
      color,
    });
  }
}

// The decision: snap the gate on whatever the school has given you.
function snapGate() {
  if (g.phase !== "herd" || g.gateState !== "open") return;
  wakeAudio();
  g.gateState = "closing";
  const caught = g.fish.filter((f) => !f.caught && insidePen(f));
  let earned = 0;
  const bySpecies = {};
  for (const f of caught) {
    f.caught = true;
    earned += f.species.price;
    bySpecies[f.species.id] = (bySpecies[f.species.id] || 0) + 1;
    g.ledger[f.species.id] = (g.ledger[f.species.id] || 0) + 1;
  }
  g.caughtToday += caught.length;
  g.coins += earned;
  g.dayWorth += earned;
  gateSnap(caught.length);
  splash(PEN.x, (MOUTH.top + MOUTH.bottom) / 2, 42, "#dff7fa");
  if (caught.length === 0) {
    say("The gate snapped on empty water — walk them in first, then SPACE.");
    floater("empty gate!", PEN.x + 120, 300, "#ff9d8a", 24);
  } else {
    const best = Object.entries(bySpecies).sort((a, b) => b[1] - a[1])[0];
    const bestName = SPECIES.find((s) => s.id === best[0]).name;
    say(`Gate snapped: ${caught.length} fish penned, mostly ${bestName} — 🪙${earned} to the ledger.`);
    floater(`+${caught.length} FISH  🪙${earned}`, PEN.x + 125, 252, "#ffd166", 30);
    if (bySpecies.mooneel) floater("🌙 MOON EEL!", PEN.x + 125, 206, "#fff3a0", 26);
    coinTick();
  }
  if (g.caughtToday >= g.quota && g.phase === "herd") {
    say(`Quota met — ${g.caughtToday} caught today. Every extra fish is pure profit.`, 4.5);
  }
  g.gateTimer = 2.6; // shut a breath, then a fresh school drifts in
}

function endDay() {
  g.phase = "ledger";
  dayBell();
  const met = g.caughtToday >= g.quota;
  g.banner =
    `🌙 Day ${g.day} ledger — ${g.caughtToday} fish, worth 🪙${g.dayWorth}\n` +
    (met ? `Quota ${g.quota} met. The lagoon approves.` : `Quota was ${g.quota}. Slow hands, shepherd.`) +
    `\nSpend in the shop (1–4), then ENTER for dawn.`;
}

function nextDay() {
  g.day++;
  g.quota = 18 + (g.day - 1) * 7;
  g.caughtToday = 0;
  g.dayWorth = 0;
  g.ledger = {};
  g.dayLength = 80 + shopLevel("daylight") * 18;
  g.timer = g.dayLength;
  g.phase = "herd";
  g.banner = "";
  g.gateOpen = 1;
  g.gateState = "open";
  newSchool();
  say(`☀ Day ${g.day}: herd ${g.quota} fish into the pen before dark.`);
}

function buy(index) {
  const item = g.shopItems[index];
  if (!item || item.level >= item.max) return;
  if (g.coins < item.cost) {
    say(`${item.name} costs 🪙${item.cost} — the ledger says 🪙${g.coins}.`);
    return;
  }
  wakeAudio();
  g.coins -= item.cost;
  item.level++;
  item.cost = Math.round(item.base * (1 + item.level * 0.85));
  if (item.id === "scent") g.calmRadius = 215 + item.level * 42;
  if (item.id === "daylight") { g.dayLength += 18; g.timer += 18; }
  coinTick();
  say(`Bought ${item.name} Lv ${item.level} — ${item.desc}.`);
  floater(item.name, 760 + index * 136, 560, "#8be08b", 19);
}

function updateLure(dt) {
  const lure = g.lure;
  let kx = 0, ky = 0;
  if (g.keys.has("a") || g.keys.has("arrowleft")) kx -= 1;
  if (g.keys.has("d") || g.keys.has("arrowright")) kx += 1;
  if (g.keys.has("w") || g.keys.has("arrowup")) ky -= 1;
  if (g.keys.has("s") || g.keys.has("arrowdown")) ky += 1;
  if (kx || ky) {
    lure.tx += kx * 330 * dt;
    lure.ty += ky * 330 * dt;
    g.pointerSeen = true;
  } else if (!g.pointerSeen && !scene) {
    // Attract drift until a hand takes the rod: a slow figure over the lagoon.
    lure.tx = 560 + Math.sin(g.time * 0.32) * 300;
    lure.ty = 362 + Math.sin(g.time * 0.53) * 105;
  }
  lure.tx = Math.max(WATER.left + 16, Math.min(VIEW.w - 30, lure.tx));
  lure.ty = Math.max(WATER.top + 26, Math.min(WATER.bottom - 22, lure.ty));
  const px = lure.x, py = lure.y;
  const ease = 1 - Math.exp(-dt * 5.2);
  lure.x += (lure.tx - lure.x) * ease;
  lure.y += (lure.ty - lure.y) * ease;
  const instant = Math.hypot(lure.x - px, lure.y - py) / Math.max(dt, 0.001);
  lure.speed = lure.speed * 0.72 + instant * 0.28;
  if (lure.speed > 420 && g.time - g.lastScatterAt > 2.4 && g.phase === "herd") {
    g.lastScatterAt = g.time;
    scatterAlarm();
    say("Too fast — a fast lure is a predator's shadow. Ease off and they forgive.");
  }
}

function updateGate(dt) {
  if (g.gateState === "closing") {
    g.gateOpen = Math.max(0, g.gateOpen - dt * 4.2);
    if (g.gateOpen === 0) g.gateState = "shut";
  } else if (g.gateState === "shut") {
    g.gateTimer -= dt;
    if (g.gateTimer <= 0) {
      g.gateState = "opening";
      newSchool();
      say("Gate open — a fresh school is drifting in from the reeds.");
    }
  } else if (g.gateState === "opening") {
    g.gateOpen = Math.min(1, g.gateOpen + dt * 2.4);
    if (g.gateOpen === 1) g.gateState = "open";
  }
}

function update(dt) {
  g.time += dt;
  updateLure(dt);
  updateGate(dt);
  stepSchool(g.fish, g.lure, dt, g.time, {
    calmRadius: g.calmRadius,
    gateOpen: g.gateOpen > 0.55,
  });
  if (g.phase === "herd" && !scene) {
    g.timer -= dt;
    if (g.timer <= 0) { g.timer = 0; endDay(); }
  }
  if (g.message && g.time > g.messageUntil) g.message = "";
  for (const p of g.particles) {
    p.x += (p.vx || 0) * dt;
    p.y += (p.vy || 0) * dt;
    p.vy = (p.vy || 0) - 26 * dt; // bubbles rise
    p.life -= dt * 0.8;
  }
  g.particles = g.particles.filter((p) => p.life > 0);
  if (rng() < 0.35) {
    g.particles.push({
      x: 40 + rng() * 1180, y: WATER.bottom - 20,
      vx: 0, vy: -22 - rng() * 26, r: 1.6 + rng() * 2.6,
      life: 1.4, color: "rgba(220,245,250,0.75)",
    });
  }
  for (const f of g.floaters) { f.y -= 34 * dt; f.life -= dt * 0.55; }
  g.floaters = g.floaters.filter((f) => f.life > 0);
}

// --- Input: mouse walks the lure, keyboard walks it too, SPACE decides. ---
canvas.addEventListener("pointermove", (e) => {
  const rect = canvas.getBoundingClientRect();
  g.lure.tx = ((e.clientX - rect.left) / rect.width) * VIEW.w;
  g.lure.ty = ((e.clientY - rect.top) / rect.height) * VIEW.h;
  g.pointerSeen = true;
});
canvas.addEventListener("pointerdown", () => { wakeAudio(); snapGate(); });
window.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  wakeAudio();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) e.preventDefault();
  g.keys.add(key);
  if (key === " ") snapGate();
  if (key >= "1" && key <= "4") buy(Number(key) - 1);
  if (key === "enter" && g.phase === "ledger") nextDay();
  if (key === "r") location.reload();
});
window.addEventListener("keyup", (e) => g.keys.delete(e.key.toLowerCase()));

// --- Staged scenes (?scene=herd|snap|ledger|golden): the same game, posed
// at its best moments so screenshots show the real loop, not a menu. ---
function trailSchoolIntoPen() {
  newSchool();
  g.fish.forEach((f, i) => {
    const t = i / g.fish.length;
    f.x = 350 + t * 830 + (rng() - 0.5) * 76;
    f.y = 364 + Math.sin(t * 5.2) * 54 + (rng() - 0.5) * 104;
    if (f.x > PEN.x) f.y = 364 + (rng() - 0.5) * 230;
    f.y = Math.max(196, Math.min(534, f.y));
    f.vx = 58;
    f.vy = Math.cos(t * 5.2) * 18;
  });
  g.lure.x = g.lure.tx = 1128;
  g.lure.y = g.lure.ty = 364;
  g.lure.speed = 60;
}

function stageScene() {
  if (!scene) {
    newSchool();
    say("Walk the scent-lure slowly — the school follows a smell, flees a shadow. SPACE snaps the gate.", 6);
    return;
  }
  g.day = 2;
  g.quota = 25;
  g.caughtToday = 17;
  g.coins = 132;
  g.dayWorth = 96;
  g.timer = 47;
  g.ledger = { sunstripe: 6, glassminnow: 5, violetdarter: 3, mossback: 1, coralguppy: 2, mooneel: 0 };
  g.shopItems[0].level = 1;
  g.shopItems[0].cost = 56;
  g.calmRadius = 257;
  trailSchoolIntoPen();
  if (scene === "herd") {
    say("Slow hands… the whole school is walking into the pen.");
  } else if (scene === "snap") {
    g.gateOpen = 0.12;
    g.gateState = "shut";
    g.gateTimer = 99;
    g.caughtToday = 31;
    g.dayWorth = 148;
    g.ledger.mooneel = 1;
    floater("+14 FISH  🪙52", PEN.x + 125, 252, "#ffd166", 30);
    floater("🌙 MOON EEL!", PEN.x + 125, 208, "#fff3a0", 26);
    splash(PEN.x, 364, 36, "#dff7fa");
    say("Gate snapped: 14 fish penned — the ledger grows.");
  } else if (scene === "ledger") {
    g.phase = "ledger";
    g.timer = 0;
    g.caughtToday = 29;
    g.dayWorth = 171;
    g.ledger = { sunstripe: 9, glassminnow: 7, violetdarter: 5, mossback: 3, coralguppy: 4, mooneel: 1 };
    g.banner = "🌙 Day 2 ledger — 29 fish, worth 🪙171\nQuota 25 met. The lagoon approves.\nSpend in the shop (1–4), then ENTER for dawn.";
  } else if (scene === "golden") {
    g.fish.forEach((f, i) => { if (i % 9 === 0) f.species = SPECIES[5]; });
    g.ledger.mooneel = 2;
    say("Golden scent on the water — Moon Eels are walking with the school.");
  }
}

stageScene();
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  update(dt);
  drawScene(ctx, g);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for play-testing in the console; harmless in the lagoon.
window.schoolShepherd = { g, snapGate, buy, nextDay, countInPen };
