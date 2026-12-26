// Fitness coach: the private link between the phone app and the Google Sheet.
//
// This runs in Google Apps Script as you. The app on the site can't read or change the sheet
// without the private key that setup() makes. Never put the key or the sheet's ID in GitHub.
//
// Setup, once:
//   1. script.google.com > New project. Paste this file in and set SHEET_ID below.
//   2. Pick "setup" in the toolbar, press Run, and approve access. Copy the key from the log.
//   3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Copy the web app address.
//   4. Open the app, paste the address and the key.
// To lock out every device, run newKey() and connect again with the new key.

const SHEET_ID = 'PASTE_SHEET_ID';
const DATA_TAB = 'App data';       // one row per document: key, JSON, last changed

function setup() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let tab = ss.getSheetByName(DATA_TAB);
  if (!tab) {
    tab = ss.insertSheet(DATA_TAB, ss.getNumSheets());
    tab.getRange('A:B').setNumberFormat('@');
    tab.getRange(1, 1, 1, 3).setValues([['Key', 'Data (JSON)', 'Last changed']]).setFontWeight('bold');
    tab.setFrozenRows(1);
  }
  const have = readAll_(tab);
  const seed = typeof SEED === 'undefined' ? {} : SEED;
  const missing = Object.keys(seed).filter(function (k) { return !(k in have.docs); });
  if (missing.length) write_(ss, tab, missing.map(function (k) { return { k: k, v: seed[k] }; }));
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('KEY')) newKey(); else console.log('Your private key: ' + props.getProperty('KEY'));
}

function newKey() {
  const key = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
  PropertiesService.getScriptProperties().setProperty('KEY', key);
  console.log('Your private key: ' + key);
}

function doPost(e) {
  try {
    const req = JSON.parse(e.postData.contents);
    const key = PropertiesService.getScriptProperties().getProperty('KEY');
    if (!key || req.key !== key) return reply_({ error: 'key' });
    const ss = SpreadsheetApp.openById(SHEET_ID), tab = ss.getSheetByName(DATA_TAB);
    const writes = (req.writes || []).filter(function (w) { return /^[a-z]+\/[\w-]{1,80}$/.test(w.k); });
    if (writes.length) {
      const lock = LockService.getScriptLock();
      lock.waitLock(20000);
      try { write_(ss, tab, writes); SpreadsheetApp.flush(); } finally { lock.releaseLock(); }
    }
    return reply_({ docs: readAll_(tab).docs, garmin: { days: rows_(ss, 'Garmin'), acts: rows_(ss, 'Garmin Workouts') } });
  } catch (err) {
    console.error(err);
    return reply_({ error: 'failed' });
  }
}

function reply_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// Header plus the newest 60 rows by date (column named "Date"), as displayed text.
function rows_(ss, name) {
  const s = ss.getSheetByName(name);
  if (!s || s.getLastRow() < 2) return [];
  const all = s.getRange(1, 1, s.getLastRow(), s.getLastColumn()).getDisplayValues();
  const d = all[0].indexOf('Date');
  const body = all.slice(1).filter(function (r) { return r[d]; }).sort(function (a, b) { return a[d] < b[d] ? 1 : -1; });
  return [all[0]].concat(body.slice(0, 60));
}

function readAll_(tab) {
  const docs = {}, row = {}, last = tab.getLastRow();
  if (last > 1) tab.getRange(2, 1, last - 1, 2).getValues().forEach(function (r, i) {
    if (!r[0]) return;
    row[r[0]] = i + 2;
    if (r[1]) try { docs[r[0]] = JSON.parse(r[1]); } catch (err) { console.error('Skipped row ' + (i + 2) + ': not valid JSON'); }
  });
  return { docs: docs, row: row };
}

function write_(ss, tab, writes) {
  const row = readAll_(tab).row, now = new Date();
  writes.forEach(function (w) {
    const at = row[w.k] || (row[w.k] = Math.max(tab.getLastRow(), 1) + 1);
    tab.getRange(at, 1, 1, 3).setValues([[w.k, w.v === null ? '' : JSON.stringify(w.v), now]]);
    mirror_(ss, w);
  });
}

// Weights and the goal also go where the sheet's own chart reads them.
function mirror_(ss, w) {
  if (w.k === 'settings/main' && w.v && w.v.goal > 0) ss.getSheetByName('Progress').getRange('B4').setValue(w.v.goal);
  if (w.k.indexOf('weights/') !== 0) return;
  const s = ss.getSheetByName('Weight'), day = w.k.slice(8), tz = ss.getSpreadsheetTimeZone();
  const dates = s.getRange(2, 1, s.getLastRow() - 1, 1).getValues();
  for (let i = 0; i < dates.length; i++) {
    if (dates[i][0] instanceof Date && Utilities.formatDate(dates[i][0], tz, 'yyyy-MM-dd') === day) {
      s.getRange(i + 2, 2).setValue(w.v ? w.v.lb : '');
      return;
    }
  }
}
