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
 * Students and parents can only READ announcements and SEND a private message (report).
 * Reading reports and every change need the passcode, which lives only in Script properties
 * (never in the public website code).
 *
 * Optional: to show IQAir's own air quality number on the site, add the Script property
 * IQAIR_KEY = <your free IQAir Community API key>. The key stays here, never in the website code.
 *
 * After changing this file: Deploy → Manage deployments → pencil (Edit) → Version: New version → Deploy.
 * That keeps the same /exec URL.
 */

var SHEET_NAME = 'Announcements';
var HEADERS = ['id', 'title', 'body', 'priority', 'pinned', 'eventDate', 'created', 'updated', 'imageId'];
var IMAGE_FOLDER_NAME = 'BDN Announcement Images';
var IMAGE_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
var MAX_IMAGE_BYTES = 3 * 1024 * 1024; // 3 MB after the admin page shrinks it
var MAX_TITLE = 140;
var MAX_BODY = 4000;
var CACHE_KEY = 'announcements_v1';

var REPORT_SHEET = 'Reports';
var REPORT_HEADERS = ['id', 'created', 'category', 'nickname', 'message', 'status'];
var REPORT_CATEGORIES = ['class', 'friend', 'school', 'site', 'other'];
var MAX_REPORT = 1000;
var MAX_NICK = 30;
var REPORT_LIMIT = 30;          // at most 30 messages from everyone together…
var REPORT_WINDOW_SEC = 600;    // …per 10 minutes (simple spam guard)

function setup() {
  var sheet = getSheet_();
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
  sheet.setFrozenRows(1);
  var rs = getReportSheet_();
  rs.getRange(1, 1, 1, REPORT_HEADERS.length).setValues([REPORT_HEADERS]).setFontWeight('bold');
  rs.setFrozenRows(1);
  imageFolder_(); // creates the picture folder and asks for Drive permission
  if (!PropertiesService.getScriptProperties().getProperty('ADMIN_PASSCODE')) {
    throw new Error('Add ADMIN_PASSCODE in Project Settings → Script properties, then run setup again.');
  }
  Logger.log('Setup complete. Now deploy as a web app.');
}

// ---------- Public read ----------
function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) || 'list';
  if (action === 'list') return json_({ ok: true, items: listCached_() });
  if (action === 'air') return json_(airQuality_());
  return json_({ ok: false, error: 'unknown_action' });
}

// ---------- Teacher writes (passcode required) ----------
function doPost(e) {
  var req;
  try { req = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'bad_request' }); }

  // Public: anyone can SEND a private message. Nobody can read them without the passcode.
  if (req.action === 'report') return json_(submitReport_(req));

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
      case 'reports':      return json_({ ok: true, items: listReports_() });
      case 'markReport':   markReport_(req.id, req.status); return json_({ ok: true });
      case 'deleteReport': deleteReport_(req.id); return json_({ ok: true });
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
    eventDate: toIsoDate_(r[5]), created: toIso_(r[6]), updated: toIso_(r[7]),
    imageUrl: r[8] ? imageUrl_(String(r[8])) : ''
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
  var imageId = item.image ? saveImage_(item.image, id) : '';
  // Leading apostrophe keeps Sheets from turning text into formulas or dates.
  getSheet_().appendRow([id, safe_(c.title), safe_(c.body), c.priority, c.pinned, c.eventDate ? "'" + c.eventDate : '', now, now, imageId]);
  return { id: id, title: c.title, body: c.body, priority: c.priority, pinned: c.pinned, eventDate: c.eventDate, created: now, updated: now, imageUrl: imageId ? imageUrl_(imageId) : '' };
}

function update_(id, item) {
  var row = findRow_(id);
  var c = clean_(item);
  var sheet = getSheet_();
  var now = new Date().toISOString();
  sheet.getRange(row, 2, 1, 5).setValues([[safe_(c.title), safe_(c.body), c.priority, c.pinned, c.eventDate ? "'" + c.eventDate : '']]);
  sheet.getRange(row, 8).setValue(now);
  // Picture: a new upload replaces the old one; removeImage deletes it; otherwise it stays.
  if (item.image || item.removeImage) {
    var oldId = String(sheet.getRange(row, 9).getValue() || '');
    var newId = item.image ? saveImage_(item.image, id) : '';
    sheet.getRange(row, 9).setValue(newId);
    if (oldId) trashImage_(oldId);
  }
  return rowToItem_(sheet.getRange(row, 1, 1, HEADERS.length).getValues()[0]);
}

function remove_(id) {
  var sheet = getSheet_();
  var row = findRow_(id);
  var imageId = String(sheet.getRange(row, 9).getValue() || '');
  sheet.deleteRow(row);
  if (imageId) trashImage_(imageId);
}

// ---------- Pictures (saved in a Drive folder, viewable by anyone with the link) ----------
function imageFolder_() {
  var props = PropertiesService.getScriptProperties();
  var fid = props.getProperty('IMAGE_FOLDER_ID');
  if (fid) { try { return DriveApp.getFolderById(fid); } catch (e) { /* folder was deleted: make a new one */ } }
  var folder = DriveApp.createFolder(IMAGE_FOLDER_NAME);
  props.setProperty('IMAGE_FOLDER_ID', folder.getId());
  return folder;
}

