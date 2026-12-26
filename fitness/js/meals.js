// Meal planning sums. No screen code here, and nothing personal: the plan, the weights and the target live in the sheet.
//
// eats/<date>  = { date, breakfast: [item], lunch: [item], dinner: [item], other: [item] }
// usuals/<id>  = { slot, items: [item] }          a meal you repeat, added with one tap
// foods/<id>   = { id, name, s: serving, c: calories }   a food you added yourself
// item         = { id, name, s, c, q }            q servings of c calories. Recipes use "r:<recipe id>".
import { FOODS } from "./foods.js";

export const SLOTS = [["breakfast", "Breakfast"], ["lunch", "Lunch"], ["dinner", "Dinner"], ["other", "Anything else"]];
export const FLOOR = 1500;      // never suggest less than this a day
const DEFICIT = 500;            // about a pound a week
const ACTIVE = 1.375;           // lightly active

export const cal = (items) => (items || []).reduce((t, i) => t + i.c * i.q, 0);
export const dayCal = (day) => SLOTS.reduce((t, [k]) => t + cal(day?.[k]), 0);
export const planned = (day) => SLOTS.some(([k]) => day?.[k]?.length);
export const round = (n) => Math.round(n / 10) * 10;

// Daily target: one typed in by hand, or worked out from the current average weight (Mifflin-St Jeor).
// null until there is a weight to work from.
export function target(cfg, lb) {
  if (cfg.calTarget) return cfg.calTarget;
  const p = cfg.profile;
  if (!lb || !p) return null;
  const rest = 10 * lb / 2.2046 + 6.25 * p.heightIn * 2.54 - 5 * p.age + (p.sex === "male" ? 5 : -161);
  return Math.max(FLOOR, Math.round((rest * ACTIVE - DEFICIT) / 50) * 50);
}

// What to say about a day. warn is a short label when the plan is over, or likely to end up over.
export function check(day, goal) {
  const total = dayCal(day), n = (v) => round(v).toLocaleString("en-US");
  if (!planned(day)) return { total: 0, text: "" };
  const open = SLOTS.slice(0, 3).filter(([k]) => !day[k]?.length).map(([, l]) => l.toLowerCase());
  if (goal) {
    const left = goal - total, meals = open.join(" and ");
    if (left < 0) return { total, warn: "Over", text: round(-left) ? `About ${n(-left)} over your target. Cut one portion or swap an item to get back under.` : "Right at your target, with nothing to spare." };
    const need = (open.includes("dinner") ? 450 : 0) + 250 * open.filter((m) => m !== "dinner").length;
    if (open.length && left < need) return { total, warn: "Tight", text: `Only about ${n(left)} left for ${meals}. You're likely to go over.` };
    if (left < 100) return { total, warn: "Tight", text: `Only about ${n(left)} left. One extra bite or drink puts you over.` };
    if (open.length || total >= FLOOR) return { total, text: `About ${n(left)} left${open.length ? ` for ${meals}` : ""}.` };
  }
  if (!open.length && total < FLOOR) return { total, text: "That's light for a whole day. Add protein or a bigger dinner." };
  return { total, text: "" };
}

// Everything the planned days need, merged by grocery name: [{ name, qty, note }]
export function groceries(days, recipes, foods) {
  const used = {};
  for (const day of days) for (const [k] of SLOTS) for (const i of day?.[k] || []) (used[i.id] ||= { q: 0, name: i.name }).q += i.q;
  const out = {};
  const put = (name, count, note) => {
    const o = out[name.toLowerCase()] ||= { name, count: 0, notes: [] };
    o.count += count || 0;
    if (note && !o.notes.includes(note)) o.notes.push(note);
  };
  for (const [id, u] of Object.entries(used)) {
    if (id.startsWith("r:")) {
      const r = recipes[id.slice(2)];
      const batches = Math.ceil(u.q / (r?.serves || 1));
      for (const [name, count, note] of r?.buy || []) put(name, (count || 0) * batches, note && batches > 1 ? `${note}, ${batches} times` : note);
    } else {
      const f = foods[id] || FOODS[id];
      if (f ? f.buy : u.name) put(f ? f.buy : u.name, (f?.per || 0) * u.q);
    }
  }
  return Object.values(out).map((o) => ({ name: o.name, qty: Math.max(1, Math.ceil(o.count)), note: o.notes.join("; ") })).sort((a, b) => a.name.localeCompare(b.name));
}

// Foods and recipes whose name has every word typed, best matches first.
export function find(text, recipes, foods) {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const all = [...Object.values(foods), ...Object.values(recipes), ...Object.values(FOODS)];
  return all.filter((f) => words.every((w) => f.name.toLowerCase().includes(w) || (w.length > 3 && f.name.toLowerCase().includes(w.replace(/(es|s)$/, "")))))
    .sort((a, b) => b.name.toLowerCase().startsWith(words[0]) - a.name.toLowerCase().startsWith(words[0])).slice(0, 12);
}
