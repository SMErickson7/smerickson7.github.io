// Turns a spoken sentence into planned meals: which foods, how much, which meal, which days.
//
// It runs on the phone against the food list, so nothing here leaves the device. It never saves anything either:
// the screen shows what it understood, and foods it doesn't know come back as { unknown } for you to fill in.
//
// understand(text, ctx) => [{ slot, days: [date], items: [item] }]
// item = { id, name, s, c, q, heard, lb? } or { unknown: true, name }.  lb = ounces bought, to split over the days.
import { FOODS } from "./foods.js";

// Other ways people say the foods in foods.js. Several ids means the words stand for several foods.
const SAY = {
  "carb-wrap": "carb balance wrap|carb balance whole wheat wrap|carb balance wheat wrap|carb balance tortilla|carb balance whole wheat tortilla|carb balance wheat tortilla|carb balance|low carb wrap|low carb tortilla|whole wheat wrap|wheat wrap|wrap",
  "deli-turkey carb-wrap": "turkey wrap", "deli-ham carb-wrap": "ham wrap",
  "deli-turkey": "turkey|turkey breast|sliced turkey|lunch meat|cold cut", "deli-ham": "ham|sliced ham",
  "english-muffin peanut-butter": "english muffin with peanut butter|peanut butter english muffin",
  "peanut-butter": "pb", "pbj": "peanut butter and jelly sandwich|peanut butter and jelly|pb and j|pbj|pb&j|peanut butter jelly sandwich",
  "jam": "jelly", "toast": "toast|wheat bread|wheat toast|slice of toast", "waffle": "waffle|eggo",
  "yogurt-cup": "yogurt|yogurt cup|fruit yogurt", "yogurt-light": "light yogurt|light greek yogurt", "yogurt-noosa": "noosa", "yogurt-greek": "greek yogurt|plain greek yogurt|plain yogurt",
  "cereal": "cereal|bowl of cereal", "oatmeal": "oatmeal|oats", "egg": "egg|hard boiled egg|scrambled egg|fried egg", "muffin": "muffin|blueberry muffin",
  "breakfast-sandwich": "breakfast sandwich|egg and cheese sandwich|egg sandwich|bacon egg and cheese",
  "berries": "berry|mixed berry|frozen berry", "clementine": "clementine|mandarin|tangerine",
  "turkey-sandwich": "turkey sandwich|turkey and cheese sandwich|turkey and cheese", "ham-sandwich": "ham sandwich|ham and cheese sandwich|ham and cheese",
  "tuna": "tuna|can of tuna|tuna fish", "mayo": "mayo|mayonnaise", "soup": "soup|chicken noodle soup|tomato soup", "side-salad": "salad|side salad|garden salad|green salad",
  "chicken-salad": "caesar salad|chicken caesar salad|chicken caesar", "burrito-bowl": "burrito bowl|burrito", "sub": "sub|sub sandwich", "wrap": "chicken wrap",
  "roll": "roll|dinner roll", "pita": "pita", "tortilla": "tortilla", "cheese-slice": "cheese|american cheese|slice of cheese|swiss cheese|provolone|cheddar cheese", "cheddar": "shredded cheese|cheddar",
  "chicken-breast": "chicken|chicken breast|grilled chicken", "chicken-thigh": "chicken thigh", "rotisserie": "rotisserie chicken", "pulled-pork": "pulled pork", "pork-loin": "pork|pork loin|pork tenderloin",
  "white-fish": "fish|cod|haddock|tilapia|white fish", "hot-dog": "hot dog", "burger": "burger|hamburger|cheeseburger", "pasta": "pasta|spaghetti|noodle", "tomato-sauce": "marinara|marinara sauce|pasta sauce|spaghetti sauce",
  "filled-pasta": "ravioli|tortellini", "mac-cheese": "mac and cheese|mac n cheese|macaroni and cheese", "potato": "potato|baked potato|white potato", "sweet-potato": "sweet potato|yam",
  "fries": "fry|french fry|sweet potato fry", "beans": "bean|black bean|kidney bean|baked bean|pinto bean", "broccoli": "broccoli", "mixed-veg": "vegetable|veggie|mixed vegetable|mixed veggie|medley|vegetable medley|veggie medley",
  "carrots": "carrot|baby carrot", "pizza": "pizza|cheese pizza|pepperoni pizza", "chinese": "chinese|chinese food|chinese takeout", "sushi": "sushi", "restaurant": "eating out|dinner out|restaurant",
  "frozen-meal": "frozen dinner|frozen meal|lean cuisine", "olive-oil": "olive oil", "zero-soda": "zero sugar soda|diet soda|diet coke|coke zero|zero soda|zero sugar coke|pepsi zero|diet pepsi|sprite zero|soda zero",
  "soda": "soda|coke|pepsi|sprite|ginger ale", "sports-drink": "gatorade|powerade|sports drink", "milk": "milk|glass of milk", "juice": "juice|orange juice|oj", "beer": "beer", "ipa": "ipa", "wine": "wine|red wine|white wine",
  "coffee-milk": "coffee|coffee with milk|coffee with cream|cup of coffee", "coffee-black": "black coffee", "water": "water|seltzer|sparkling water", "iced-tea": "iced tea|ice tea|tea",
  "protein-shake": "protein shake|protein powder|whey", "bar": "granola bar|protein bar|energy bar|clif bar|cliff bar", "nuts": "nut|mixed nut", "chips": "chip|potato chip|lay", "doritos": "dorito|dorito chip|nacho cheese dorito|cool ranch dorito",
  "hash-brown": "hash brown", "sausage": "sausage", "syrup": "syrup|maple syrup", "taco": "taco", "chicken-tenders": "chicken tender|chicken finger", "chicken-nuggets": "chicken nugget|nugget", "wings": "wing|chicken wing|buffalo wing",
  "applesauce": "applesauce|apple sauce", "roast-beef": "roast beef", "steak": "steak", "stir-fry": "stir fry|chicken stir fry", "chicken-parm": "chicken parm|chicken parmesan", "mashed-potatoes": "mashed potato", "bell-pepper": "bell pepper|pepper|red pepper|green pepper",
  "guacamole": "guacamole|guac", "ranch": "ranch|ranch dressing", "bbq-sauce": "barbecue sauce|bbq sauce", "donut": "donut|doughnut", "candy-bar": "candy bar", "lettuce": "lettuce|romaine", "pickle": "pickle", "string-cheese": "string cheese|cheese stick",
  "brussels-sprouts": "brussels sprout|brussel sprout", "ice-cream": "ice cream", "trail-mix": "trail mix", "ham-steak": "ham steak", "cheetos": "cheeto", "goldfish": "goldfish", "blt": "blt", "pancakes": "pancake",
  "egg-salad": "egg salad", "tuna-sandwich": "tuna sandwich|tuna salad|tuna fish sandwich", "chicken-sandwich": "chicken salad|chicken salad sandwich", "fish-chips": "fish n chips",
  "o-chipotle-bowl": "chipotle|chipotle bowl", "o-chipotle-burrito": "chipotle burrito", "o-mcd-bigmac": "big mac", "o-mcd-mcmuffin": "egg mcmuffin", "o-dominos": "domino pizza|domino"
};

