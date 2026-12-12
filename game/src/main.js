// Not in the Name — a roguelike deckbuilder about the smallest sister.
// Run flow: intro → map of rooms → battles with readable intents →
// card rewards, sofa, treat basket, curious corners → Bath Day boss.
import { CARDS, STARTER_DECK, makeCard, rewardPool } from "./cards.js";
import { NORMAL_FIGHTS, ELITE_FIGHTS } from "./enemies.js";
import { generateMap } from "./map.js";
import { newRun, startBattle, playCard, endTurn, livingEnemies } from "./battle.js";
import { el, topBar, renderBattle, renderMap, renderChoice, renderDeckList } from "./render.js";
import { sfx } from "./audio.js";

const root = document.getElementById("app");
const params = new URLSearchParams(location.search);
let run = null;
let battle = null;
let selectedCard = -1;
let pendingNode = null;
let rewardChoices = [];
let shopStock = [];

function freshRun(seed) {
  run = newRun(seed);
  run.deck = STARTER_DECK.map((id) => makeCard(id));
  run.mapRows = generateMap(run.rng);
  battle = null;
  selectedCard = -1;
  pendingNode = null;
}

function showIntro() {
  run.screen = "intro";
  root.replaceChildren(topBar(run));
  const wrap = el("div", "intro-wrap");
  wrap.append(
    el("div", "intro-face", "🐶🧥"),
    el("h1", "game-title", "Not in the Name"),
    el("p", "intro-line",
      "The shop is called 米球的店 — Mili and Qiuqiu, 9 jin and 7 jin. " +
      "Lailaizi, 1.75 kg of Maltese, arrived after the sign was painted."),
    el("p", "intro-line",
      "Tonight she climbs the shop room by room, coat cards in paw, " +
      "past the vacuum and the thunderstorm, to face Bath Day — " +
      "and earn the third name on the sign."),
    el("p", "intro-rules",
      "🃏 Play cards with 🍪 Treats · read enemy intents ⚔️ · " +
      "choose your road on the map · draft a deck that is yours"),
  );
  const start = el("button", "big-btn", "Start the run 🐾");
  start.addEventListener("click", () => { sfx.click(); showMap(); });
  wrap.append(start);
  root.append(wrap);
}

function showMap() {
  run.screen = "map";
  renderMap(root, run, { enter: enterNode });
}

function enterNode(node) {
  pendingNode = node;
  node.done = true;
  run.currentNodeId = node.id;
  run.visited.push(node.id);
  sfx.click();
  const row = node.row;
  if (node.kind === "battle" || node.kind === "elite" || node.kind === "boss") {
    const fights = node.kind === "boss" ? [["bathDay"]]
      : node.kind === "elite" ? ELITE_FIGHTS : NORMAL_FIGHTS;
    const ids = fights[Math.floor(run.rng() * fights.length)];
    battle = startBattle(run, ids, node.kind === "battle" ? row * 2 : 0);
    run.screen = "battle";
    drawBattle();
  } else if (node.kind === "rest") {
    showRest();
  } else if (node.kind === "shop") {
    shopStock = rewardPool(run.rng, 3).map((id) => ({
      id, price: CARDS[id].rarity === "rare" ? 110 : CARDS[id].rarity === "uncommon" ? 75 : 45,
    }));
    showShop();
  } else {
    showEvent();
  }
}

function drawBattle() {
  renderBattle(root, run, battle, {
    selectedCard,
    play: (i) => {
      const card = battle.hand[i];
      if (!card) return;
      if (card.cost > battle.energy) { sfx.hurt(); return; }
      // Attacks aim at the first living enemy unless a foe was clicked
      // while this card was selected; selecting first feels deliberate.
      if (selectedCard === i || livingEnemies(battle).length === 1 || card.all || card.kind !== "attack") {
        doPlay(i, 0);
      } else {
        selectedCard = i;
        sfx.click();
        drawBattle();
      }
    },
    target: (enemyIndex) => {
      if (selectedCard >= 0) doPlay(selectedCard, enemyIndex);
    },
    endTurn: () => {
      const hpBefore = run.hp;
      endTurn(run, battle);
      selectedCard = -1;
      if (run.hp < hpBefore) sfx.hurt(); else sfx.block();
      afterBattleAction();
    },
  });
}

function doPlay(handIndex, targetIndex) {
  const card = battle.hand[handIndex];
  const result = playCard(run, battle, handIndex, targetIndex);
  selectedCard = -1;
  if (result.ok) {
    if (card.kind === "attack") sfx.hit();
    else if (card.shakeWet) sfx.splash();
    else sfx.card();
  }
  afterBattleAction();
}

