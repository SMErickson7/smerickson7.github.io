// Takes a list sent by another app on this site (the Fitness coach's planned meals).
//
// The other app leaves it in this browser as "glist-import" = { from, t, items: [{ name, qty, note }] } and opens this one.
// Nothing is added until you say so. This file has no screen code, so it can be tested on its own.

const KEY = "glist-import";
const MAX_AGE = 24 * 60 * 60 * 1000;

export function readImport() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    if (!v || !Array.isArray(v.items) || !(Date.now() - v.t < MAX_AGE)) return null;
    const items = v.items
      .map((i) => ({ name: String(i.name || "").trim().slice(0, 60), qty: Math.min(99, Math.max(1, Math.round(i.qty) || 1)), note: String(i.note || "").slice(0, 120) }))
      .filter((i) => i.name).slice(0, 100);
    return items.length ? { from: String(v.from || "another app").slice(0, 40), items } : null;
  } catch (e) { return null; }
}
export function clearImport() {
  try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
}

// "Bananas" and "banana" are the same item; "Chicken" and "Chicken stock" are not.
const plain = (s) => s.toLowerCase().trim().replace(/ies$/, "y").replace(/(ch|sh|x|o)es$/, "$1").replace(/s$/, "");

// Matches each sent item to a saved one: [{ name, qty, note, id (null when it's new), on (already on the list) }]
export function matchImport(items, S) {
  const byName = {};
  for (const [id, it] of Object.entries(S.items)) byName[plain(it.name)] ??= id;
  return items.map((i) => {
    const id = byName[plain(i.name)] || null;
    return { ...i, id, name: id ? S.items[id].name : i.name, on: !!(id && S.list[id] && !S.list[id].done) };
  });
}

// The changes that add the picked items. Sending the same list twice doesn't double anything,
// and a note you wrote yourself stays.
export function importChanges(picked, S, newId) {
  const changes = {}, fresh = [];
  let walk = Math.max(0, ...Object.values(S.items).map((it) => it.walk ?? 0).filter((w) => w < 1e12));
  for (const i of picked) {
    if (i.on) {
      const e = S.list[i.id];
      if (i.qty > (e.qty || 1)) changes[`list/${i.id}/qty`] = i.qty;
      if (i.note && !e.note) changes[`list/${i.id}/note`] = i.note;
      continue;
    }
    const id = i.id || newId("x");
    if (i.id) changes[`items/${id}/uses`] = (S.items[id].uses || 0) + 1;
    else {
      changes[`items/${id}`] = { name: i.name, aisle: null, pos: 0, walk: (walk += 10), qty: 1, uses: 1 };
      fresh.push(id);
    }
    changes[`list/${id}`] = { qty: i.qty, done: false, t: Date.now(), ...(i.note ? { note: i.note } : {}) };
  }
  return { changes, fresh };
}