const NUM = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, dozen: 12, couple: 2, half: .5, quarter: .25, "½": .5, "¼": .25, "¾": .75 };
const UNIT = { lb: ["w", 16], pound: ["w", 16], oz: ["w", 1], ounce: ["w", 1], cup: ["v", 16], tablespoon: ["v", 1], tbsp: ["v", 1], teaspoon: ["v", 1 / 3], tsp: ["v", 1 / 3] };
const COUNTED = new Set("slice piece can bag bowl scoop serving portion handful link strip stick glass bottle cup pack packet container plate spear stalk chip medium large small".split(" "));
// Words that can sit next to a food without changing which food it is.
const SKIP = new Set(("i i'm im i'll ill i'd id we he want to have having had eat eating ate get getting got make making made plan planning going gonna will would like need use using bought buy some the my of with and or plus also then um uh er so maybe just probably on in for it its it's that this is be am a an each every day per about around really please add put them those these as well too side from at home work have do not no-sugar week " +
  "fresh frozen baked grilled roasted steamed cooked fried air sheet pan sliced chopped big little small medium large whole wheat plain regular lean boneless skinless leftover homemade good nice extra more other another same thing which well okay ok yeah let let's me see know think can could should there's there what").split(" "));

const one = (w) => w.length < 4 || /(ss|us|hummus)$/.test(w) ? w : w.replace(/ies$/, "y").replace(/(ch|sh|x|o)es$/, "$1").replace(/s$/, "");
const norm = (s) => s.toLowerCase().replace(/[’`]/g, "'").replace(/'s\b/g, "").replace(/(\d+)\s*\/\s*(\d+)/g, (_, a, b) => String(+a / +b)).replace(/(\d)([a-z])/g, "$1 $2").replace(/\.(?!\d)/g, " ; ").replace(/[,;!?\n]+/g, " ; ").replace(/-/g, " ").replace(/[^a-z0-9.'&;½¼¾ ]/g, " ").trim().split(/\s+/).filter(Boolean);
const key = (s) => norm(s).filter((w) => w !== ";").map(one).join(" ");

/* phrase -> [ids]. Your own foods win over the built-in list, which wins over recipe names. */
function phrases(recipes, foods) {
  const m = new Map();
  for (const [id, r] of Object.entries(recipes)) for (const n of [r.name, r.name.split(/ with |, /)[0], r.name.split(/ and /)[0]]) if (key(n).split(" ").length > 1) m.set(key(n), ["r:" + id]);
  // "tikka masala" finds the chicken tikka masala
  for (const [id, r] of Object.entries(recipes)) { const n = r.name.split(/ with |, | and /)[0].split(" "); if (n.length > 2 && !/^sheet pan/i.test(r.name)) { const k = key(n.slice(-2).join(" ")); if (!m.has(k)) m.set(k, ["r:" + id]); } }
  for (const f of Object.values(FOODS)) { m.set(key(f.name), [f.id]); m.set(key(f.name.split(",")[0]), [f.id]); }
  for (const [ids, says] of Object.entries(SAY)) for (const s of says.split("|")) m.set(key(s), ids.split(" "));
  for (const f of Object.values(foods)) m.set(key(f.name), [f.id]);
  m.delete("");
  return m;
}

/* ---- days ---- */
const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const dayNo = (w) => { const x = one(w || ""); return DAYS.findIndex((d) => d === x || (x.length > 2 && d.startsWith(x))) ; };
const add = (d, n) => { const t = new Date(d + "T12:00:00"); t.setDate(t.getDate() + n); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; };
const dow = (d) => new Date(d + "T12:00:00").getDay();

// Reads a day phrase that starts at word i: { days, next } or null. Days already gone by mean next week's.
function readDays(w, i, ctx, shift) {
  const sun = shift ? add(ctx.today, 7 - dow(ctx.today)) : add(ctx.day, -dow(ctx.day)), on = (n) => { const d = add(sun, n); return d < ctx.today ? add(d, 7) : d; };
  const week = (ns) => { const l = ns.map((n) => add(sun, n)).filter((d) => d >= ctx.today); return l.length ? l : ns.map((n) => add(sun, n + 7)); };
  const all = [0, 1, 2, 3, 4, 5, 6];
  const at = (k) => w[k];
  let days = null, j = i;
  const two = `${at(i)} ${at(i + 1)}`, a = one(at(i) || "");
  if (two === "next week") return { nextWeek: true, next: i + 2, days: readDays(["all", "week"], 0, ctx, true).days };
  if (a === "today" || a === "tonight") { days = [ctx.today]; j = i + 1; }
  else if (a === "tomorrow") { days = [add(ctx.today, 1)]; j = i + 1; }
  else if (a === "weekday" || a === "workday") { days = week([1, 2, 3, 4, 5]); j = i + 1; }
  else if (two === "work week" || two === "work day" || two === "work days") { days = week([1, 2, 3, 4, 5]); j = i + 2; }
  else if (a === "weekend") { const sat = on(6); days = [sat, add(sat, 1)]; j = i + 1; }
  else if (/^(every|each) (day|night|morning)$/.test(two) || /^(all|this|whole|entire) week$/.test(two) || two === "the week") { days = week(all); j = i + 2; }
  else if (a === "everyday" || a === "daily") { days = week(all); j = i + 1; }
  else if (dayNo(at(i)) >= 0) {
    days = []; 
    while (dayNo(at(j)) >= 0) {
      const from = dayNo(at(j)); j++;
      if (/^(through|thru|to|until|till)$/.test(at(j)) && dayNo(at(j + 1)) >= 0) {
        const to = dayNo(at(j + 1)), start = on(from);
        for (let n = 0; n <= (to - from + 7) % 7; n++) days.push(add(start, n));
        j += 2;
      } else days.push(on(from));
      let k = j; while (/^(and|&|;|on)$/.test(at(k))) k++;
      if (dayNo(at(k)) < 0) break;
      j = k;
    }
  }
  if (!days) return null;
  if (/^(except|but)$/.test(at(j))) {
    let k = j + 1; while (/^(for|not|on)$/.test(at(k))) k++;
    const off = dayNo(at(k)) >= 0 || one(at(k) || "") === "weekend" ? readDays(w, k, ctx, shift) : null;
    if (off?.days) { const no = off.days.map(dow); days = days.filter((d) => !no.includes(dow(d))); j = off.next; }
  }
  return { days: [...new Set(days)].sort(), next: j };
}

const MEAL = { breakfast: "breakfast", brunch: "breakfast", lunch: "lunch", lunche: "lunch", dinner: "dinner", supper: "dinner", snack: "other", dessert: "other" };

/* ---- amounts ---- */
// "3 oz" or "2 tablespoons": what one serving in the food list measures
function size(s) {
  const m = /^(\d+(?:\.\d+)?)?(?:\s*(\d+)\/(\d+))?\s*(.*)$/.exec(s), n = (+m[1] || 0) + (m[2] ? m[2] / m[3] : 0) || 1, u = UNIT[one((m[4] || "").split(/[ ,]/)[0])];
  return { n, kind: u?.[0], amt: u ? n * u[1] : 0 };
}
const tidy = (n) => ({ .25: "1/4", .5: "1/2", .75: "3/4" })[n] || String(Math.round(n * 10) / 10);

function measure(f, a, heard) {
  const it = { id: f.id, name: f.name, s: f.s, c: f.c, q: 1, heard };
  if (!a) return it;
  const sz = size(f.s), u = UNIT[a.unit];
  if (!u || sz.kind !== u[0]) {
    if (u && u[0] === "w") return a.unit === "pound" || a.unit === "lb" ? { ...it, lb: a.n * 16 } : it; // no weight to compare it with
    // "2 eggs" is two; "4 meatballs" when a serving is 4 is one; "a handful" is one
    if (a.counted && sz.n > 1 && !sz.kind && !f.per) return sized(it, a.n / sz.n, f.s.replace(/^\d+/, a.n));
    it.q = a.counted && !sz.kind && !f.id.startsWith("r:") && sz.n > 1 && a.n > 1 ? a.n / sz.n : a.n;
    it.q = Math.max(.25, Math.round(it.q * 4) / 4);
    return it;
  }
  if (a.unit === "pound" || a.unit === "lb") return { ...it, lb: a.n * 16 };
  return sized(it, a.n * u[1] / sz.amt, `${tidy(a.n)} ${a.unit === "ounce" ? "oz" : a.unit + (a.n > 1 && a.unit.length > 4 || a.unit === "cup" && a.n > 1 ? "s" : "")}`);
}
const sized = (it, ratio, s) => ({ ...it, s, c: Math.round(it.c * ratio / 5) * 5, q: 1 });

// Meat bought by the pound is for all the days together. Returns the item as eaten on one day.
export function perDay(it, days) {
  if (!it.lb) return it;
  const { lb, ...i } = it, sz = size(i.s), oz = lb / Math.max(1, days), total = `${tidy(lb / 16)} lb`;
  if (sz.kind !== "w") return i;
  if (oz > sz.amt * 2) return { ...i, note: `Your usual serving. ${total} is more than ${days > 1 ? "these days need" : "one meal"}.` };
  return { ...sized(i, oz / sz.amt, `${tidy(oz)} oz`), note: days > 1 ? `${total} split over ${days} days` : "" };
}

/* ---- the whole sentence ---- */
export function understand(text, ctx) {
  const book = phrases(ctx.recipes, ctx.foods), longest = Math.max(...[...book.keys()].map((k) => k.split(" ").length));
  const food = (id) => id.startsWith("r:") ? { id, name: ctx.recipes[id.slice(2)].name, s: "1 serving", c: ctx.recipes[id.slice(2)].cal } : ctx.foods[id] || FOODS[id];
  const w = norm(text), groups = [];
  let g = { slot: null, days: null, items: [] }, closed = false, shift = false, mealsTrail = false, frag = [];

  const flush = () => { // words since the last separator that were no food
    const f = frag; frag = [];
    const last = f.findLastIndex((x) => x.ids), rest = f.filter((x, i) => i > last && !x.ids && !/^[\d.]+$/.test(x.w) && !(one(x.w) in UNIT) && !(x.w in NUM) && !COUNTED.has(one(x.w)) && !SKIP.has(x.w));
    if (last >= 0 && !rest.length) {
      let from = 0;
      f.forEach((x, i) => { if (!x.ids) return; const before = f.slice(from, i); from = i + 1;
        const a = amount(before), heard = [...before.map((b) => b.w).filter((b) => !SKIP.has(b) || NUM[b] > 1 || NUM[b] < 1), x.w].join(" ");
        for (const id of x.ids) place(measure(food(id), a, heard)); });
    } else if (rest.length) {
      // a name we don't have: keep its words, drop the chatter around them
      const words = f.map((x) => x.w), ok = (x) => !SKIP.has(x) && !(x in NUM) && !(one(x) in UNIT) && !COUNTED.has(one(x)) && !/^[\d.]+$/.test(x);
      const s = words.findIndex(ok), e = words.findLastIndex(ok);
      const name = words.slice(s, e + 1).join(" ").slice(0, 60);
      place({ unknown: true, name: name[0].toUpperCase() + name.slice(1) });
    }
  };
  const amount = (b) => {
    let n = null, unit = null, counted = false;
    for (const x of b) {
      const o = one(x.w), v = /^\d+(\.\d+)?$/.test(x.w) ? +x.w : NUM[x.w];
      if (v !== undefined) { n = (x.w === "a" || x.w === "an") && n !== null ? n : x.w === "dozen" && n ? n * 12 : x.w === "half" && n >= 1 && !unit ? n + .5 : n === .5 && v === 1 ? .5 : v; }
      else if (o in UNIT) { unit = o; n ??= 1; }
      else if (COUNTED.has(o) && o !== "chip") { n ??= 1; counted = /^(slice|piece|link|strip|stick|spear|stalk|medium|large|small)$/.test(o); if (!counted) unit = "each"; }
    }
    return n === null ? null : { n, unit, counted: counted || !unit };
  };
  const place = (it) => {
    if (closed) next();
    const same = it.id && g.items.find((z) => z.id === it.id);
    if (same) { if (same.q === 1 && !same.lb && (it.q !== 1 || it.lb || it.s !== same.s)) Object.assign(same, it); return; } // said twice, eaten once
    g.items.push(it);
  };
  const next = (slot, days) => { if (g.items.length || g.slot || g.days) groups.push(g); g = { slot: slot ?? g.slot, days: days ?? null, items: [], lead: !!days, fromLast: !slot }; closed = false; };

  for (let i = 0; i < w.length;) {
    const x = w[i];
    if (x === ";" || x === "and" || x === "plus" || x === "&" || x === "with") { 
      // "mac and cheese" and friends are matched below, before the split
      flush(); i++; continue; }
    const meal = MEAL[one(x)];
    if (meal && !/^(out|sandwich|sausage|roll|bar)$/.test(w[i + 1] && one(w[i + 1]))) {
      if (/^(for|my|a|the|as)$/.test(w[i - 1]) ) frag = frag.filter((z) => z.ids || !/^(for|my|a|the|as)$/.test(z.w));
      flush(); i++;
      if (!g.items.length) { if (closed) next(); g.slot = meal; g.fromLast = false; }
      else if (!g.slot || (g.fromLast && mealsTrail)) { g.slot = meal; g.fromLast = false; mealsTrail = true; }
      else { const d = g.lead ? g.days : null; next(meal); g.carry = d; }
      continue;
    }
    const d = one(w[i + 1] || "") === "chip" ? null : readDays(w, i, ctx, shift);
    if (d) {
      flush(); i = d.next;
      if (d.nextWeek) { // "Monday next week" keeps the Monday
        shift = true;
        if (g.days) { const k = g.days.map(dow); g.days = d.days.filter((z) => k.includes(dow(z))); continue; }
        if (dayNo(w[i]) >= 0 || (w[i] === "on" && dayNo(w[i + 1]) >= 0)) continue;
      }
      if (!g.items.length) { g.days = d.days; g.lead = true; }
      else if (g.days && !closed) { next(null, d.days); }
      else if (g.days) { next(null, d.days); }
      else { g.days = d.days; closed = true; }
      continue;
    }
    let hit = 0;
    for (let n = Math.min(longest, w.length - i); n > 0 && !hit; n--) {
      const ph = w.slice(i, i + n); if (ph.includes(";")) continue;
      const ids = book.get(ph.map(one).join(" "));
      if (ids) { frag.push({ w: ph.join(" "), ids }); i += n; hit = 1; }
    }
    if (!hit) { frag.push({ w: x }); i++; }
  }
  flush();
  groups.push(g);

  const out = groups.filter((z) => z.items.length);
  const spoken = out.map((z) => z.days || z.carry);
  out.forEach((z, i) => { z.days = spoken[i] || spoken.slice(i).find(Boolean) || spoken.slice(0, i).findLast(Boolean) || null; z.said = !!z.days; z.days ||= [ctx.day]; });
  const merged = [];
  for (const { slot, days, items, said } of out) {
    const s = slot || null, on = merged.find((m) => m.slot === s && m.days.join() === days.join());
    if (on) { for (const it of items) if (!it.id || !on.items.some((z) => z.id === it.id)) on.items.push(it); } else merged.push({ slot: s, days, items, said });
  }
  return merged;
}