function afterBattleAction() {
  if (battle.over && battle.won) {
    run.battlesWon++;
    sfx.win();
    if (pendingNode && pendingNode.kind === "boss") return showVictory();
    const elite = pendingNode && pendingNode.kind === "elite";
    run.buttons += elite ? 45 : 22 + Math.floor(run.rng() * 12);
    rewardChoices = rewardPool(run.rng, 3);
    if (elite) rewardChoices = rewardChoices.map((id) =>
      CARDS[id].rarity === "common" ? rewardPool(run.rng, 1)[0] : id);
    showReward();
  } else if (battle.over && !battle.won) {
    sfx.lose();
    showGameOver();
  } else {
    drawBattle();
  }
}

function showReward() {
  run.screen = "reward";
  renderChoice(root, run,
    "Victory! Choose a card 🃏",
    `Buttons earned. Your deck is ${run.deck.length} cards — draft what the road ahead needs.`,
    rewardChoices.map((id) => ({ card: makeCard(id) })),
    {
      choose: (i) => {
        run.deck.push(makeCard(rewardChoices[i]));
        sfx.card();
        showMap();
      },
      skip: () => showMap(),
      skipLabel: "Skip the card →",
    });
}

function showRest() {
  run.screen = "rest";
  renderChoice(root, run, "The Sofa 🛋️",
    "Forbidden furniture, warmest spot in the shop. Choose one.",
    [
      { icon: "❤️", name: "Curl up: heal 12", text: `HP ${run.hp}/${run.maxHp} → ${Math.min(run.maxHp, run.hp + 12)}` },
      { icon: "⬆️", name: "Tailor a card", text: "Upgrade one card in your deck (+)." },
    ],
    {
      choose: (i) => {
        if (i === 0) { run.hp = Math.min(run.maxHp, run.hp + 12); sfx.win(); showMap(); }
        else showUpgrade();
      },
    });
}

function showUpgrade() {
  renderDeckList(root, run, "Tailor which card? ✂️",
    "Upgraded cards keep their name and gain a +.",
    {
      disabled: (card) => card.upgraded,
      choose: (i) => {
        if (run.deck[i].upgraded) return;
        run.deck[i] = makeCard(run.deck[i].id, true);
        sfx.card();
        showMap();
      },
      skip: () => showMap(), skipLabel: "Never mind →",
    });
}

function showShop() {
  run.screen = "shop";
  const choices = shopStock.map((item) => ({
    card: makeCard(item.id), price: item.price, disabled: run.buttons < item.price,
  }));
  choices.push({
    icon: "🧹", name: "Remove a card — 🔘 50",
    text: "Thin the deck. A small dog carries only what she needs.",
    disabled: run.buttons < 50 || run.deck.length <= 5,
  });
  renderChoice(root, run, "Treat Basket 🧺",
    `You have 🔘 ${run.buttons} buttons. Prices are honest; the basket is not.`,
    choices,
    {
      choose: (i) => {
        if (i < shopStock.length) {
          const item = shopStock[i];
          if (run.buttons < item.price) return;
          run.buttons -= item.price;
          run.deck.push(makeCard(item.id));
          shopStock.splice(i, 1);
          sfx.card();
          showShop();
        } else {
          showRemove();
        }
      },
      skip: () => showMap(), skipLabel: "Leave the basket →",
    });
}

function showRemove() {
  renderDeckList(root, run, "Remove which card? 🧹", "Costs 🔘 50 buttons.",
    {
      choose: (i) => {
        if (run.buttons < 50) return;
        run.buttons -= 50;
        run.deck.splice(i, 1);
        sfx.click();
        showShop();
      },
      skip: () => showShop(), skipLabel: "Keep them all →",
    });
}

const EVENTS = [
  {
    title: "A coat in your size 👗",
    sub: "On the lowest rail: a 3.5 jin coat, exactly your size. Someone ordered it on purpose.",
    choices: [
      { icon: "🧥", name: "Wear it", text: "Gain Big Sister's Coat+ and heal 4." },
      { icon: "🔘", name: "Sell it back", text: "Gain 40 buttons." },
    ],
    apply: (i) => {
      if (i === 0) { run.deck.push(makeCard("bigCoat", true)); run.hp = Math.min(run.maxHp, run.hp + 4); }
      else run.buttons += 40;
    },
  },
  {
    title: "The treat jar is open 🍪",
    sub: "Lid off, nobody watching, crumbs already on your chin.",
    choices: [
      { icon: "🍪", name: "Eat well", text: "Heal 8 HP." },
      { icon: "🃏", name: "Pocket some", text: "Add Treat Pocket+ to your deck." },
    ],
    apply: (i) => {
      if (i === 0) run.hp = Math.min(run.maxHp, run.hp + 8);
      else run.deck.push(makeCard("treatPocket", true));
    },
  },
  {
    title: "A black-gold card glints 🖤",
    sub: "Numbered 002 of only 3. The drawer was not locked. It is now.",
    choices: [
      { icon: "🖤", name: "Take it", text: "Add Black-Gold Card 001 to your deck. Lose 3 HP to guilt." },
      { icon: "🐾", name: "Leave it", text: "Gain 25 buttons for being good." },
    ],
    apply: (i) => {
      if (i === 0) { run.deck.push(makeCard("blackGold")); run.hp = Math.max(1, run.hp - 3); }
      else run.buttons += 25;
    },
  },
];

