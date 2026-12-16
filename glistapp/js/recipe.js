// Recipe import: turns ingredient lines ("1 cup packed light brown sugar") into
// list entries ("Light brown sugar", note "1 cup packed") and matches them to
// your saved items. Pure functions, no DOM, so they can be tested on their own.

// The Cloudflare Worker that reads recipe pages (see worker/recipe-import.js).
// Deployed on Cloudflare as groerylist-recipes. Empty turns link import off.
export const RECIPE_WORKER = "https://groerylist-recipes.steven-michael-erickson.workers.dev/";

export function isLink(text) {
  return /^https?:\/\/\S+$/i.test(text.trim());
}

// Asks the Worker for a recipe page's ingredients.
export async function fetchRecipe(url) {
  if (!RECIPE_WORKER) {
    throw new Error("Importing from a link isn't switched on yet. Copy the ingredient list from the recipe page and paste it here instead.");
  }
  let res;
  try {
    res = await fetch(RECIPE_WORKER + "?url=" + encodeURIComponent(url.trim()));
  } catch (e) {
    throw new Error("Couldn't reach the recipe importer. Check your connection, or paste the ingredient list instead.");
  }
  let body = {};
  try { body = await res.json(); } catch (e) { /* keep the default message */ }
  if (!res.ok || !Array.isArray(body.ingredients)) {
    throw new Error(body.error || "Couldn't read that recipe. Paste the ingredient list instead.");
  }
  return { title: body.title || "", lines: body.ingredients, source: body.source || url };
}

// ---------- reading one ingredient line ----------
const FRACTIONS = { "½": "1/2", "⅓": "1/3", "⅔": "2/3", "¼": "1/4", "¾": "3/4", "⅕": "1/5", "⅖": "2/5", "⅗": "3/5", "⅘": "4/5", "⅙": "1/6", "⅚": "5/6", "⅛": "1/8", "⅜": "3/8", "⅝": "5/8", "⅞": "7/8" };
const NUMBER_WORDS = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, dozen: 12 };
const UNITS = [
  "cups?", "c\\.?", "tablespoons?", "tbsps?\\.?", "tbs\\.?", "tbl\\.?", "T\\.?", "teaspoons?", "tsps?\\.?", "t\\.?",
  "fluid ounces?", "fl\\.? ?oz\\.?", "ounces?", "oz\\.?", "pounds?", "lbs?\\.?", "grams?", "g\\.?", "kilograms?", "kgs?\\.?",
  "milliliters?", "millilitres?", "ml\\.?", "liters?", "litres?", "l\\.?", "pints?", "pts?\\.?", "quarts?", "qts?\\.?", "gallons?", "gal\\.?",
  "cans?", "packages?", "pkgs?\\.?", "packets?", "jars?", "bottles?", "bags?", "boxes", "box", "containers?", "cartons?", "tubs?",
  "sticks?", "pods?", "cloves?", "heads?", "bunch(?:es)?", "sprigs?", "stalks?", "ribs?", "slices?", "pieces?", "fillets?", "filets?",
  "pinch(?:es)?", "dash(?:es)?", "handfuls?", "drops?", "envelopes?", "sheets?", "loaf", "loaves", "ears?", "leaves", "leaf"
];
const UNIT_RE = new RegExp("^(" + UNITS.join("|") + ")(?=\\s|$|,)\\s*(?:of\\s+)?", "i");
const NUM = "(?:\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d*\\.\\d+|\\d+)";
const SIZE_RE = /^(\d+(?:\.\d+)?(?:\s*-\s*|\s+)(?:fl\.? ?oz|oz|ounces?|lbs?|pounds?|g|grams?|ml|liters?|inch(?:es)?|in)\.?)\s+/i;
const QTY_RE = new RegExp("^(" + NUM + "(?:\\s*(?:-|to|or)\\s*" + NUM + ")?)\\s*", "i");
// Words that describe how much or what kind, not what to buy. They move to the note.
const DESCRIBERS = new Set([
  "large", "medium", "small", "extra-large", "jumbo", "big", "heaping", "heaped", "level", "scant", "generous",
  "packed", "firmly", "lightly", "loosely", "fresh", "freshly", "cold", "warm", "hot", "chilled", "frozen", "thawed",
  "softened", "melted", "room-temperature", "chopped", "minced", "diced", "sliced", "grated", "shredded", "crushed",
  "finely", "roughly", "coarsely", "thinly", "thickly", "peeled", "trimmed", "halved", "quartered", "cubed", "rinsed",
  "drained", "boneless", "skinless", "bone-in", "skin-on", "unsalted", "salted", "whole", "uncooked", "cooked", "ripe"
]);
// Prep words: dropped from the name and left out of the note, since they don't change what you buy.
const PREP = new Set([
  "freshly", "finely", "roughly", "coarsely", "thinly", "thickly", "chopped", "minced", "diced", "sliced", "grated",
  "shredded", "crushed", "peeled", "trimmed", "halved", "quartered", "cubed", "rinsed", "drained", "softened", "melted",
  "room-temperature", "cold", "warm", "hot", "chilled", "thawed"
]);
const WATER = /^(?:ice|ice cubes|water|cold water|warm water|hot water|boiling water|ice water|lukewarm water|tap water)$/i;

