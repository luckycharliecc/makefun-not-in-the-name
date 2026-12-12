// The run map: seven rows of rooms climbing the pet shop, from the
// stockroom floor to Bath Day at the top. Paths branch; the player
// picks a route and lives with it.
export const NODE_KINDS = {
  battle: { icon: "⚔️", label: "Fight", blurb: "A household terror. Win a card." },
  elite:  { icon: "💀", label: "Elite", blurb: "Harder fight, rarer card, more buttons." },
  rest:   { icon: "🛋️", label: "Sofa", blurb: "Heal 12, or upgrade a card." },
  shop:   { icon: "🧺", label: "Treat Basket", blurb: "Spend buttons on cards, or remove one." },
  event:  { icon: "❓", label: "Curious Corner", blurb: "Something smells interesting." },
  boss:   { icon: "🛁", label: "BATH DAY", blurb: "The run ends here, one way or another." },
};

export function generateMap(rng) {
  const rows = [];
  const rowKinds = [
    ["battle", "battle", "battle"],
    ["battle", "event", "battle"],
    ["elite", "battle", "shop"],
    ["rest", "battle", "event"],
    ["battle", "elite", "rest"],
    ["shop", "rest", "battle"],
    ["boss"],
  ];
  rowKinds.forEach((kinds, r) => {
    const shuffled = [...kinds].sort(() => rng() - 0.5);
    rows.push(shuffled.map((kind, c) => ({
      id: `r${r}c${c}`, row: r, col: c, kind,
      x: kinds.length === 1 ? 0.5 : 0.18 + (c * 0.64) / (kinds.length - 1),
      y: 1 - r / (rowKinds.length - 1),
      next: [], done: false,
    })));
  });
  for (let r = 0; r < rows.length - 1; r++) {
    for (const node of rows[r]) {
      const targets = rows[r + 1].filter(
        (t) => t.col === node.col || Math.abs(t.x - node.x) < 0.45
      );
      node.next = [...new Set(targets.map((t) => t.id))];
      if (!node.next.length) node.next = [rows[r + 1][0].id];
    }
    // every room above must be reachable from somewhere below
    for (const target of rows[r + 1]) {
      if (!rows[r].some((n) => n.next.includes(target.id))) {
        const nearest = [...rows[r]].sort(
          (a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x)
        )[0];
        nearest.next.push(target.id);
      }
    }
  }
  return rows;
}

export function findNode(rows, id) {
  for (const row of rows) for (const node of row) if (node.id === id) return node;
  return null;
}

export function reachableIds(rows, currentId) {
  if (!currentId) return rows[0].map((n) => n.id);
  const current = findNode(rows, currentId);
  return current ? current.next : [];
}
