// render.js — every pixel of School Shepherd, drawn with canvas paths.
// Sunset lagoon, a shepherd in a boat, a scent-lure on a line, one living
// school, a net pen with a sliding gate, and the day's ledger underneath.

import { VIEW, WATER, PEN, MOUTH, countInPen } from "./world.js";
import { SPECIES } from "./species.js";

const INK = "#eaf7f4";
const DIM = "#a8cfd2";
const GOLD = "#ffd166";

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = "left", weight = "bold") {
  ctx.font = `${weight} ${size}px Georgia, serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

export function drawScene(ctx, g) {
  drawSky(ctx, g);
  drawWaterBody(ctx, g);
  drawPen(ctx, g);
  drawSchool(ctx, g);
  drawParticles(ctx, g);
  drawBoatAndLine(ctx, g);
  drawLure(ctx, g);
  drawHud(ctx, g);
  drawLedgerShop(ctx, g);
  drawFloaters(ctx, g);
  if (g.banner) drawBanner(ctx, g);
}

function drawSky(ctx, g) {
  const sky = ctx.createLinearGradient(0, 0, 0, WATER.top + 6);
  sky.addColorStop(0, "#2b6a7d");
  sky.addColorStop(0.55, "#e8906f");
  sky.addColorStop(1, "#ffc98a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.w, WATER.top + 6);
  // Low sun and its glitter path.
  const sunX = 880, sunY = 96;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 150);
  glow.addColorStop(0, "rgba(255,236,180,0.95)");
  glow.addColorStop(0.25, "rgba(255,190,110,0.55)");
  glow.addColorStop(1, "rgba(255,170,90,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 160, 0, 320, WATER.top + 30);
  ctx.fillStyle = "#fff3c4";
  ctx.beginPath();
  ctx.arc(sunX, sunY, 30, 0, Math.PI * 2);
  ctx.fill();
  // Far reed banks, two depths.
  drawReeds(ctx, g, 108, "#7a5a44", 26, 0.7);
  drawReeds(ctx, g, 116, "#4d6b4a", 38, 1.4);
}

function drawReeds(ctx, g, baseY, color, height, phase) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  for (let x = 6; x < VIEW.w; x += 17) {
    const sway = Math.sin(g.time * 1.1 + x * 0.05 + phase) * 4;
    const h = height * (0.65 + 0.35 * Math.sin(x * 12.9898) ** 2);
    if (x > 60 && x < 330) continue; // keep the boat's water clear
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + sway * 0.4, baseY - h * 0.6, x + sway, baseY - h);
    ctx.stroke();
  }
}

function drawWaterBody(ctx, g) {
  const water = ctx.createLinearGradient(0, WATER.top, 0, WATER.bottom);
  water.addColorStop(0, "#1d7d8c");
  water.addColorStop(0.35, "#14657d");
  water.addColorStop(1, "#083a52");
  ctx.fillStyle = water;
  ctx.fillRect(0, WATER.top, VIEW.w, WATER.bottom - WATER.top);
  // Sun rays slanting through the shallows.
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 7; i++) {
    const x = 640 + i * 95 + Math.sin(g.time * 0.4 + i) * 14;
    const grad = ctx.createLinearGradient(x, WATER.top, x - 130, WATER.bottom);
    grad.addColorStop(0, "rgba(255,214,140,0.16)");
    grad.addColorStop(1, "rgba(255,214,140,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x, WATER.top);
    ctx.lineTo(x + 52, WATER.top);
    ctx.lineTo(x - 80, WATER.bottom);
    ctx.lineTo(x - 150, WATER.bottom);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  // Surface sparkle line.
  ctx.strokeStyle = "rgba(255,240,200,0.85)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 0; x <= VIEW.w; x += 16) {
    const y = WATER.top + Math.sin(x * 0.045 + g.time * 2.2) * 2.4;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // Sandy bed, rocks, weed beds.
  ctx.fillStyle = "#c9a86a";
  ctx.beginPath();
  ctx.moveTo(0, WATER.bottom);
  for (let x = 0; x <= VIEW.w; x += 64) {
    ctx.lineTo(x, WATER.bottom - 14 - Math.sin(x * 0.011) * 9);
  }
  ctx.lineTo(VIEW.w, WATER.bottom);
  ctx.closePath();
  ctx.fill();
  for (const [rx, rw] of [[140, 90], [430, 64], [700, 110], [930, 58]]) {
    ctx.fillStyle = "#5d6d6a";
    ctx.beginPath();
    ctx.ellipse(rx, WATER.bottom - 16, rw / 2, 20, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.beginPath();
    ctx.ellipse(rx - rw / 6, WATER.bottom - 27, rw / 4, 8, -0.3, Math.PI, 0);
    ctx.fill();
  }
  ctx.strokeStyle = "#2e7d5b";
  ctx.lineWidth = 4;
  for (let x = 30; x < VIEW.w; x += 46) {
    if (x > PEN.x - 30) continue;
    const h = 44 + 30 * Math.abs(Math.sin(x * 3.7));
    const sway = Math.sin(g.time * 1.3 + x) * 7;
    ctx.beginPath();
    ctx.moveTo(x, WATER.bottom - 8);
    ctx.quadraticCurveTo(x + sway, WATER.bottom - h * 0.6, x + sway * 1.6, WATER.bottom - h);
    ctx.stroke();
  }
}

function drawPen(ctx, g) {
  const inPen = countInPen(g.fish);
  // Net walls: posts, mesh, and the glowing mouth.
  ctx.save();
  ctx.fillStyle = "rgba(10,60,70,0.35)";
  ctx.fillRect(PEN.x, PEN.y, PEN.w, PEN.h);
  ctx.strokeStyle = "rgba(210,240,235,0.34)";
  ctx.lineWidth = 1.2;
  for (let x = PEN.x; x <= PEN.x + PEN.w; x += 22) {
    ctx.beginPath(); ctx.moveTo(x, PEN.y); ctx.lineTo(x + 30, PEN.y + PEN.h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 30, PEN.y); ctx.lineTo(x, PEN.y + PEN.h); ctx.stroke();
  }
  ctx.restore();
  // Frame posts with rope wraps.
  const post = (x, y1, y2) => {
    ctx.fillStyle = "#6d4a2f";
    roundRect(ctx, x - 7, y1, 14, y2 - y1, 6);
    ctx.fill();
    ctx.fillStyle = "#8a623d";
    for (let y = y1 + 12; y < y2 - 6; y += 34) ctx.fillRect(x - 7, y, 14, 4);
  };
  post(PEN.x, PEN.y - 26, MOUTH.top);
  post(PEN.x, MOUTH.bottom, PEN.y + PEN.h + 18);
  post(PEN.x + PEN.w, PEN.y - 26, PEN.y + PEN.h + 18);
  ctx.fillStyle = "#6d4a2f";
  ctx.fillRect(PEN.x - 7, PEN.y - 14, PEN.w + 14, 12);
  ctx.fillRect(PEN.x - 7, PEN.y + PEN.h + 2, PEN.w + 14, 12);
  // The sliding gate door covers the mouth as gateOpen falls to 0.
  const doorH = (MOUTH.bottom - MOUTH.top) * (1 - g.gateOpen);
  if (doorH > 2) {
    ctx.fillStyle = "#b8573f";
    roundRect(ctx, PEN.x - 11, MOUTH.top, 22, doorH, 5);
    ctx.fill();
    ctx.strokeStyle = "#7e3826";
    ctx.lineWidth = 3;
    for (let y = MOUTH.top + 14; y < MOUTH.top + doorH; y += 22) {
      ctx.beginPath(); ctx.moveTo(PEN.x - 11, y); ctx.lineTo(PEN.x + 11, y); ctx.stroke();
    }
  }
  // Mouth arrows + live pen counter: the decision the player reads.
  if (g.gateOpen > 0.6 && g.phase === "herd") {
    ctx.fillStyle = `rgba(255,209,102,${0.65 + 0.35 * Math.sin(g.time * 4)})`;
    for (let i = 0; i < 3; i++) {
      const ax = PEN.x - 58 + i * 22 + Math.sin(g.time * 4 - i) * 3;
      const ay = (MOUTH.top + MOUTH.bottom) / 2;
      ctx.beginPath();
      ctx.moveTo(ax, ay - 13); ctx.lineTo(ax + 16, ay); ctx.lineTo(ax, ay + 13);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.fillStyle = "rgba(4,34,44,0.88)";
  roundRect(ctx, PEN.x + 18, PEN.y - 58, PEN.w - 36, 38, 9);
  ctx.fill();
  ctx.strokeStyle = inPen >= 12 ? GOLD : "#3f7d8c";
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, `IN THE PEN: ${inPen}`, PEN.x + PEN.w / 2, PEN.y - 39, 21, inPen >= 12 ? GOLD : INK, "center");
  text(ctx, "TRAP GATE", PEN.x + PEN.w / 2, PEN.y + PEN.h + 34, 15, DIM, "center");
}

function drawSchool(ctx, g) {
  // A distant second school, dim silhouettes, so the lagoon has depth.
  ctx.save();
  ctx.globalAlpha = 0.32;
  for (let i = 0; i < 16; i++) {
    const fx = 120 + i * 34 + Math.sin(g.time * 0.5 + i * 1.7) * 16;
    const fy = 210 + Math.sin(i * 2.3) * 34 + Math.cos(g.time * 0.7 + i) * 6;
    drawFish(ctx, {
      x: fx, y: fy, vx: 1, vy: 0.08, phase: g.time * 5 + i, panic: 0,
      species: SPECIES[i % SPECIES.length],
    }, g.time, 0.55);
  }
  ctx.restore();
  const sorted = [...g.fish].sort((a, b) => a.y - b.y);
  for (const f of sorted) if (!f.caught) drawFish(ctx, f, g.time);
}

export function drawFish(ctx, f, time, scale = 1) {
  const s = f.species;
  const len = 40 * s.size * scale;
  const angle = Math.atan2(f.vy, f.vx);
  const wag = Math.sin(f.phase) * 0.38;
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(angle);
  if (Math.cos(angle) < 0) ctx.scale(1, -1);
  // Tail, wagging with the swim phase.
  ctx.fillStyle = s.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.lineTo(-len * 0.78, -len * 0.34 + wag * len * 0.22);
  ctx.lineTo(-len * 0.66, wag * len * 0.1);
  ctx.lineTo(-len * 0.78, len * 0.34 + wag * len * 0.22);
  ctx.closePath();
  ctx.fill();
  // Body: pointed snout, deep belly — reads as fish at any size.
  const body = ctx.createLinearGradient(0, -len * 0.3, 0, len * 0.3);
  body.addColorStop(0, s.body);
  body.addColorStop(0.62, s.body);
  body.addColorStop(1, s.belly);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(len * 0.55, 0);
  ctx.quadraticCurveTo(len * 0.18, -len * 0.34, -len * 0.34, -len * 0.16);
  ctx.quadraticCurveTo(-len * 0.5, 0, -len * 0.34, len * 0.16);
  ctx.quadraticCurveTo(len * 0.18, len * 0.34, len * 0.55, 0);
  ctx.fill();
  // Species pattern.
  ctx.save();
  ctx.clip();
  ctx.fillStyle = s.stripe;
  if (s.pattern === "bands") {
    for (const bx of [-0.18, 0.05, 0.26]) ctx.fillRect(len * bx, -len * 0.36, len * 0.1, len * 0.72);
  } else if (s.pattern === "spots") {
    for (const [px, py] of [[-0.2, -0.1], [0, 0.08], [0.18, -0.12], [0.05, -0.18], [-0.08, 0.16]]) {
      ctx.beginPath(); ctx.arc(len * px, len * py, len * 0.055, 0, Math.PI * 2); ctx.fill();
    }
  } else if (s.pattern === "moss") {
    for (const [px, py, r] of [[-0.22, -0.14, 0.13], [0.02, -0.2, 0.16], [0.24, -0.1, 0.11]]) {
      ctx.beginPath(); ctx.arc(len * px, len * py, len * r, 0, Math.PI * 2); ctx.fill();
    }
  } else if (s.pattern === "shine" || s.pattern === "glow") {
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.fillRect(-len * 0.4, -len * 0.07, len * 0.85, len * 0.09);
  } else if (s.pattern === "fan") {
    ctx.beginPath();
    ctx.moveTo(-len * 0.05, 0);
    ctx.arc(-len * 0.05, 0, len * 0.3, -1.1, 1.1);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // Dorsal fin and eye.
  ctx.fillStyle = s.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.08, -len * 0.24);
  ctx.quadraticCurveTo(len * 0.08, -len * 0.48, len * 0.24, -len * 0.22);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#10222b";
  ctx.beginPath(); ctx.arc(len * 0.36, -len * 0.07, Math.max(2, len * 0.05), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(len * 0.38, -len * 0.1, Math.max(1, len * 0.018), 0, Math.PI * 2); ctx.fill();
  if (s.pattern === "glow") {
    ctx.strokeStyle = "rgba(255,233,138,0.8)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 0, len * 0.62, len * 0.34, 0, 0, Math.PI * 2); ctx.stroke();
  }
  if (f.panic > 0.55) {
    text(ctx, "!", len * 0.2, -len * 0.52, 17, "#ffdf6b", "center");
  }
  ctx.restore();
}

function drawBoatAndLine(ctx, g) {
  const bob = Math.sin(g.time * 1.6) * 3;
  const boatX = 118, boatY = WATER.top + 6 + bob;
  // Hull, mast, shepherd with rod.
  ctx.fillStyle = "#7a4a2c";
  ctx.beginPath();
  ctx.moveTo(boatX - 86, boatY);
  ctx.lineTo(boatX + 96, boatY);
  ctx.lineTo(boatX + 64, boatY + 30);
  ctx.lineTo(boatX - 52, boatY + 30);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#96603a";
  ctx.fillRect(boatX - 86, boatY - 8, 182, 10);
  ctx.fillStyle = "#e8dcc0";
  ctx.beginPath();
  ctx.moveTo(boatX - 34, boatY - 8);
  ctx.lineTo(boatX - 34, boatY - 52);
  ctx.lineTo(boatX + 24, boatY - 10);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#5d3d24";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(boatX - 34, boatY - 56); ctx.lineTo(boatX - 34, boatY - 6); ctx.stroke();
  // Shepherd: hat, coat, arms to the rod — sized to sit under the HUD bar.
  const px = boatX + 44, py = boatY - 6;
  ctx.fillStyle = "#2e6f6a";
  roundRect(ctx, px - 10, py - 32, 20, 34, 8); ctx.fill();
  ctx.fillStyle = "#e8b58a";
  ctx.beginPath(); ctx.arc(px, py - 40, 9.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e0a83e";
  ctx.beginPath(); ctx.ellipse(px, py - 47, 18, 5.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(px - 9, py - 58, 18, 12);
  const rodTipX = px + 118, rodTipY = py - 58 + Math.sin(g.time * 2) * 2;
  ctx.strokeStyle = "#4a3220";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(px + 6, py - 26);
  ctx.quadraticCurveTo(px + 66, py - 54, rodTipX, rodTipY);
  ctx.stroke();
  ctx.strokeStyle = "#2e6f6a";
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(px + 4, py - 28); ctx.lineTo(px + 34, py - 38); ctx.stroke();
  // The line: from rod tip, sagging to the lure. This is the fishing.
  ctx.strokeStyle = "rgba(255,250,230,0.92)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(rodTipX, rodTipY);
  const midX = (rodTipX + g.lure.x) / 2;
  const midY = Math.max(rodTipY, g.lure.y) + 46;
  ctx.quadraticCurveTo(midX, midY, g.lure.x, g.lure.y);
  ctx.stroke();
  // Bucket of the day's catch beside the shepherd.
  ctx.fillStyle = "#b8573f";
  ctx.beginPath();
  ctx.moveTo(boatX - 74, boatY - 26);
  ctx.lineTo(boatX - 40, boatY - 26);
  ctx.lineTo(boatX - 46, boatY - 4);
  ctx.lineTo(boatX - 68, boatY - 4);
  ctx.closePath(); ctx.fill();
  if (g.caughtToday > 0) {
    text(ctx, `${g.caughtToday}`, boatX - 57, boatY - 38, 19, "#ffffff", "center");
  }
}

function drawLure(ctx, g) {
  const { x, y, speed } = g.lure;
  const calm = speed <= 340;
  // Scent rings: the radius inside which the school trusts the lure.
  for (let i = 0; i < 3; i++) {
    const r = ((g.time * 46 + i * 62) % 186) + 14;
    ctx.strokeStyle = calm
      ? `rgba(255,224,150,${0.34 * (1 - r / 200)})`
      : `rgba(255,110,90,${0.4 * (1 - r / 200)})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.25, r * 0.72, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([5, 7]);
  ctx.strokeStyle = calm ? "rgba(255,224,150,0.4)" : "rgba(255,110,90,0.55)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(x, y, g.calmRadius * 1.12, g.calmRadius * 0.66, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  // The lure itself: a glowing amber drop with a hook, on the line's end.
  const glow = ctx.createRadialGradient(x, y, 2, x, y, 34);
  glow.addColorStop(0, "rgba(255,240,190,0.95)");
  glow.addColorStop(1, "rgba(255,190,90,0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffb43a";
  ctx.beginPath(); ctx.ellipse(x, y, 10, 13, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e2543e";
  ctx.beginPath(); ctx.ellipse(x - 3, y - 6, 6, 7, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#e8eef0";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(x + 4, y + 15, 7, Math.PI * 0.1, Math.PI * 1.25);
  ctx.stroke();
  text(ctx, calm ? "scent lure — slow…" : "TOO FAST — they scatter!", x - 6, y + 52, 16,
    calm ? "#ffe9b0" : "#ff9d8a", "center");
}

function drawParticles(ctx, g) {
  for (const p of g.particles) {
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, g) {
  ctx.fillStyle = "rgba(4,34,44,0.86)";
  ctx.fillRect(0, 0, VIEW.w, 54);
  text(ctx, "🐟 SCHOOL SHEPHERD", 22, 28, 25, "#ffffff");
  const stats = [
    [`DAY ${g.day}`, INK, 104],
    [`CAUGHT ${g.caughtToday} / ${g.quota}`, g.caughtToday >= g.quota ? "#8be08b" : INK, 176],
    [`🪙 ${g.coins}`, GOLD, 118],
    [`WORTH 🪙${g.dayWorth}`, GOLD, 162],
  ];
  let x = 668;
  for (const [label, color, w] of stats) {
    ctx.fillStyle = "rgba(255,255,255,0.09)";
    roundRect(ctx, x, 10, w, 34, 8); ctx.fill();
    text(ctx, label, x + w / 2, 28, 16, color, "center");
    x += w + 10;
  }
  // Daylight bar: the day ends when it drains.
  const frac = Math.max(0, g.timer / g.dayLength);
  ctx.fillStyle = "rgba(4,34,44,0.55)";
  roundRect(ctx, 418, 60, 300, 13, 6); ctx.fill();
  ctx.fillStyle = frac > 0.25 ? GOLD : "#ff7d6b";
  if (frac > 0.01) { roundRect(ctx, 418, 60, 300 * frac, 13, 6); ctx.fill(); }
  text(ctx, g.phase === "herd" ? `daylight ${Math.ceil(g.timer)}s` : "ledger time — ENTER for dawn",
    730, 67, 15, "#fff3d6");
  if (g.message) {
    ctx.font = "bold 19px Georgia, serif";
    const w = ctx.measureText(g.message).width + 36;
    ctx.fillStyle = "rgba(4,34,44,0.78)";
    roundRect(ctx, VIEW.w / 2 - w / 2, 128, w, 34, 17);
    ctx.fill();
    text(ctx, g.message, VIEW.w / 2, 146, 19, "#ffffff", "center");
  }
}

function drawLedgerShop(ctx, g) {
  const top = WATER.bottom;
  ctx.fillStyle = "#3d2a1a";
  ctx.fillRect(0, top, VIEW.w, VIEW.h - top);
  ctx.fillStyle = "#54391f";
  ctx.fillRect(0, top, VIEW.w, 8);
  // Left: the catch ledger — what the day was worth, species by species.
  text(ctx, "📒 CATCH LEDGER", 22, top + 26, 18, "#ffe9b0");
  let lx = 22;
  for (const s of SPECIES) {
    const count = g.ledger[s.id] || 0;
    ctx.fillStyle = count > 0 ? "rgba(255,233,176,0.13)" : "rgba(255,255,255,0.05)";
    roundRect(ctx, lx, top + 42, 104, 66, 8); ctx.fill();
    drawFish(ctx, {
      x: lx + 52, y: top + 62, vx: 1, vy: 0, phase: g.time * 6, panic: 0, species: s,
    }, g.time, 0.72);
    text(ctx, s.name, lx + 52, top + 86, 12.5, count > 0 ? INK : DIM, "center");
    text(ctx, `× ${count}   🪙${count * s.price}`, lx + 52, top + 101, 13,
      count > 0 ? GOLD : DIM, "center");
    lx += 112;
  }
  // Right: the tackle shop. Keys 1–4 buy; the cards say what changes.
  text(ctx, "🛒 TACKLE SHOP — press 1–4", 716, top + 26, 18, "#ffe9b0");
  let sx = 716;
  g.shopItems.forEach((item, i) => {
    const afford = g.coins >= item.cost && item.level < item.max;
    ctx.fillStyle = afford ? "rgba(139,224,139,0.14)" : "rgba(255,255,255,0.05)";
    roundRect(ctx, sx, top + 42, 128, 66, 8); ctx.fill();
    ctx.strokeStyle = afford ? "#8be08b" : "rgba(255,255,255,0.16)";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    text(ctx, `${i + 1} · ${item.name}`, sx + 64, top + 56, 13.5, INK, "center");
    text(ctx, item.desc, sx + 64, top + 74, 11.5, DIM, "center", "normal");
    text(ctx, item.level >= item.max ? "MAXED" : `🪙 ${item.cost}   Lv ${item.level}/${item.max}`,
      sx + 64, top + 94, 13, afford ? GOLD : DIM, "center");
    sx += 136;
  });
}

function drawFloaters(ctx, g) {
  for (const f of g.floaters) {
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
    text(ctx, f.text, f.x, f.y, f.size || 20, f.color || GOLD, "center");
  }
  ctx.globalAlpha = 1;
}

function drawBanner(ctx, g) {
  ctx.fillStyle = "rgba(4,34,44,0.72)";
  roundRect(ctx, VIEW.w / 2 - 330, 196, 660, 128, 16);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  const lines = g.banner.split("\n");
  lines.forEach((line, i) => {
    text(ctx, line, VIEW.w / 2, 232 + i * 34, i === 0 ? 31 : 19,
      i === 0 ? "#ffffff" : "#ffe9b0", "center");
  });
}