function toNumber(text) {
  const t = text.trim();
  let m = t.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (m) return +m[1] + m[2] / m[3];
  m = t.match(/^(\d+)\/(\d+)$/);
  if (m) return m[1] / m[2];
  return parseFloat(t);
}

// Splits text at the first comma that isn't inside parentheses.
function splitComma(text) {
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === "(") depth++;
    else if (c === ")") depth = Math.max(0, depth - 1);
    else if (c === "," && depth === 0) return [text.slice(0, i), text.slice(i + 1)];
  }
  return [text, ""];
}

export function capitalize(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

// "1 cup packed light brown sugar" -> { name: "Light brown sugar", note: "1 cup packed", qty: 1 }
// "3 large eggs"                    -> { name: "Eggs", note: "large", qty: 3 }
// "For the glaze:"                  -> { header: "For the glaze" }
export function parseIngredient(line) {
  let text = String(line)
    .replace(/[ \t]+/g, " ")
    .replace(/^[\s▢☐□■●•·*\-–—]+/, "")
    .replace(/^\d{1,2}[.)]\s+(?=[a-z])/i, "")
    .replace(/(\d)\s*([½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])/g, "$1 $2")
    .replace(/[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]/g, (f) => FRACTIONS[f])
    .replace(/⁄/g, "/")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return null;
  if (/:$/.test(text) || /^for (the )?[a-z ]+:?$/i.test(text)) return { header: text.replace(/:$/, "").trim() };

  const note = [];
  let count = null;
  let hasUnit = false;
  let whole = true;

  // How many
  let m = text.match(QTY_RE);
  if (m) {
    const parts = m[1].split(/\s*(?:-|to|or)\s*/i);
    count = toNumber(parts[parts.length - 1]);
    whole = parts.every((p) => Number.isInteger(toNumber(p)));
    note.push(m[1].replace(/\s*-\s*/, " to "));
    text = text.slice(m[0].length);
  } else {
    m = text.match(/^(a|an|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|dozen)\s+/i);
    if (m && text.slice(m[0].length).trim()) {
      count = NUMBER_WORDS[m[1].toLowerCase()];
      if (!/^an?$/i.test(m[1])) note.push(m[1].toLowerCase());
      text = text.slice(m[0].length);
    }
  }
  // "(8 oz)" or "14.5-oz" right after the number, as in "1 (8 oz) package cream cheese"
  m = text.match(/^\(([^)]*)\)\s*/) || text.match(SIZE_RE);
  if (m) {
    note.push(m[0].startsWith("(") ? "(" + m[1].trim() + ")" : m[1].replace(/\s*-\s*/, " "));
    hasUnit = true;
    text = text.slice(m[0].length);
  }
  // The unit, as in cups or cloves
  let unitWord = false;
  m = text.match(UNIT_RE);
  if (m && text.slice(m[0].length).trim()) {
    unitWord = true;
    note.push(m[1]);
    hasUnit = true;
    text = text.slice(m[0].length);
    m = text.match(/^\(([^)]*)\)\s*/);
    if (m) { note.push("(" + m[1].trim() + ")"); text = text.slice(m[0].length); }
  }

  // What it is, and what to do with it (after the comma, not needed for shopping)
  let [name, prep] = splitComma(text);
  const extras = [];
  // Parentheses, including doubled ones like "((or regular paprika))", come out of the name.
  for (let i = 0; i < 3 && /\([^()]*\)/.test(name); i++) {
    name = name.replace(/\(([^()]*)\)/g, (all, inside) => { if (inside.trim()) extras.push(inside.trim()); return " "; });
  }
  name = name.replace(/[()]/g, " ");
  let optional = /\boptional\b/i.test(prep) || extras.some((e) => /optional/i.test(e)) || /\boptional\b/i.test(name);
  name = name
    .replace(/\b(?:to taste|as needed|for serving|for garnish|for greasing|for dusting|optional|or more|plus more|divided)\b.*$/i, "")
    .replace(/^of\s+/i, "")
    .replace(/\s+/g, " ")
    .trim();
  // Leading describers ("large", "packed", "boneless") go to the note.
  const words = name.split(" ");
  const kept = [];
  let leading = true;
  for (const w of words) {
    const bare = w.toLowerCase().replace(/[,.;]$/, "");
    if (leading && DESCRIBERS.has(bare) && words.length - kept.length > 1) { if (!PREP.has(bare)) note.push(bare); continue; }
    leading = false;
    kept.push(w);
  }
  name = kept.join(" ").replace(/[,.;:]+$/, "").trim();
  if (!name) return null;
  if (optional) note.push("optional");

  const qty = count && !hasUnit && whole && count >= 1 && count <= 99 ? Math.round(count) : 1;
  // A plain count ("3 eggs") becomes the quantity, so the note doesn't repeat it.
  if (qty > 1 && !hasUnit && whole && note.length && /^\d/.test(note[0]) && !/ to /.test(note[0])) note.shift();
  if (count === 1 && !hasUnit && note[0] === "1") note.shift();
  if (note[0] === "one") note.shift();
  // "1 (8 to 10 lb) ham" reads better as "8 to 10 lb".
  if (!unitWord && /^(1|one)$/.test(note[0] || "") && /^\(.*\)$/.test(note[1] || "")) { note.shift(); note[0] = note[0].slice(1, -1); }

  return {
    name: capitalize(name),
    note: note.join(" ").replace(/\s+/g, " ").trim(),
    qty,
    skip: WATER.test(name)
  };
}

