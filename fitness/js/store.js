// Data layer. Everything personal lives in a private Google Sheet, never in this repository.
// A Google Apps Script (_tools/fitness_api.gs) reads and writes the sheet. Its address and private key
// are typed in once per device and kept in that browser only.
//
// Every change is saved on the device first, then sent to the sheet. With no signal it waits in the outbox.
//
// Documents are keyed "collection/id", for example "weights/2027-01-04" or "plans/2027-01-04".

const LINK = "fit-link", CACHE = "fit-cache", OUTBOX = "fit-outbox";

const read = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch (e) { return fallback; } };
const keep = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { error = "This phone can't save right now. Free up some storage."; } };

let link = read(LINK, null);
let cache = read(CACHE, { docs: {}, garmin: null });
let outbox = read(OUTBOX, {});   // key -> { v: document or null when deleted, n: change number }
let error = null, listener = () => {}, running = null, n = Date.now();

export const connected = () => !!link;
export const pending = () => Object.keys(outbox).length;
export const onChange = (fn) => { listener = fn; };

function emit() {
  const docs = { ...cache.docs };
  for (const [k, c] of Object.entries(outbox)) { if (c.v === null) delete docs[k]; else docs[k] = c.v; }
  listener({ docs, garmin: cache.garmin, error });
}
export function load() { if (link) emit(); }

async function call(to, writes) {
  // text/plain keeps this a simple request, which is the only kind Apps Script answers from another site
  const res = await fetch(to.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ key: to.key, writes }), signal: AbortSignal.timeout(30000) });
  const out = await res.json();
  if (out.error) throw Object.assign(new Error(out.error), { code: out.error });
  return out;
}

export function write(key, doc) {
  outbox[key] = { v: doc === null ? null : JSON.parse(JSON.stringify(doc)), n: ++n };
  keep(OUTBOX, outbox);
  setTimeout(sync, 400);          // a burst of taps goes out together
  return Promise.resolve();
}

export function sync() {
  if (!link) return Promise.resolve();
  return running ||= (async () => {
    try {
      do {
        const sent = { ...outbox };
        const got = await call(link, Object.entries(sent).map(([k, c]) => ({ k, v: c.v })));
        if (!link) return;
        // drop only what was sent and hasn't changed again since
        for (const [k, c] of Object.entries(sent)) if (outbox[k]?.n === c.n) delete outbox[k];
        cache = { docs: got.docs, garmin: got.garmin };
        keep(CACHE, cache); keep(OUTBOX, outbox);
        error = null;
      } while (pending());
    } catch (e) {
      error = e.code === "key" ? "Your Google Sheet didn't accept this device's key. Disconnect and connect it again."
        : e.code ? "Your Google Sheet couldn't save that. Your changes are still on this device."
        : null;                   // offline or a slow answer: nothing is lost, it retries on the next open or change
    } finally { running = null; emit(); }
  })();
}

export async function connect(url, key) {
  const to = { url, key };
  let got;
  try { got = await call(to, []); }
  catch (e) { return e.code === "key" ? "That key isn't right." : "Couldn't reach your Google Sheet. Check the address, and that the web app is deployed with access set to Anyone."; }
  link = to; cache = { docs: got.docs, garmin: got.garmin }; error = null;
  keep(LINK, link); keep(CACHE, cache);
  emit();
  return null;
}

export function disconnect() {
  link = null; cache = { docs: {}, garmin: null }; outbox = {}; error = null;
  for (const k of [LINK, CACHE, OUTBOX]) keep(k, null);
}

// The code another device scans. It holds the address and key, in the part of a link that browsers never send.
export const code = () => btoa(JSON.stringify([link.url, link.key])).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export function parse(s) {
  try {
    const [url, key] = JSON.parse(atob(s.replace(/-/g, "+").replace(/_/g, "/")));
    return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url) && typeof key === "string" ? { url, key } : null;
  } catch (e) { return null; }
}
