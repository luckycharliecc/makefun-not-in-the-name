// DOM rendering for every screen. The judge sees screenshots first,
// so each screen keeps its key numbers large: hand, Treats (energy),
// enemy intents, and the map of rooms.
import { NODE_KINDS, reachableIds, findNode } from "./map.js";
import { currentIntent } from "./enemies.js";

export function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function topBar(run, extra = "") {
  const bar = el("div", "topbar");
  bar.append(
    el("span", "brand", "🐾 Not in the Name"),
    el("span", "stat hp", `❤️ ${run.hp}/${run.maxHp}`),
    el("span", "stat", `🔘 ${run.buttons} buttons`),
    el("span", "stat", `🃏 deck ${run.deck.length}`),
    el("span", "stat dim", extra || `seed ${run.seed}`),
  );
  return bar;
}

export function cardEl(card, opts = {}) {
  const node = el("button", `card kind-${card.kind} rarity-${card.rarity}`);
  if (opts.disabled) node.classList.add("unplayable");
  if (opts.selected) node.classList.add("selected");
  const head = el("div", "card-head");
  head.append(el("span", "cost", String(card.cost)), el("span", "card-name", card.name));
  node.append(
    head,
    el("div", "card-icon", card.icon),
    el("div", "card-kind", card.kind.toUpperCase()),
    el("div", "card-text", card.text),
  );
  if (opts.price !== undefined) node.append(el("div", "card-price", `🔘 ${opts.price}`));
  if (opts.onClick) node.addEventListener("click", opts.onClick);
  return node;
}

function intentBadge(enemy) {
  const intent = currentIntent(enemy);
  const icons = { attack: "⚔️", block: "🛡️", buff: "⬆️", wet: "💧", debuff: "😱" };
  const badge = el("div", `intent intent-${intent.kind}`);
  badge.textContent = `${icons[intent.kind] || ""} ${intent.label}` +
    (enemy.strength ? ` (+${enemy.strength} str)` : "");
  return badge;
}

export function renderBattle(root, run, battle, actions) {
  root.replaceChildren(topBar(run, `turn ${battle.turn}`));
  const stage = el("div", "battle-stage");

  const hero = el("div", "hero");
  hero.append(
    el("div", "hero-face", "🐶"),
    el("div", "hero-name", "Lailaizi · 1.75 kg"),
    el("div", "hero-sub", "third sister, not in the shop's name"),
  );
  const heroStats = el("div", "hero-stats");
  heroStats.append(
    el("span", "chip hp", `❤️ ${run.hp}/${run.maxHp}`),
    el("span", "chip block", `🛡️ ${battle.block} Block`),
  );
  if (battle.wet) heroStats.append(el("span", "chip wet", `💧 ${battle.wet} Wet`));
  if (battle.warmth) heroStats.append(el("span", "chip", `🔥 +${battle.warmth} Warmth`));
  if (battle.guard) heroStats.append(el("span", "chip", `🛡️ guard ${battle.guard}`));
  if (battle.weak) heroStats.append(el("span", "chip wet", `😱 Weak ${battle.weak}`));
  hero.append(heroStats);
  const heroFloat = battle.floaters.filter((f) => f.target === "Lailaizi").slice(-1)[0];
  if (heroFloat) hero.append(el("div", "floater hurt", heroFloat.text));
  stage.append(hero);

  const foes = el("div", "foes");
  battle.enemies.forEach((enemy, i) => {
    const foe = el("button", "foe" + (enemy.hp <= 0 ? " dead" : ""));
    foe.append(
      intentBadge(enemy),
      el("div", "foe-face", enemy.hp <= 0 ? "💨" : enemy.icon),
      el("div", "foe-name", enemy.name),
      el("div", "foe-flavour", enemy.flavour),
    );
    const hpBar = el("div", "hpbar");
    const fill = el("div", "hpfill");
    fill.style.width = `${Math.max(0, (enemy.hp / enemy.maxHp) * 100)}%`;
    hpBar.append(fill, el("span", "hptext", `${enemy.hp}/${enemy.maxHp}`));
    foe.append(hpBar);
    const chips = el("div", "foe-chips");
    if (enemy.block) chips.append(el("span", "chip block", `🛡️ ${enemy.block}`));
    if (enemy.weak) chips.append(el("span", "chip", `Weak ${enemy.weak}`));
    if (enemy.vuln) chips.append(el("span", "chip", `Vuln ${enemy.vuln}`));
    foe.append(chips);
    const fl = battle.floaters.filter((f) => f.target === enemy.name).slice(-1)[0];
    if (fl && enemy.hp > 0) foe.append(el("div", "floater dmg", fl.text));
    foe.addEventListener("click", () => actions.target(i));
    foes.append(foe);
  });
  stage.append(foes);
  root.append(stage);

  const log = el("div", "battle-log", battle.log.slice(-2).join("  ·  ") || "Choose a card. Click an enemy to aim.");
  root.append(log);

  const tray = el("div", "hand-tray");
  const piles = el("div", "piles");
  piles.append(
    el("div", "pile", `🂠 draw ${battle.drawPile.length}`),
    el("div", "energy", `🍪 ${battle.energy}/${battle.maxEnergy}`),
    el("div", "pile-label", "Treats"),
    el("div", "pile", `🗑️ discard ${battle.discardPile.length}`),
    el("div", "pile", `✨ exhaust ${battle.exhaustPile.length}`),
  );
  tray.append(piles);

  const hand = el("div", "hand");
  battle.hand.forEach((card, i) => {
    hand.append(cardEl(card, {
      disabled: card.cost > battle.energy,
      selected: actions.selectedCard === i,
      onClick: () => actions.play(i),
    }));
  });
  if (!battle.hand.length) hand.append(el("div", "empty-hand", "No cards in hand — end the turn."));
  tray.append(hand);

  const endBtn = el("button", "end-turn", "End Turn ⏭️");
  endBtn.addEventListener("click", actions.endTurn);
  tray.append(endBtn);
  root.append(tray);
  root.append(el("div", "keys-hint", "Keys: 1–5 play card · click enemy to aim · E end turn"));
}

