// Enemies are the household terrors of a very small dog. Each has an
// intent cycle the player can read one turn ahead — planning against
// the shown intent is the whole game.
export const ENEMIES = {
  vacuum: {
    name: "Vacuum Cleaner", icon: "🌀", hp: 34, tier: "normal",
    flavour: "It eats dust, socks, and courage.",
    intents: [
      { kind: "attack", amt: 7, label: "Suck 7" },
      { kind: "attack", amt: 5, hits: 2, label: "Rattle 5×2" },
      { kind: "buff", amt: 2, label: "Turbo +2" },
    ],
  },
  puddle: {
    name: "Rain Puddle", icon: "🌧️", hp: 26, tier: "normal",
    flavour: "Deeper than it looks. It always is.",
    intents: [
      { kind: "wet", amt: 2, label: "Splash: 2 Wet" },
      { kind: "attack", amt: 6, label: "Cold feet 6" },
      { kind: "attack", amt: 9, label: "Soak 9" },
    ],
  },
  deliveryBox: {
    name: "Delivery Box", icon: "📦", hp: 40, tier: "normal",
    flavour: "Something inside is definitely moving.",
    intents: [
      { kind: "block", amt: 8, label: "Tape shut: 8 Block" },
      { kind: "attack", amt: 8, label: "Topple 8" },
      { kind: "attack", amt: 6, label: "Rustle 6" },
    ],
  },
  doorbell: {
    name: "Doorbell", icon: "🔔", hp: 28, tier: "normal",
    flavour: "DING DONG. Nobody is there. Again.",
    intents: [
      { kind: "attack", amt: 4, hits: 3, label: "Ding 4×3" },
      { kind: "debuff", label: "Startle: 1 Weak on you" },
      { kind: "attack", amt: 10, label: "DONG 10" },
    ],
  },
  groomer: {
    name: "Groomer's Clippers", icon: "✂️", hp: 58, tier: "elite",
    flavour: "They know what a Maltese coat costs to keep.",
    intents: [
      { kind: "attack", amt: 9, label: "Snip 9" },
      { kind: "attack", amt: 6, hits: 2, label: "Trim 6×2" },
      { kind: "buff", amt: 3, label: "Sharpen +3" },
      { kind: "attack", amt: 14, label: "The Summer Cut 14" },
    ],
  },
  thunder: {
    name: "Thunderstorm", icon: "⛈️", hp: 64, tier: "elite",
    flavour: "The sky is barking back.",
    intents: [
      { kind: "wet", amt: 3, label: "Downpour: 3 Wet" },
      { kind: "attack", amt: 12, label: "Crack 12" },
      { kind: "attack", amt: 7, hits: 2, label: "Rumble 7×2" },
    ],
  },
  bathDay: {
    name: "BATH DAY", icon: "🛁", hp: 120, tier: "boss",
    flavour: "Warm water. Shampoo. The betrayal is scheduled.",
    intents: [
      { kind: "wet", amt: 3, label: "Fill the tub: 3 Wet" },
      { kind: "attack", amt: 11, label: "Scrub 11" },
      { kind: "attack", amt: 7, hits: 3, label: "Bubbles 7×3" },
      { kind: "buff", amt: 3, label: "More shampoo +3" },
      { kind: "attack", amt: 18, label: "THE RINSE 18" },
    ],
  },
};

export function spawnEnemy(id, rng, floorScale = 0) {
  const base = ENEMIES[id];
  const hp = base.hp + floorScale + Math.floor(rng() * 5);
  return {
    id, name: base.name, icon: base.icon, flavour: base.flavour, tier: base.tier,
    hp, maxHp: hp, block: 0, strength: 0, weak: 0, vuln: 0,
    intentIndex: Math.floor(rng() * base.intents.length),
    intents: base.intents,
  };
}

export function currentIntent(enemy) {
  return enemy.intents[enemy.intentIndex % enemy.intents.length];
}

export const NORMAL_FIGHTS = [
  ["vacuum"], ["puddle"], ["deliveryBox"], ["doorbell"],
  ["puddle", "doorbell"], ["vacuum", "puddle"], ["deliveryBox", "doorbell"],
];
export const ELITE_FIGHTS = [["groomer"], ["thunder"]];
