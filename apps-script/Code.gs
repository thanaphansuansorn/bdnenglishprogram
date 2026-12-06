/**
 * B.D.N English Program — Announcements backend (Google Apps Script web app)
 *
 * Setup (see README "Teacher announcements"):
 *   1. Create a Google Sheet. Extensions → Apps Script. Paste this file as Code.gs.
 *   2. Project Settings → Script properties → add ADMIN_PASSCODE = <a long passcode only teachers know>.
 *   3. Run `setup` once (authorize when asked).
 *   4. Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone. Copy the /exec URL.
 *   5. Paste that URL into js/config.js (announcementsApi).
 *
 * Students and parents can only READ. Every change needs the passcode, which lives only in
 * Script properties (never in the public website code).
 */

var SHEET_NAME = 'Announcements';
var HEADERS = ['id', 'title', 'body', 'priority', 'pinned', 'eventDate', 'created', 'updated'];
var MAX_TITLE = 140;
var MAX_BODY = 4000;
var CACHE_KEY = 'announcements_v1';

function setup() {
  var sheet = getSheet_();
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
  sheet.setFrozenRows(1);
  if (!PropertiesService.getScriptProperties().getProperty('ADMIN_PASSCODE')) {
    throw new Error('Add ADMIN_PASSCODE in Project Settings → Script properties, then run setup again.');
  }
  Logger.log('Setup complete. Now deploy as a web app.');
}

// ---------- Public read ----------
function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) || 'list';
  if (action === 'list') return json_({ ok: true, items: listCached_() });
  return json_({ ok: false, error: 'unknown_action' });
}

// ---------- Teacher writes (passcode required) ----------
function doPost(e) {
  var req;
  try { req = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'bad_request' }); }

  if (isLockedOut_()) return json_({ ok: false, error: 'too_many_attempts' });
  if (!checkPasscode_(req.passcode)) { recordFailure_(); return json_({ ok: false, error: 'wrong_passcode' }); }

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    switch (req.action) {
      case 'verify': return json_({ ok: true });
      case 'list':   return json_({ ok: true, items: list_() });
      case 'create': return json_({ ok: true, item: create_(req.item || {}) });
      case 'update': return json_({ ok: true, item: update_(req.id, req.item || {}) });
      case 'delete': remove_(req.id); return json_({ ok: true });
      default:       return json_({ ok: false, error: 'unknown_action' });
    }
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  } finally {
    CacheService.getScriptCache().remove(CACHE_KEY);
    lock.releaseLock();
  }
}

// ---------- Data ----------
function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
}

function list_() {
  var sheet = getSheet_();
  var last = sheet.getLastRow();
  if (last < 2) return [];
  var rows = sheet.getRange(2, 1, last - 1, HEADERS.length).getValues();
  var items = rows.filter(function (r) { return r[0]; }).map(rowToItem_);
  items.sort(function (a, b) {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.created < a.created ? -1 : b.created > a.created ? 1 : 0;
  });
  return items;
}

function listCached_() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get(CACHE_KEY);
  if (hit) return JSON.parse(hit);
  var items = list_();
  var str = JSON.stringify(items);
  if (str.length < 90000) cache.put(CACHE_KEY, str, 60);
  return items;
}

function rowToItem_(r) {
  return {
    id: String(r[0]), title: String(r[1]), body: String(r[2]),
    priority: r[3] === 'important' ? 'important' : 'normal',
    pinned: r[4] === true || String(r[4]).toUpperCase() === 'TRUE',
    eventDate: toIsoDate_(r[5]), created: toIso_(r[6]), updated: toIso_(r[7])
  };
}

function clean_(item) {
  var title = String(item.title || '').trim().slice(0, MAX_TITLE);
  if (!title) throw new Error('title_required');
  var eventDate = String(item.eventDate || '');
  if (eventDate && !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) eventDate = '';
  return {
    title: title,
    body: String(item.body || '').trim().slice(0, MAX_BODY),
    priority: item.priority === 'important' ? 'important' : 'normal',
    pinned: !!item.pinned,
    eventDate: eventDate
  };
}

function create_(item) {
  var c = clean_(item);
  var now = new Date().toISOString();
  var id = Utilities.getUuid().slice(0, 8);
  // Leading apostrophe keeps Sheets from turning text into formulas or dates.
  getSheet_().appendRow([id, safe_(c.title), safe_(c.body), c.priority, c.pinned, c.eventDate ? "'" + c.eventDate : '', now, now]);
  return { id: id, title: c.title, body: c.body, priority: c.priority, pinned: c.pinned, eventDate: c.eventDate, created: now, updated: now };
}

function update_(id, item) {
  var row = findRow_(id);
  var c = clean_(item);
  var sheet = getSheet_();
  var now = new Date().toISOString();
  sheet.getRange(row, 2, 1, 5).setValues([[safe_(c.title), safe_(c.body), c.priority, c.pinned, c.eventDate ? "'" + c.eventDate : '']]);
  sheet.getRange(row, 8).setValue(now);
  return rowToItem_(sheet.getRange(row, 1, 1, HEADERS.length).getValues()[0]);
}

function remove_(id) { getSheet_().deleteRow(findRow_(id)); }

function findRow_(id) {
  var sheet = getSheet_();
  var last = sheet.getLastRow();
  if (last < 2 || !id) throw new Error('not_found');
  var ids = sheet.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 2;
  throw new Error('not_found');
}

// ---------- Passcode + brute-force guard ----------
function checkPasscode_(given) {
  var real = PropertiesService.getScriptProperties().getProperty('ADMIN_PASSCODE');
  if (!real || typeof given !== 'string') return false;
  var a = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, given);
  var b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, real);
  var diff = 0;
  for (var i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}
function isLockedOut_() { return Number(CacheService.getScriptCache().get('fails') || 0) >= 10; }
function recordFailure_() {
  var cache = CacheService.getScriptCache();
  cache.put('fails', String(Number(cache.get('fails') || 0) + 1), 600); // 10 wrong tries → 10 min lockout
}

// ---------- Helpers ----------
function safe_(s) { return /^[=+\-@]/.test(s) ? "'" + s : s; }
function toIso_(v) { return v instanceof Date ? v.toISOString() : String(v || ''); }
function toIsoDate_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Bangkok', 'yyyy-MM-dd');
  return String(v || '').replace(/^'/, '');
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