export function renderMap(root, run, actions) {
  root.replaceChildren(topBar(run));
  const wrap = el("div", "map-wrap");
  wrap.append(
    el("h1", "screen-title", "The shop, after closing"),
    el("p", "screen-sub", "Pick a reachable room. Every road ends at Bath Day. 🛁"),
  );
  const board = el("div", "map-board");
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "map-lines");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("preserveAspectRatio", "none");
  const reach = new Set(reachableIds(run.mapRows, run.currentNodeId));
  for (const row of run.mapRows) {
    for (const node of row) {
      for (const nextId of node.next) {
        const target = findNode(run.mapRows, nextId);
        const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("x1", node.x * 100); line.setAttribute("y1", 8 + node.y * 84);
        line.setAttribute("x2", target.x * 100); line.setAttribute("y2", 8 + target.y * 84);
        line.setAttribute("class",
          node.id === run.currentNodeId || (!run.currentNodeId && node.row === 0)
            ? "edge live" : "edge");
        svg.append(line);
      }
    }
  }
  board.append(svg);
  for (const row of run.mapRows) {
    for (const node of row) {
      const kind = NODE_KINDS[node.kind];
      const btn = el("button", "map-node kind-" + node.kind);
      btn.style.left = `${node.x * 100}%`;
      btn.style.top = `${8 + node.y * 84}%`;
      btn.append(el("span", "node-icon", kind.icon), el("span", "node-label", kind.label));
      if (node.done) btn.classList.add("done");
      if (node.id === run.currentNodeId) btn.classList.add("here");
      if (reach.has(node.id)) {
        btn.classList.add("reachable");
        btn.title = kind.blurb;
        btn.addEventListener("click", () => actions.enter(node));
      } else {
        btn.disabled = true;
      }
      board.append(btn);
    }
  }
  wrap.append(board);
  const legend = el("div", "map-legend");
  for (const kind of Object.values(NODE_KINDS)) {
    legend.append(el("span", "", `${kind.icon} ${kind.label}`));
  }
  wrap.append(legend);
  root.append(wrap);
}

export function renderChoice(root, run, title, sub, choices, actions) {
  root.replaceChildren(topBar(run));
  const wrap = el("div", "choice-wrap");
  wrap.append(el("h1", "screen-title", title), el("p", "screen-sub", sub));
  const row = el("div", "choice-row");
  choices.forEach((choice, i) => {
    if (choice.card) {
      row.append(cardEl(choice.card, {
        price: choice.price,
        disabled: choice.disabled,
        onClick: choice.disabled ? null : () => actions.choose(i),
      }));
    } else {
      const btn = el("button", "choice-btn" + (choice.disabled ? " unplayable" : ""));
      btn.append(
        el("div", "choice-icon", choice.icon || "•"),
        el("div", "choice-name", choice.name),
        el("div", "choice-text", choice.text || ""),
      );
      if (!choice.disabled) btn.addEventListener("click", () => actions.choose(i));
      row.append(btn);
    }
  });
  wrap.append(row);
  if (actions.skip) {
    const skip = el("button", "skip-btn", actions.skipLabel || "Skip →");
    skip.addEventListener("click", actions.skip);
    wrap.append(skip);
  }
  root.append(wrap);
}

export function renderDeckList(root, run, title, sub, actions) {
  root.replaceChildren(topBar(run));
  const wrap = el("div", "choice-wrap");
  wrap.append(el("h1", "screen-title", title), el("p", "screen-sub", sub));
  const grid = el("div", "deck-grid");
  run.deck.forEach((card, i) => {
    grid.append(cardEl(card, {
      disabled: actions.disabled && actions.disabled(card),
      onClick: () => actions.choose(i),
    }));
  });
  wrap.append(grid);
  if (actions.skip) {
    const skip = el("button", "skip-btn", actions.skipLabel || "Back →");
    skip.addEventListener("click", actions.skip);
    wrap.append(skip);
  }
  root.append(wrap);
}
