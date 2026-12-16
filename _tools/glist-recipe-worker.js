// Recipe import helper for the Grocery List app (Cloudflare Worker).
//
// The app can't read other websites from the browser, so it asks this Worker:
//   GET https://<your-worker>.workers.dev/?url=<recipe page address>
// and gets back just the recipe's name and ingredient lines:
//   { "title": "Glazed Ham", "ingredients": ["1 (8 lb) bone-in ham", ...], "source": "https://..." }
//
// Most recipe sites put the recipe in the page as schema.org "Recipe" data
// (the same data Google uses for recipe cards), so that's read first. Pages
// that only mark up their ingredient list with itemprop="recipeIngredient"
// are the fallback.
//
// To deploy: Cloudflare dashboard > Workers & Pages > Create > Worker, name it
// (for example grocerylist-recipes), Deploy, then Edit code, paste this whole
// file over the starter code and Deploy again.

// Only these sites may call the Worker from a browser. Add your test site's
// address here if it isn't matched by the pattern below.
const ALLOWED_ORIGINS = [
  "https://stevenmerickson.com",
  "https://www.stevenmerickson.com",
  "https://smerickson7.github.io",
  "http://localhost:8000",
  "http://127.0.0.1:8000"
];
// Cloudflare test addresses: the site's test copy (smerickson7-github-io on
// workers.dev, where the app is at /glistapp/) and any grocerylist project.
const ALLOWED_PATTERN = /^https:\/\/([a-z0-9-]+[.-])?(smerickson7-github-io|grocerylist[a-z0-9-]*)\.([a-z0-9-]+\.)?(pages|workers)\.dev$/i;

const MAX_BYTES = 3 * 1024 * 1024;
const TIMEOUT_MS = 12000;

export default {
  async fetch(request) {
    const origin = request.headers.get("Origin") || "";
    const allowed = isAllowed(origin);
    const cors = allowed
      ? { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "GET, OPTIONS", "Vary": "Origin" }
      : { "Vary": "Origin" };

    if (request.method === "OPTIONS") return new Response(null, { status: allowed ? 204 : 403, headers: cors });
    if (!allowed) return reply({ error: "This address isn't allowed to use the recipe importer." }, 403, cors);
    if (request.method !== "GET") return reply({ error: "Use GET." }, 405, cors);

    const target = new URL(request.url).searchParams.get("url") || "";
    const problem = checkTarget(target);
    if (problem) return reply({ error: problem }, 400, cors);

    let res;
    try {
      res = await fetch(target, {
        redirect: "follow",
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
          "Accept": "text/html,application/xhtml+xml",
          "Accept-Language": "en-US,en;q=0.9"
        }
      });
    } catch (e) {
      return reply({ error: "Couldn't reach that page." }, 502, cors);
    }
    if (!res.ok) {
      const blocked = res.status === 401 || res.status === 403 || res.status === 429;
      return reply({ error: blocked
        ? "That site doesn't let apps read its pages. Copy the ingredient list from the page and paste it in instead."
        : `That page answered with an error (${res.status}).` }, 502, cors);
    }

    const html = await readText(res);
    const recipe = extractRecipe(html);
    if (!recipe || !recipe.ingredients.length) {
      return reply({ error: "Couldn't find an ingredient list on that page. Copy the ingredients from the page and paste them in instead." }, 422, cors);
    }
    return reply({ ...recipe, source: res.url || target }, 200, cors);
  }
};

function isAllowed(origin) {
  return ALLOWED_ORIGINS.includes(origin) || ALLOWED_PATTERN.test(origin);
}

function reply(body, status, headers) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}

// Plain web pages only: no IP addresses, local names or other ports.
export function checkTarget(target) {
  let u;
  try { u = new URL(target); } catch (e) { return "That doesn't look like a web address."; }
  if (u.protocol !== "https:" && u.protocol !== "http:") return "Only web page addresses work here.";
  if (u.username || u.password) return "That address isn't supported.";
  if (u.port && u.port !== "80" && u.port !== "443") return "That address isn't supported.";
  const host = u.hostname.toLowerCase();
  if (!host.includes(".") || host.endsWith(".local") || host.endsWith(".internal") || host === "localhost") return "That address isn't supported.";
  if (/^[\d.]+$/.test(host) || host.startsWith("[")) return "That address isn't supported.";
  return "";
}

async function readText(res) {
  const reader = res.body.getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    chunks.push(value);
    if (size > MAX_BYTES) { reader.cancel(); break; }
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const c of chunks) { all.set(c, at); at += c.byteLength; }
  return new TextDecoder("utf-8").decode(all);
}

// ---------- reading the recipe out of the page ----------
export function extractRecipe(html) {
  return fromJsonLd(html) || fromMicrodata(html);
}

function fromJsonLd(html) {
  const re = /<script[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html))) {
    let data;
    try { data = JSON.parse(m[1].trim()); } catch (e) {
      try { data = JSON.parse(m[1].trim().replace(/[\u0000-\u001f]+/g, " ")); } catch (e2) { continue; }
    }
    const recipe = findRecipe(data);
    if (recipe) {
      const raw = recipe.recipeIngredient || recipe.ingredients || [];
      const ingredients = (Array.isArray(raw) ? raw : [raw])
        .map((x) => (typeof x === "string" ? x : x && (x.text || x.name) ? x.text || x.name : ""))
        .map(clean)
        .filter(Boolean);
      if (ingredients.length) return { title: clean(String(recipe.name || "")), ingredients };
    }
  }
  return null;
}

function findRecipe(node, depth = 0) {
  if (!node || typeof node !== "object" || depth > 8) return null;
  if (Array.isArray(node)) {
    for (const n of node) { const r = findRecipe(n, depth + 1); if (r) return r; }
    return null;
  }
  const type = node["@type"];
  const types = Array.isArray(type) ? type : [type];
  if (types.some((t) => typeof t === "string" && t.toLowerCase() === "recipe")) return node;
  for (const key of ["@graph", "mainEntity", "mainEntityOfPage", "itemListElement", "item", "hasPart"]) {
    const r = findRecipe(node[key], depth + 1);
    if (r) return r;
  }
  return null;
}

function fromMicrodata(html) {
  const re = /<([a-z0-9]+)\b[^>]*itemprop\s*=\s*["']?(?:recipeIngredient|ingredients)["']?[^>]*>([\s\S]*?)<\/\1>/gi;
  const ingredients = [];
  let m;
  while ((m = re.exec(html))) {
    const line = clean(m[2]);
    if (line) ingredients.push(line);
  }
  if (!ingredients.length) return null;
  const t = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return { title: t ? clean(t[1]) : "", ingredients };
}

// Removes tags, decodes entities and tidies spaces.
export function clean(text) {
  return decodeEntities(decodeEntities(String(text).replace(/<[^>]*>/g, " ")))
    .replace(/[ \s]+/g, " ")
    .trim();
}

const NAMED = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", frac12: "½", frac14: "¼", frac34: "¾", frac13: "⅓", frac23: "⅔", frac18: "⅛", deg: "°", ndash: "-", mdash: "-", rsquo: "'", lsquo: "'", rdquo: '"', ldquo: '"', hellip: "...", eacute: "é", egrave: "è", ntilde: "ñ", reg: "", trade: "", copy: "" };
function decodeEntities(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z0-9]+);/gi, (all, code) => {
    if (code[0] === "#") {
      const n = code[1] === "x" || code[1] === "X" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : "";
    }
    const v = NAMED[code.toLowerCase()];
    return v === undefined ? all : v;
  });
}