function saveImage_(img, announcementId) {
  var mime = String(img.mime || '');
  if (!IMAGE_TYPES[mime]) throw new Error('bad_image_type');
  var bytes;
  try { bytes = Utilities.base64Decode(String(img.data || '').replace(/^data:[^,]*,/, '')); } catch (e) { throw new Error('bad_image'); }
  if (!bytes.length) throw new Error('bad_image');
  if (bytes.length > MAX_IMAGE_BYTES) throw new Error('image_too_large');
  // Check the file really is that kind of picture (magic bytes), not just labelled as one.
  var b = function (i) { return (bytes[i] + 256) % 256; };
  var ok = (mime === 'image/jpeg' && b(0) === 0xFF && b(1) === 0xD8) ||
           (mime === 'image/png' && b(0) === 0x89 && b(1) === 0x50 && b(2) === 0x4E && b(3) === 0x47) ||
           (mime === 'image/webp' && b(8) === 0x57 && b(9) === 0x45 && b(10) === 0x42 && b(11) === 0x50);
  if (!ok) throw new Error('bad_image');
  var name = 'announcement-' + announcementId + '-' + Date.now() + '.' + IMAGE_TYPES[mime];
  var file = imageFolder_().createFile(Utilities.newBlob(bytes, mime, name));
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return file.getId();
}

function trashImage_(fileId) {
  try { DriveApp.getFileById(fileId).setTrashed(true); } catch (e) { /* already gone */ }
}

function imageUrl_(fileId) {
  return 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(fileId) + '&sz=w1600';
}

function findRow_(id) {
  var sheet = getSheet_();
  var last = sheet.getLastRow();
  if (last < 2 || !id) throw new Error('not_found');
  var ids = sheet.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 2;
  throw new Error('not_found');
}

// ---------- Reports (private messages to teachers) ----------
function getReportSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(REPORT_SHEET);
  if (!sh) {
    sh = ss.insertSheet(REPORT_SHEET);
    sh.getRange(1, 1, 1, REPORT_HEADERS.length).setValues([REPORT_HEADERS]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function submitReport_(req) {
  // Honeypot: a hidden field real people never fill in.
  if (req.website) return { ok: true };
  var message = String(req.message || '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, MAX_REPORT);
  if (message.length < 5) return { ok: false, error: 'too_short' };
  var nickname = String(req.nickname || '').replace(/[\r\n\t]/g, ' ').trim().slice(0, MAX_NICK);
  var category = REPORT_CATEGORIES.indexOf(req.category) >= 0 ? req.category : 'other';

  var cache = CacheService.getScriptCache();
  var count = Number(cache.get('report_count') || 0);
  if (count >= REPORT_LIMIT) return { ok: false, error: 'busy' };
  cache.put('report_count', String(count + 1), REPORT_WINDOW_SEC);

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    getReportSheet_().appendRow([Utilities.getUuid().slice(0, 8), new Date().toISOString(), category, safe_(nickname), safe_(message), 'new']);
  } finally { lock.releaseLock(); }
  return { ok: true };
}

function listReports_() {
  var sh = getReportSheet_();
  var last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, REPORT_HEADERS.length).getValues()
    .filter(function (r) { return r[0]; })
    .map(function (r) {
      return { id: String(r[0]), created: toIso_(r[1]), category: String(r[2]), nickname: String(r[3]), message: String(r[4]), status: r[5] === 'read' ? 'read' : 'new' };
    })
    .reverse();
}

function findReportRow_(id) {
  var sh = getReportSheet_();
  var last = sh.getLastRow();
  if (last < 2 || !id) throw new Error('not_found');
  var ids = sh.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 2;
  throw new Error('not_found');
}
function markReport_(id, status) { getReportSheet_().getRange(findReportRow_(id), 6).setValue(status === 'read' ? 'read' : 'new'); }
function deleteReport_(id) { getReportSheet_().deleteRow(findReportRow_(id)); }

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

// ---------- Air quality (IQAir) ----------
// Same city as the IQAir page linked on the site: https://www.iqair.com/th/air-quality/thailand/bangkok/bangkok
var AIR_CITY = { city: 'Bangkok', state: 'Bangkok', country: 'Thailand' };
var AIR_CACHE_KEY = 'air_v1';
var AIR_CACHE_SECONDS = 600; // at most one IQAir call every 10 minutes (free plan limit is about 500 a day)

function airQuality_() {
  var key = PropertiesService.getScriptProperties().getProperty('IQAIR_KEY');
  if (!key) return { ok: false, error: 'no_key' };
  var cache = CacheService.getScriptCache();
  var hit = cache.get(AIR_CACHE_KEY);
  if (hit) return JSON.parse(hit);
  try {
    var url = 'https://api.airvisual.com/v2/city?city=' + encodeURIComponent(AIR_CITY.city) +
      '&state=' + encodeURIComponent(AIR_CITY.state) + '&country=' + encodeURIComponent(AIR_CITY.country) +
      '&key=' + encodeURIComponent(key);
    var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    var d = JSON.parse(res.getContentText());
    var p = d && d.data && d.data.current && d.data.current.pollution;
    if (d.status !== 'success' || !p || typeof p.aqius !== 'number') return { ok: false, error: 'iqair_' + ((d && d.data && d.data.message) || res.getResponseCode()) };
    var out = { ok: true, aqi: p.aqius, main: p.mainus || '', ts: p.ts, city: d.data.city };
    cache.put(AIR_CACHE_KEY, JSON.stringify(out), AIR_CACHE_SECONDS);
    return out;
  } catch (err) {
    return { ok: false, error: 'iqair_fetch' };
  }
}
