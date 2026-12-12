// Card pool for Not in the Name. Every card is a coat, a trick, or a
// household hazard survived by a 1.75 kg dog. Effects are data; battle.js
// interprets them, so new cards never need new code paths.
export const CARDS = {
  nip:        { name: "Nip", cost: 1, kind: "attack", rarity: "starter", icon: "🦷",
                text: "Deal 6 damage.", dmg: 6, up: { dmg: 9, text: "Deal 9 damage." } },
  bark:       { name: "Big Bark", cost: 1, kind: "attack", rarity: "starter", icon: "📣",
                text: "Deal 4 damage to ALL enemies. Apply 1 Weak.", dmg: 4, all: true, weak: 1,
                up: { dmg: 6, text: "Deal 6 damage to ALL enemies. Apply 1 Weak." } },
  coatUp:     { name: "Coat Up", cost: 1, kind: "skill", rarity: "starter", icon: "🧥",
                text: "Gain 6 Block.", block: 6, up: { block: 9, text: "Gain 9 Block." } },
  zoomies:    { name: "Zoomies", cost: 0, kind: "skill", rarity: "common", icon: "💨",
                text: "Draw 2 cards. Discard 1 at random.", draw: 2, discardRandom: 1,
                up: { draw: 3, text: "Draw 3 cards. Discard 1 at random." } },
  treatPocket:{ name: "Treat Pocket", cost: 0, kind: "skill", rarity: "common", icon: "🍪",
                text: "Gain 1 Treat (energy). Exhaust.", energy: 1, exhaust: true,
                up: { energy: 2, text: "Gain 2 Treats (energy). Exhaust." } },
  shakeDry:   { name: "Shake Dry", cost: 1, kind: "attack", rarity: "common", icon: "💦",
                text: "Deal 5 damage. Remove all Wet from you; deal +2 per Wet removed.",
                dmg: 5, shakeWet: true, up: { dmg: 8, text: "Deal 8 damage. Remove all Wet; +2 per Wet removed." } },
  rollOver:   { name: "Roll Over", cost: 1, kind: "skill", rarity: "common", icon: "🌀",
                text: "Gain 5 Block. Draw 1 card.", block: 5, draw: 1,
                up: { block: 8, text: "Gain 8 Block. Draw 1 card." } },
  underRail:  { name: "Under the Rail", cost: 1, kind: "skill", rarity: "common", icon: "🛤️",
                text: "Gain 4 Block. Enemy intents this turn deal 3 less.",
                block: 4, soften: 3, up: { block: 6, soften: 5, text: "Gain 6 Block. Enemy intents deal 5 less." } },
  squeaky:    { name: "Squeaky Toy", cost: 1, kind: "attack", rarity: "common", icon: "🧸",
                text: "Deal 3 damage twice. Apply 1 Vulnerable.", dmg: 3, hits: 2, vuln: 1,
                up: { dmg: 4, text: "Deal 4 damage twice. Apply 1 Vulnerable." } },
  tailWag:    { name: "Tail Wag", cost: 0, kind: "skill", rarity: "common", icon: "🐕",
                text: "Gain 3 Block. If you played an Attack this turn, draw 1.",
                block: 3, wagDraw: true, up: { block: 5, text: "Gain 5 Block. If you played an Attack this turn, draw 1." } },
  bigCoat:    { name: "Big Sister's Coat", cost: 2, kind: "skill", rarity: "uncommon", icon: "👗",
                text: "Gain 14 Block. It is 7 jin of coat on a 3.5 jin dog.", block: 14,
                up: { block: 19, text: "Gain 19 Block. Still smells like Qiuqiu." } },
  guardStance:{ name: "Guard-Dog Stance", cost: 1, kind: "power", rarity: "uncommon", icon: "🛡️",
                text: "Power: at end of your turn, gain 4 Block.", power: "guard", powerAmt: 4,
                up: { powerAmt: 6, text: "Power: at end of your turn, gain 6 Block." } },
  warmLap:    { name: "Warm Lap", cost: 1, kind: "power", rarity: "uncommon", icon: "🔥",
                text: "Power: your Attacks deal +2 damage (Warmth).", power: "warmth", powerAmt: 2,
                up: { powerAmt: 3, text: "Power: your Attacks deal +3 damage (Warmth)." } },
  ankleBite:  { name: "Ankle Bite", cost: 1, kind: "attack", rarity: "uncommon", icon: "🦶",
                text: "Deal 8 damage. If the enemy intends to attack, deal 12 instead.",
                dmg: 8, ankle: 12, up: { dmg: 11, ankle: 16, text: "Deal 11 damage. If it intends to attack, 16 instead." } },
  threeSizes: { name: "Three Sizes", cost: 2, kind: "attack", rarity: "rare", icon: "👕",
                text: "Deal 4, then 7, then 9 damage — 3.5, 7 and 9 jin, in order.",
                sequence: [4, 7, 9], up: { sequence: [6, 9, 12], text: "Deal 6, then 9, then 12 damage, in size order." } },
  blackGold:  { name: "Black-Gold Card 001", cost: 2, kind: "skill", rarity: "rare", icon: "🖤",
                text: "Gain 10 Block and 1 Treat. Only 3 of these exist. Exhaust.",
                block: 10, energy: 1, exhaust: true,
                up: { block: 15, text: "Gain 15 Block and 1 Treat. Numbered 001 of 3. Exhaust." } },
  nameOnSign: { name: "Name on the Sign", cost: 3, kind: "attack", rarity: "rare", icon: "🪧",
                text: "Deal 18 damage. The shop sign finally says your name too.", dmg: 18,
                up: { dmg: 26, text: "Deal 26 damage. Painted in gold, third name down." } },
  puddleDash: { name: "Puddle Dash", cost: 1, kind: "attack", rarity: "uncommon", icon: "🌧️",
                text: "Deal 7 damage. Gain 1 Wet. Wet cards hit harder.", dmg: 7, wetSelf: 1,
                up: { dmg: 10, text: "Deal 10 damage. Gain 1 Wet." } },
  windowWatch:{ name: "Window Watch", cost: 1, kind: "skill", rarity: "uncommon", icon: "🪟",
                text: "Draw 2 cards. Gain 2 Block for each enemy intending to attack.",
                draw: 2, watchBlock: 2, up: { draw: 3, text: "Draw 3 cards. Gain 2 Block per attacking enemy." } },
  nap:        { name: "Power Nap", cost: 1, kind: "skill", rarity: "uncommon", icon: "💤",
                text: "Heal 5 HP. Exhaust. Twenty minutes, no more.", heal: 5, exhaust: true,
                up: { heal: 8, text: "Heal 8 HP. Exhaust." } },
};

export const STARTER_DECK = [
  "nip", "nip", "nip", "nip", "bark",
  "coatUp", "coatUp", "coatUp", "coatUp", "zoomies",
];

export function makeCard(id, upgraded = false) {
  const base = CARDS[id];
  const card = { id, upgraded, ...base };
  if (upgraded && base.up) Object.assign(card, base.up, { name: base.name + "+" });
  delete card.up;
  return card;
}

export function rewardPool(rng, count = 3) {
  const ids = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== "starter");
  const picked = [];
  while (picked.length < count && ids.length) {
    const roll = rng();
    const want = roll < 0.55 ? "common" : roll < 0.88 ? "uncommon" : "rare";
    const tier = ids.filter((id) => CARDS[id].rarity === want);
    const from = tier.length ? tier : ids;
    const id = from[Math.floor(rng() * from.length)];
    picked.push(id);
    ids.splice(ids.indexOf(id), 1);
  }
  return picked;
}