// One line can be two things to buy: "Salt and freshly ground black pepper".
export function parseLine(line) {
  const p = parseIngredient(line);
  if (!p || p.header) return p ? [p] : [];
  const m = p.name.match(/^(.*\bsalt)\s+(?:and|&)\s+(.*\bpepper)$/i);
  if (!m) return [p];
  return [m[1], m[2]].map((part) => parseIngredient(part.trim())).filter(Boolean)
    .map((x) => ({ ...x, note: joinNotes(p.note, x.note).replace(/ \+ /g, " ") }));
}

// Pasted text: one ingredient per line. Blank lines and links are skipped.
export function parseText(text) {
  return String(text)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !isLink(l))
    .flatMap(parseLine);
}

// ---------- matching to saved items ----------
const IGNORE = new Set(["of", "the", "a", "an", "and", "or", "for", "to", "with", "taste", "optional"]);
function singular(w) {
  if (w.length <= 3) return w;
  if (/ies$/.test(w)) return w.slice(0, -3) + "y";
  if (/(oes|ches|shes|xes|sses)$/.test(w)) return w.slice(0, -2);
  if (/ves$/.test(w)) return w.slice(0, -3) + "f";
  if (/[^su]s$/.test(w)) return w.slice(0, -1);
  return w;
}
export function tokens(name) {
  return String(name).toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/-/g, "")
    .split(/[^a-z0-9]+/)
    .filter((w) => w && !IGNORE.has(w))
    .map(singular);
}

function score(ing, item) {
  if (!ing.length || !item.length) return 0;
  const I = new Set(ing);
  const T = new Set(item);
  const tInI = [...T].every((w) => I.has(w));
  const iInT = [...I].every((w) => T.has(w));
  if (tInI && iInT) return 100;
  if (tInI) return 70 + 5 * T.size - (I.size - T.size);
  if (iInT) return 60 + 5 * I.size - 3 * (T.size - I.size);
  // Same main word ("ground cloves" and "garlic cloves"): offer it, don't pick it.
  if (ing[ing.length - 1] === item[item.length - 1]) return 30 + [...I].filter((w) => T.has(w)).length;
  return 0;
}

export const AUTO_MATCH = 55;

// Saved items that could be this ingredient, best first: [{ id, score }].
export function matchItems(name, items, limit = 4) {
  const ing = tokens(name);
  const out = [];
  for (const [id, it] of Object.entries(items)) {
    const s = score(ing, tokens(it.name));
    if (s > 0) out.push({ id, score: s, uses: it.uses || 0, len: it.name.length });
  }
  out.sort((a, b) => b.score - a.score || b.uses - a.uses || a.len - b.len);
  return out.slice(0, limit).map(({ id, score: s }) => ({ id, score: s }));
}

// Joins notes without repeating one: "1 cup" + "2 tbsp" -> "1 cup + 2 tbsp".
export function joinNotes(...notes) {
  const seen = [];
  for (const n of notes) {
    for (const part of String(n || "").split(" + ")) {
      const p = part.trim();
      if (p && !seen.some((s) => s.toLowerCase() === p.toLowerCase())) seen.push(p);
    }
  }
  return seen.join(" + ");
}
