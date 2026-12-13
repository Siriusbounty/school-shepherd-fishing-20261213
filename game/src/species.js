// species.js — the lagoon's fish: names, colours, shapes, prices, temperaments.
// Every species is invented for School Shepherd; shape + pattern carry the
// identity at thumbnail size, colour is only the second signal.

export const SPECIES = [
  {
    id: "sunstripe",
    name: "Sunstripe",
    price: 3,
    size: 1.0,
    body: "#ffb43a",
    belly: "#ffe3a1",
    stripe: "#e2543e",
    fin: "#ff8a3d",
    pattern: "bands",
    nerve: 0.55, // how easily a fast lure scatters it
    weight: 30,
  },
  {
    id: "glassminnow",
    name: "Glass Minnow",
    price: 2,
    size: 0.72,
    body: "#bfeef2",
    belly: "#ffffff",
    stripe: "#5fb8c9",
    fin: "#dff7fa",
    pattern: "shine",
    nerve: 0.9,
    weight: 30,
  },
  {
    id: "violetdarter",
    name: "Violet Darter",
    price: 6,
    size: 0.88,
    body: "#8b5fd6",
    belly: "#d9c6ff",
    stripe: "#4b2a86",
    fin: "#c39bff",
    pattern: "spots",
    nerve: 0.7,
    weight: 18,
  },
  {
    id: "mossback",
    name: "Mossback",
    price: 8,
    size: 1.35,
    body: "#4e9a51",
    belly: "#cfe6a8",
    stripe: "#2c5f33",
    fin: "#79c26a",
    pattern: "moss",
    nerve: 0.3,
    weight: 12,
  },
  {
    id: "coralguppy",
    name: "Coral Guppy",
    price: 5,
    size: 0.8,
    body: "#ff7d9c",
    belly: "#ffd3de",
    stripe: "#d63d63",
    fin: "#ffb0c2",
    pattern: "fan",
    nerve: 0.65,
    weight: 16,
  },
  {
    id: "mooneel",
    name: "Moon Eel",
    price: 25,
    size: 1.5,
    body: "#f4e27a",
    belly: "#fff8cf",
    stripe: "#c9a227",
    fin: "#ffe98a",
    pattern: "glow",
    nerve: 1.0,
    weight: 1.6,
  },
];

export function pickSpecies(rand, goldenBonus = 0) {
  let total = 0;
  for (const s of SPECIES) total += s.weight + (s.id === "mooneel" ? goldenBonus : 0);
  let roll = rand() * total;
  for (const s of SPECIES) {
    roll -= s.weight + (s.id === "mooneel" ? goldenBonus : 0);
    if (roll <= 0) return s;
  }
  return SPECIES[0];
}

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}
