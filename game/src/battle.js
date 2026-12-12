// Battle state and rules. Pure logic, no DOM: render.js draws what
// this file decides, and the demo states in main.js drive it directly.
import { makeCard } from "./cards.js";
import { spawnEnemy, currentIntent } from "./enemies.js";

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(rng, arr) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function newRun(seed) {
  const rng = mulberry32(seed);
  return {
    seed, rng,
    hp: 42, maxHp: 42, buttons: 60,
    deck: [], // filled by main.js from the starter deck
    mapRows: null, currentNodeId: null, visited: [],
    battlesWon: 0, cardsPlayed: 0, screen: "intro",
  };
}

export function startBattle(run, enemyIds, floorScale = 0) {
  const battle = {
    enemies: enemyIds.map((id) => spawnEnemy(id, run.rng, floorScale)),
    drawPile: shuffle(run.rng, run.deck.map((c) => makeCard(c.id, c.upgraded))),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 3, maxEnergy: 3, block: 0, wet: 0, weak: 0,
    warmth: 0, guard: 0, soften: 0, turn: 1,
    playedAttackThisTurn: false, log: [], floaters: [], over: false, won: false,
  };
  drawCards(run, battle, 5);
  return battle;
}

export function drawCards(run, battle, count) {
  for (let i = 0; i < count; i++) {
    if (!battle.drawPile.length) {
      if (!battle.discardPile.length) return;
      battle.drawPile = shuffle(run.rng, battle.discardPile);
      battle.discardPile = [];
      battle.log.push("Discard shuffled back into the deck.");
    }
    battle.hand.push(battle.drawPile.pop());
  }
}

function damageEnemy(run, battle, enemy, raw) {
  let amount = raw + battle.warmth;
  if (enemy.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  battle.floaters.push({ target: enemy.name, text: `-${dealt}`, kind: "dmg" });
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    battle.log.push(`${enemy.name} is defeated.`);
  }
  return dealt;
}

export function livingEnemies(battle) {
  return battle.enemies.filter((e) => e.hp > 0);
}

export function playCard(run, battle, handIndex, targetIndex = 0) {
  const card = battle.hand[handIndex];
  if (!card || battle.over) return { ok: false, why: "no card" };
  if (card.cost > battle.energy) return { ok: false, why: "not enough Treats" };
  const living = livingEnemies(battle);
  let target = battle.enemies[targetIndex];
  if (!target || target.hp <= 0) target = living[0];

  battle.energy -= card.cost;
  battle.hand.splice(handIndex, 1);
  run.cardsPlayed++;
  if (card.kind === "attack") battle.playedAttackThisTurn = true;
  battle.log.push(`Played ${card.name}.`);

  if (card.block) battle.block += card.block;
  if (card.energy) battle.energy += card.energy;
  if (card.heal) run.hp = Math.min(run.maxHp, run.hp + card.heal);
  if (card.wetSelf) battle.wet += card.wetSelf;
  if (card.soften) battle.soften += card.soften;
  if (card.power === "guard") battle.guard += card.powerAmt;
  if (card.power === "warmth") battle.warmth += card.powerAmt;

  const targets = card.all ? living : target ? [target] : [];
  if (card.sequence && target) {
    for (const hit of card.sequence) if (target.hp > 0) damageEnemy(run, battle, target, hit);
  } else if (card.dmg) {
    for (const enemy of targets) {
      const hits = card.hits || 1;
      for (let h = 0; h < hits && enemy.hp > 0; h++) {
        let dmg = card.dmg;
        if (card.ankle && currentIntent(enemy).kind === "attack") dmg = card.ankle;
        if (card.shakeWet) dmg += battle.wet * 2;
        damageEnemy(run, battle, enemy, dmg);
      }
      if (card.weak) enemy.weak += card.weak;
      if (card.vuln) enemy.vuln += card.vuln;
    }
  }
  if (card.shakeWet) battle.wet = 0;
  if (card.draw) drawCards(run, battle, card.draw);
  if (card.wagDraw && battle.playedAttackThisTurn) drawCards(run, battle, 1);
  if (card.watchBlock) {
    const attackers = livingEnemies(battle).filter(
      (e) => currentIntent(e).kind === "attack"
    ).length;
    battle.block += card.watchBlock * attackers;
  }
  if (card.discardRandom && battle.hand.length) {
    const idx = Math.floor(run.rng() * battle.hand.length);
    const [gone] = battle.hand.splice(idx, 1);
    battle.discardPile.push(gone);
    battle.log.push(`Zoomies discarded ${gone.name}.`);
  }

  if (card.exhaust) battle.exhaustPile.push(card);
  else battle.discardPile.push(card);

  if (!livingEnemies(battle).length) {
    battle.over = true; battle.won = true;
  }
  return { ok: true, card };
}

export function endTurn(run, battle) {
  if (battle.over) return;
  if (battle.guard) battle.block += battle.guard;
  battle.discardPile.push(...battle.hand);
  battle.hand = [];

  for (const enemy of livingEnemies(battle)) {
    const intent = currentIntent(enemy);
    enemy.block = 0;
    if (intent.kind === "attack") {
      let perHit = intent.amt + enemy.strength;
      if (enemy.weak > 0) perHit = Math.floor(perHit * 0.75);
      perHit = Math.max(0, perHit - battle.soften);
      const hits = intent.hits || 1;
      for (let h = 0; h < hits; h++) {
        const blocked = Math.min(battle.block, perHit);
        battle.block -= blocked;
        const dealt = perHit - blocked;
        run.hp -= dealt;
        battle.floaters.push({ target: "Lailaizi", text: `-${dealt}`, kind: "hurt" });
      }
      battle.log.push(`${enemy.name} hits for ${perHit}×${hits}.`);
    } else if (intent.kind === "block") {
      enemy.block += intent.amt;
      battle.log.push(`${enemy.name} gains ${intent.amt} Block.`);
    } else if (intent.kind === "buff") {
      enemy.strength += intent.amt;
      battle.log.push(`${enemy.name} grows stronger (+${intent.amt}).`);
    } else if (intent.kind === "wet") {
      battle.wet += intent.amt;
      battle.log.push(`Lailaizi is soaked: +${intent.amt} Wet.`);
    } else if (intent.kind === "debuff") {
      battle.weak += 1;
      battle.log.push("Lailaizi is startled (Weak).");
    }
    if (enemy.weak > 0) enemy.weak--;
    if (enemy.vuln > 0) enemy.vuln--;
    enemy.intentIndex++;
  }

  // Wet chills at end of turn unless shaken dry.
  if (battle.wet >= 4) {
    run.hp -= 2;
    battle.log.push("Soaked through: Wet chills for 2.");
  }
  if (battle.weak > 0) battle.weak--;

  if (run.hp <= 0) {
    run.hp = 0; battle.over = true; battle.won = false;
    return;
  }
  battle.turn++;
  battle.energy = battle.maxEnergy;
  battle.block = 0;
  battle.soften = 0;
  battle.playedAttackThisTurn = false;
  drawCards(run, battle, 5);
}