function showEvent() {
  run.screen = "event";
  const event = EVENTS[Math.floor(run.rng() * EVENTS.length)];
  renderChoice(root, run, event.title, event.sub, event.choices, {
    choose: (i) => { event.apply(i); sfx.card(); showMap(); },
  });
}

function endScreen(title, lines) {
  root.replaceChildren(topBar(run));
  const wrap = el("div", "intro-wrap");
  wrap.append(el("h1", "game-title", title));
  for (const line of lines) wrap.append(el("p", "intro-line", line));
  wrap.append(el("p", "intro-rules",
    `Battles won ${run.battlesWon} · cards played ${run.cardsPlayed} · ` +
    `deck ${run.deck.length} · rooms visited ${run.visited.length} · seed ${run.seed}`));
  const again = el("button", "big-btn", "Run it again 🐾");
  again.addEventListener("click", () => {
    freshRun(Math.floor(Math.random() * 1e9));
    showIntro();
  });
  wrap.append(again);
  root.append(wrap);
}

function showVictory() {
  run.screen = "victory";
  endScreen("🪧 The sign has three names", [
    "Bath Day is survived, the coat is dry, and the painter is booked for Thursday.",
    "米球的店 — and underneath, in gold: 莱莱子. Not in the name no longer.",
  ]);
}

function showGameOver() {
  run.screen = "gameover";
  endScreen("💤 Under the sofa", [
    "A 1.75 kg dog knows when to hide. The run ends; the sign keeps two names — this time.",
    "Draft more Block, read the intents, and shake dry before the Wet chills.",
  ]);
}

document.addEventListener("keydown", (event) => {
  if (!run || run.screen !== "battle" || !battle || battle.over) return;
  if (event.key >= "1" && event.key <= "9") {
    const i = Number(event.key) - 1;
    if (battle.hand[i] && battle.hand[i].cost <= battle.energy) doPlay(i, 0);
  } else if (event.key.toLowerCase() === "e") {
    endTurn(run, battle);
    selectedCard = -1;
    afterBattleAction();
  }
});

// Demo states for screenshots: real game states, reached by playing
// the same code paths a player would, then frozen for the camera.
function demoState(name) {
  freshRun(20261212);
  if (name === "map") {
    run.currentNodeId = run.mapRows[1][1].id;
    run.mapRows[0][1].done = true;
    run.mapRows[1][1].done = true;
    run.deck.push(makeCard("bigCoat"), makeCard("ankleBite"));
    showMap();
  } else if (name === "reward") {
    run.deck.push(makeCard("squeaky"));
    rewardChoices = ["threeSizes", "guardStance", "blackGold"];
    pendingNode = { kind: "elite" };
    showReward();
  } else if (name === "boss") {
    run.deck.push(makeCard("bigCoat", true), makeCard("nameOnSign"), makeCard("warmLap"));
    pendingNode = { kind: "boss", row: 6 };
    battle = startBattle(run, ["bathDay"], 0);
    battle.hand = ["threeSizes", "bigCoat", "shakeDry", "treatPocket", "bark"]
      .map((id, i) => makeCard(id, i === 1));
    battle.enemies[0].hp = 84;
    battle.enemies[0].intentIndex = 4; // THE RINSE 18
    battle.block = 9; battle.wet = 3; battle.warmth = 2;
    run.hp = 31;
    run.screen = "battle";
    drawBattle();
  } else {
    // battle: mid-fight against vacuum + puddle, hand full of choices
    run.deck.push(makeCard("squeaky"), makeCard("rollOver"));
    pendingNode = { kind: "battle", row: 1 };
    battle = startBattle(run, ["vacuum", "puddle"], 2);
    battle.hand = ["squeaky", "coatUp", "zoomies", "nip", "rollOver"].map((id) => makeCard(id));
    battle.enemies[0].hp = 21;
    battle.enemies[1].hp = 18;
    battle.enemies[1].vuln = 1;
    battle.block = 6; battle.wet = 2;
    run.hp = 36;
    run.screen = "battle";
    drawBattle();
  }
}

const demo = params.get("demo");
if (demo) demoState(demo);
else {
  freshRun(Math.floor(Math.random() * 1e9));
  showIntro();
}
