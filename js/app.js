/* ===== B.D.N English Program — app logic (vanilla JS, LocalStorage) ===== */
(function () {
  'use strict';

  // ---------- Storage helpers ----------
  const KEY = (k) => 'bdn.' + k;
  const load = (k, fallback) => {
    try { const v = localStorage.getItem(KEY(k)); return v == null ? fallback : JSON.parse(v); }
    catch (e) { return fallback; }
  };
  const save = (k, v) => {
    try { localStorage.setItem(KEY(k), JSON.stringify(v)); return true; }
    catch (e) { toast(t('err.storage')); return false; }
  };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const todayISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };

  // ---------- i18n ----------
  const I18N = {
    en: {
      'nav.ann': 'Announcement', 'nav.timetable': 'Timetable', 'nav.calendar': 'Calendar', 'nav.report': 'Report', 'nav.focus': 'Focus', 'nav.teachers': 'Teachers', 'nav.sat': 'Saturday',
      'hero.eyebrow': 'Grade 7 · English Program', 'hero.title': 'Welcome to your study hub',
      'hero.sub': 'Read class announcements, check the class calendar, send a private message to your teacher and check your grades, all in one place.',
      'hero.grades': 'Open Grade Tracker', 'hero.gradesNote': 'Sign in with your school (bodindechanon.ac.th) Google account.',
      'hero.sgs': 'Sign in to SGS (scores)', 'hero.sgsHow': 'How to sign in to SGS',
      'hero.sgsStep1': 'Username: your student ID number', 'hero.sgsStep2': 'Password: the student’s 13-digit national ID number',
      'hero.sgsStep3': 'Press “เข้าสู่ระบบ” (Sign in)', 'hero.sgsNote': 'Note: some teachers may not have entered scores for their subject yet.', 'hero.sgsHome': 'SGS home page ↗',
      'hero.ann': 'announcements', 'hero.pinned': 'pinned', 'hero.pomos': 'focus sessions today',
      'ann.title': 'Announcement', 'ann.refresh': 'Refresh', 'ann.empty': 'No announcements right now.',
      'ann.notSetup': 'Announcements from teachers will show here once the teacher connects the announcement sheet.',
      'ann.offline': 'Could not reach the announcement board. Showing the last saved copy.', 'ann.loading': 'Loading announcements…',
      'ann.important': 'Important', 'ann.pinned': 'Pinned', 'ann.posted': 'Posted', 'ann.event': 'Date', 'ann.enlarge': 'View larger picture',
      'pomo.title': 'Focus Timer', 'pomo.focus': 'Focus 25', 'pomo.break': 'Break 5', 'pomo.start': 'Start', 'pomo.pause': 'Pause', 'pomo.resume': 'Resume', 'pomo.reset': 'Reset',
      'pomo.labelFocus': 'Time to focus', 'pomo.labelBreak': 'Take a break', 'pomo.doneFocus': 'Great focus! Time for a 5-minute break.', 'pomo.doneBreak': 'Break over. Ready to focus again?',
      'tt.title': 'Class Timetable', 'tt.day': 'Day / Time', 'tt.period': 'Period', 'tt.now': 'Now', 'tt.today': 'Today', 'tt.room': 'Room', 'tt.free': 'No class',
      'tt.nowIs': 'Now: ', 'tt.next': 'Next: ', 'tt.done': 'Classes are over for today', 'tt.weekend': 'No classes today 🎉',
      'tt.days': ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      'sat.title': 'Saturday Classes', 'sat.no': 'Class', 'sat.next': 'Next class', 'sat.today': 'Today', 'sat.now': 'Now', 'sat.done': 'Done',
      'sat.nextLine': 'Next Saturday class: ', 'sat.todayLine': 'Saturday class today', 'sat.over': 'All Saturday classes are finished 🎉',
      'sat.showPast': 'Show past classes', 'sat.hidePast': 'Hide past classes',
      'cal.title': 'Class Calendar', 'cal.open': 'Open in Google Calendar ↗', 'cal.add': '+ Add to my Google Calendar', 'cal.ics': 'Download .ics (Apple / Outlook)',
      'cal.subscribe': 'Subscribe on iPhone / Mac',
      'cal.help': 'Adding the calendar keeps it up to date automatically. The .ics file is a one-time copy.',
      'rep.title': 'Message your teacher', 'rep.privacy': '🔒 Only teachers can read this. It is not shown on the website. You don’t have to give your name. If someone is in danger, tell a teacher or a parent in person right away.',
      'rep.cat': 'Topic', 'rep.cat.class': 'Question about class', 'rep.cat.friend': 'Problem with a classmate', 'rep.cat.school': 'Something at school', 'rep.cat.site': 'Problem with this website', 'rep.cat.other': 'Other',
      'rep.msg': 'Write your message… (no passwords or phone numbers)', 'rep.name': 'Name or nickname (optional)', 'rep.send': 'Send to teacher',
      'rep.sending': 'Sending…', 'rep.sent': 'Sent! Only your teacher will see it. Thank you.', 'rep.fail': 'Could not send. Please try again later or tell your teacher in person.',
      'rep.busy': 'Too many messages right now. Please try again in a few minutes.', 'rep.short': 'Please write a little more (at least 5 characters).', 'rep.off': 'Messages will work once the teacher connects the announcement sheet.',
      'tea.title': 'Our Teachers', 'tea.placeholder': 'Sample',
      'tea.privacy': '🔒 Teacher photos are shown only with each teacher’s permission.',
      'air.title': 'Air Quality (PM2.5)', 'air.refresh': 'Refresh', 'air.more': 'Details on IQAir ↗', 'nav.air': 'PM2.5',
      'air.loading': 'Loading air quality…', 'air.fail': 'Could not load air quality right now. Please try again later.',
      'air.stale': 'Could not update. Showing the last reading.', 'air.updated': 'Updated', 'air.src': 'Source',
      'air.srcOM': 'Open-Meteo (model estimate)', 'air.srcIQ': 'IQAir', 'air.main': 'Main pollutant', 'air.aqi': 'US AQI', 'air.pm25': 'PM2.5', 'air.pm10': 'PM10',
      'air.l1': 'Good', 'air.l2': 'Moderate', 'air.l3': 'Unhealthy for sensitive groups', 'air.l4': 'Unhealthy', 'air.l5': 'Very unhealthy', 'air.l6': 'Hazardous',
      'air.a1': 'Great day for outdoor activities.',
      'air.a2': 'OK for most people. If you have asthma or allergies, take it easy outdoors.',
      'air.a3': 'If you have asthma or allergies, wear a mask and spend less time outdoors.',
      'air.a4': 'Wear an N95 mask outdoors and keep outdoor activities short.',
      'air.a5': 'Stay indoors as much as you can. Wear an N95 mask if you go out.',
      'air.a6': 'Stay indoors and keep windows closed.',
      'footer.admin': 'Teacher login', 'err.storage': 'Storage is full.'
    },
    th: {
      'nav.ann': 'ประกาศ', 'nav.timetable': 'ตารางเรียน', 'nav.calendar': 'ปฏิทิน', 'nav.report': 'แจ้งคุณครู', 'nav.focus': 'จับเวลา', 'nav.teachers': 'คุณครู', 'nav.sat': 'เรียนวันเสาร์',
      'hero.eyebrow': 'มัธยมศึกษาปีที่ 1 · English Program', 'hero.title': 'ยินดีต้อนรับสู่พื้นที่การเรียนของคุณ',
      'hero.sub': 'อ่านประกาศของห้อง ดูปฏิทินของห้อง ส่งข้อความลับถึงคุณครู และดูคะแนนได้ในที่เดียว',
      'hero.grades': 'เปิดระบบติดตามคะแนน', 'hero.gradesNote': 'เข้าสู่ระบบด้วยบัญชี Google ของโรงเรียน (bodindechanon.ac.th)',
      'hero.sgs': 'เข้าสู่ระบบ SGS (ดูคะแนน)', 'hero.sgsHow': 'วิธีเข้าใช้ SGS',
      'hero.sgsStep1': 'ชื่อผู้ใช้ (Username): เลขประจำตัวนักเรียน', 'hero.sgsStep2': 'รหัสผ่าน (Password): เลขประจำตัวประชาชน 13 หลักของนักเรียน',
      'hero.sgsStep3': 'กดปุ่ม “เข้าสู่ระบบ”', 'hero.sgsNote': '*หมายเหตุ ในบางรายวิชาครูผู้สอนยังไม่ได้ลงคะแนน', 'hero.sgsHome': 'หน้าแรก SGS ↗',
      'hero.ann': 'ประกาศ', 'hero.pinned': 'ปักหมุด', 'hero.pomos': 'รอบโฟกัสวันนี้',
      'ann.title': 'ประกาศ', 'ann.refresh': 'รีเฟรช', 'ann.empty': 'ยังไม่มีประกาศในตอนนี้',
      'ann.notSetup': 'ประกาศจากคุณครูจะแสดงที่นี่ เมื่อคุณครูเชื่อมต่อชีตประกาศแล้ว',
      'ann.offline': 'เชื่อมต่อกระดานประกาศไม่ได้ กำลังแสดงข้อมูลที่บันทึกไว้ล่าสุด', 'ann.loading': 'กำลังโหลดประกาศ…',
      'ann.important': 'สำคัญ', 'ann.pinned': 'ปักหมุด', 'ann.posted': 'ประกาศเมื่อ', 'ann.event': 'วันที่', 'ann.enlarge': 'ดูรูปขนาดใหญ่',
      'pomo.title': 'จับเวลาโฟกัส', 'pomo.focus': 'โฟกัส 25', 'pomo.break': 'พัก 5', 'pomo.start': 'เริ่ม', 'pomo.pause': 'หยุดชั่วคราว', 'pomo.resume': 'ทำต่อ', 'pomo.reset': 'เริ่มใหม่',
      'pomo.labelFocus': 'ได้เวลาโฟกัส', 'pomo.labelBreak': 'พักสักครู่', 'pomo.doneFocus': 'เยี่ยมมาก! พัก 5 นาทีกัน', 'pomo.doneBreak': 'หมดเวลาพัก พร้อมโฟกัสต่อหรือยัง?',
      'tt.title': 'ตารางเรียน', 'tt.day': 'วัน/เวลา', 'tt.period': 'คาบที่', 'tt.now': 'ตอนนี้', 'tt.today': 'วันนี้', 'tt.room': 'ห้อง', 'tt.free': 'ไม่มีคาบเรียน',
      'tt.nowIs': 'ตอนนี้: ', 'tt.next': 'ถัดไป: ', 'tt.done': 'วันนี้เรียนครบแล้ว', 'tt.weekend': 'วันนี้ไม่มีเรียน 🎉',
      'tt.days': ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'],
      'sat.title': 'ตารางเรียนวันเสาร์', 'sat.no': 'ครั้งที่', 'sat.next': 'ครั้งถัดไป', 'sat.today': 'วันนี้', 'sat.now': 'ตอนนี้', 'sat.done': 'เรียนแล้ว',
      'sat.nextLine': 'เรียนวันเสาร์ครั้งถัดไป: ', 'sat.todayLine': 'วันนี้มีเรียนวันเสาร์', 'sat.over': 'เรียนวันเสาร์ครบทุกครั้งแล้ว 🎉',
      'sat.showPast': 'ดูครั้งที่เรียนไปแล้ว', 'sat.hidePast': 'ซ่อนครั้งที่เรียนไปแล้ว',
      'cal.title': 'ปฏิทินของห้อง', 'cal.open': 'เปิดใน Google ปฏิทิน ↗', 'cal.add': '+ เพิ่มลงใน Google ปฏิทินของฉัน', 'cal.ics': 'ดาวน์โหลด .ics (Apple / Outlook)',
      'cal.subscribe': 'ติดตามบน iPhone / Mac',
      'cal.help': 'การเพิ่มปฏิทินจะอัปเดตให้อัตโนมัติ ส่วนไฟล์ .ics เป็นสำเนาครั้งเดียว',
      'rep.title': 'ส่งข้อความถึงคุณครู', 'rep.privacy': '🔒 มีเพียงคุณครูเท่านั้นที่อ่านได้ ข้อความจะไม่แสดงบนเว็บไซต์ ไม่ต้องใส่ชื่อก็ได้ ถ้ามีใครกำลังตกอยู่ในอันตราย ให้บอกคุณครูหรือผู้ปกครองทันที',
      'rep.cat': 'หัวข้อ', 'rep.cat.class': 'คำถามเรื่องการเรียน', 'rep.cat.friend': 'ปัญหากับเพื่อนในห้อง', 'rep.cat.school': 'เรื่องที่โรงเรียน', 'rep.cat.site': 'ปัญหาของเว็บไซต์นี้', 'rep.cat.other': 'อื่น ๆ',
      'rep.msg': 'เขียนข้อความ… (ห้ามใส่รหัสผ่านหรือเบอร์โทร)', 'rep.name': 'ชื่อหรือชื่อเล่น (ไม่ใส่ก็ได้)', 'rep.send': 'ส่งถึงคุณครู',
      'rep.sending': 'กำลังส่ง…', 'rep.sent': 'ส่งแล้ว! มีเพียงคุณครูที่เห็นข้อความนี้ ขอบคุณนะ', 'rep.fail': 'ส่งไม่สำเร็จ ลองใหม่ภายหลัง หรือบอกคุณครูโดยตรง',
      'rep.busy': 'มีข้อความเข้ามามากเกินไป ลองใหม่ในอีกไม่กี่นาที', 'rep.short': 'กรุณาเขียนเพิ่มอีกนิด (อย่างน้อย 5 ตัวอักษร)', 'rep.off': 'จะส่งข้อความได้เมื่อคุณครูเชื่อมต่อชีตประกาศแล้ว',
      'tea.title': 'ครูของเรา', 'tea.placeholder': 'ตัวอย่าง',
      'tea.privacy': '🔒 แสดงรูปคุณครูเฉพาะเมื่อได้รับอนุญาตจากคุณครูแต่ละท่านแล้วเท่านั้น',
      'air.title': 'ค่าฝุ่น PM2.5', 'air.refresh': 'รีเฟรช', 'air.more': 'ดูรายละเอียดที่ IQAir ↗', 'nav.air': 'ค่าฝุ่น',
      'air.loading': 'กำลังโหลดค่าฝุ่น…', 'air.fail': 'โหลดค่าฝุ่นไม่ได้ในตอนนี้ ลองใหม่ภายหลัง',
      'air.stale': 'อัปเดตไม่ได้ กำลังแสดงค่าล่าสุดที่บันทึกไว้', 'air.updated': 'อัปเดตเมื่อ', 'air.src': 'ที่มา',
      'air.srcOM': 'Open-Meteo (ค่าประมาณจากแบบจำลอง)', 'air.srcIQ': 'IQAir', 'air.main': 'มลพิษหลัก', 'air.aqi': 'US AQI', 'air.pm25': 'PM2.5', 'air.pm10': 'PM10',
      'air.l1': 'ดี', 'air.l2': 'ปานกลาง', 'air.l3': 'มีผลต่อกลุ่มเสี่ยง', 'air.l4': 'มีผลต่อสุขภาพ', 'air.l5': 'มีผลต่อสุขภาพมาก', 'air.l6': 'อันตราย',
      'air.a1': 'อากาศดี ทำกิจกรรมกลางแจ้งได้ตามปกติ',
      'air.a2': 'คนทั่วไปทำกิจกรรมได้ตามปกติ ถ้าเป็นภูมิแพ้หรือหอบหืด ควรลดกิจกรรมกลางแจ้ง',
      'air.a3': 'ถ้าเป็นภูมิแพ้หรือหอบหืด ควรสวมหน้ากากและลดเวลาอยู่กลางแจ้ง',
      'air.a4': 'สวมหน้ากาก N95 เมื่ออยู่กลางแจ้ง และลดกิจกรรมกลางแจ้ง',
      'air.a5': 'อยู่ในอาคารให้มากที่สุด ถ้าต้องออกไปข้างนอกให้สวมหน้ากาก N95',
      'air.a6': 'งดออกนอกอาคาร และปิดประตูหน้าต่าง',
      'footer.admin': 'สำหรับคุณครู', 'err.storage': 'พื้นที่เก็บข้อมูลเต็ม'
    }
  };
  let lang = load('lang', 'en');
  const t = (k) => (I18N[lang][k] !== undefined ? I18N[lang][k] : I18N.en[k] || k);
  const CONFIG = window.BDN_CONFIG || {};

  function applyLang() {
    document.documentElement.lang = lang;
    $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    $('#langToggle').textContent = lang === 'en' ? 'TH' : 'EN';
    renderDate(); renderAnnouncements(); renderTimetable(); renderSaturday(); renderCalendar(); renderGallery(); renderPomo(); renderAir();
  }
  $('#langToggle').addEventListener('click', () => { lang = lang === 'en' ? 'th' : 'en'; save('lang', lang); applyLang(); });

  // ---------- Toast ----------
  let toastTimer;
  function toast(msg) {
    const el = $('#toast'); el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  // ---------- Header: date, theme, mobile menu ----------
  function renderDate() {
    const locale = lang === 'th' ? 'th-TH' : 'en-GB';
    $('#today').textContent = new Date().toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }
  setInterval(renderDate, 60 * 1000);
  $('#themeToggle').addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('bdn.theme', next);
  });
  $('#menuToggle').addEventListener('click', () => $('#nav').classList.toggle('open'));
  $$('#nav a').forEach((a) => a.addEventListener('click', () => $('#nav').classList.remove('open')));
  $('#year').textContent = new Date().getFullYear();

  // ---------- Announcements (posted by teachers on admin.html, read-only here) ----------
  const ANN_API = (CONFIG.announcementsApi || '').trim();
  let announcements = load('annCache', []);
  let annState = ANN_API ? 'loading' : 'notSetup';

  function fmtDate(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(lang === 'th' ? 'th-TH' : 'en-GB', { day: 'numeric', month: 'short' });
  }
  function fmtDateTime(iso) {
    const d = new Date(iso); if (isNaN(d)) return '';
    return d.toLocaleDateString(lang === 'th' ? 'th-TH' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  // Escape first, then turn plain URLs into links and line breaks into <br>.
  function richText(s) {
    return esc(s).replace(/https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"]/g, (u) => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`).replace(/\n/g, '<br>');
  }
  const safeImg = (u) => (typeof u === 'string' && u.startsWith('https://drive.google.com/') ? u : '');
  $('#annList').addEventListener('click', (e) => {
    const b = e.target.closest('.ann-img-btn'); if (!b) return;
    $('#imgViewImg').src = b.dataset.full; $('#imgView').showModal();
  });
  $('#imgView').addEventListener('click', () => $('#imgView').close());
  function renderAnnouncements() {
    const list = $('#annList'); const empty = $('#annEmpty');
    list.innerHTML = announcements.map((a) => `<li class="ann ${a.pinned ? 'pinned' : ''} ${a.priority === 'important' ? 'important' : ''}">
        <div class="ann-head">
          <span class="ann-title">${a.pinned ? '📌 ' : ''}${esc(a.title)}</span>
          ${a.priority === 'important' ? `<span class="tag prio-high">${t('ann.important')}</span>` : ''}
        </div>
        ${a.body ? `<div class="ann-body">${richText(a.body)}</div>` : ''}
        ${safeImg(a.imageUrl) ? `<button class="ann-img-btn" data-full="${esc(safeImg(a.imageUrl).replace('sz=w1600', 'sz=w2400'))}" aria-label="${t('ann.enlarge')}"><img class="ann-img" src="${esc(safeImg(a.imageUrl))}" alt="" loading="lazy" referrerpolicy="no-referrer" /></button>` : ''}
        <div class="task-meta">
          ${a.eventDate ? `<span class="tag" style="--c:var(--blue)">📅 ${t('ann.event')} ${fmtDate(a.eventDate)}</span>` : ''}
          <span>${t('ann.posted')} ${fmtDateTime(a.created)}</span>
        </div>
      </li>`).join('');
    let msg = '';
    if (annState === 'notSetup') msg = t('ann.notSetup');
    else if (annState === 'loading' && !announcements.length) msg = t('ann.loading');
    else if (annState === 'offline') msg = t('ann.offline');
    else if (!announcements.length) msg = t('ann.empty');
    empty.textContent = msg; empty.style.display = msg ? 'block' : 'none';
    $('#statAnn').textContent = announcements.length;
    $('#statPinned').textContent = announcements.filter((a) => a.pinned).length;
  }
  function fetchAnnouncements() {
    if (!ANN_API) return;
    fetch(ANN_API + (ANN_API.includes('?') ? '&' : '?') + 'action=list')
      .then((r) => r.json())
      .then((d) => {
        if (!d.ok) throw new Error(d.error);
        announcements = d.items || []; save('annCache', announcements); annState = 'ok'; renderAnnouncements();
      })
      .catch(() => { annState = 'offline'; renderAnnouncements(); });
  }
  $('#annRefresh').addEventListener('click', fetchAnnouncements);
  fetchAnnouncements();
  setInterval(fetchAnnouncements, 5 * 60 * 1000);

  // ---------- Pomodoro ----------
  const DUR = { focus: 25 * 60, break: 5 * 60 };
  const CIRC = 2 * Math.PI * 52;
  const ring = $('#ringFg'); ring.style.strokeDasharray = CIRC;
  const pomo = { mode: 'focus', remaining: DUR.focus, running: false, endAt: 0, timer: null };
  let pomoStats = load('pomoStats', { date: todayISO(), count: 0 });
  if (pomoStats.date !== todayISO()) pomoStats = { date: todayISO(), count: 0 };

  function renderPomo() {
    const m = Math.floor(pomo.remaining / 60), s = pomo.remaining % 60;
    const txt = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    $('#pomoTime').textContent = txt;
    $('#pomoLabel').textContent = t(pomo.mode === 'focus' ? 'pomo.labelFocus' : 'pomo.labelBreak');
    ring.style.strokeDashoffset = CIRC * (1 - pomo.remaining / DUR[pomo.mode]);
    $('#focus').classList.toggle('is-break', pomo.mode === 'break');
    $('#pomoStart').textContent = pomo.running ? t('pomo.pause') : (pomo.remaining < DUR[pomo.mode] ? t('pomo.resume') : t('pomo.start'));
    $$('.pomo-modes .chip').forEach((c) => c.classList.toggle('active', c.dataset.mode === pomo.mode));
    $('#statPomo').textContent = pomoStats.count;
    document.title = pomo.running ? `${txt} · B.D.N English Program` : 'B.D.N English Program';
  }
  function tick() {
    pomo.remaining = Math.max(0, Math.round((pomo.endAt - Date.now()) / 1000));
    if (pomo.remaining === 0) {
      stopPomo(); beep();
      if (pomo.mode === 'focus') {
        pomoStats.count++; save('pomoStats', pomoStats); toast(t('pomo.doneFocus')); setMode('break');
      } else { toast(t('pomo.doneBreak')); setMode('focus'); }
    }
    renderPomo();
  }
  function startPomo() { pomo.running = true; pomo.endAt = Date.now() + pomo.remaining * 1000; pomo.timer = setInterval(tick, 250); renderPomo(); }
  function stopPomo() { pomo.running = false; clearInterval(pomo.timer); renderPomo(); }
  function setMode(mode) { stopPomo(); pomo.mode = mode; pomo.remaining = DUR[mode]; renderPomo(); }
  $('#pomoStart').addEventListener('click', () => (pomo.running ? stopPomo() : startPomo()));
  $('#pomoReset').addEventListener('click', () => setMode(pomo.mode));
  $$('.pomo-modes .chip').forEach((c) => c.addEventListener('click', () => setMode(c.dataset.mode)));
  function beep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.25, 0.5].forEach((d) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(0.0001, ctx.currentTime + d);
        g.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + d + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + d + 0.2);
        o.start(ctx.currentTime + d); o.stop(ctx.currentTime + d + 0.22);
      });
    } catch (e) { /* audio not available */ }
  }

  // ---------- Timetable (read-only, data in js/timetable.js) ----------
  const TT = window.BDN_TIMETABLE;
  const toMin = (hm) => { const [h, m] = hm.split(':').map(Number); return h * 60 + m; };
  function bangkokNow() { // timetable times are Thailand time, whatever the viewer's device says
    const d = new Date(Date.now() + 7 * 3600e3);
    return { day: d.getUTCDay(), min: d.getUTCHours() * 60 + d.getUTCMinutes() };
  }
  function ttCell(c) {
    if (!c) return '';
    return `${c.code ? `<span class="tt-code">${esc(c.code)}</span>` : ''}<span class="tt-name">${esc(c.name || '')}</span>` +
      `${c.teacher ? `<span class="tt-teacher">${esc(c.teacher)}</span>` : ''}${c.room ? `<span class="tt-room">${esc(c.room)}</span>` : ''}`;
  }
  const ttLabel = (c) => (c ? [c.code, c.name].filter(Boolean).join(' ') : '');
  function renderTimetable() {
    if (!TT) { $('#timetable').classList.add('hidden'); return; }
    const now = bangkokNow(); const isSchoolDay = now.day >= 1 && now.day <= 5;
    const inSlot = (start, end) => isSchoolDay && now.min >= toMin(start) && now.min < toMin(end);
    const days = [1, 2, 3, 4, 5]; const dn = t('tt.days'); const lunchN = TT.lunch && TT.lunch.period;
    $('#ttSub').textContent = TT.title ? (TT.title[lang] || TT.title.en) : '';

    // Desktop table
    let h = `<thead><tr><th class="tt-corner">${t('tt.day')}</th>` +
      `<th class="${inSlot(TT.homeroom.start, TT.homeroom.end) ? 'tt-now-col' : ''}"><span class="tt-time">${TT.homeroom.start}–${TT.homeroom.end}</span>${esc(TT.homeroom[lang] || TT.homeroom.en)}</th>` +
      TT.periods.map((p) => `<th class="${inSlot(p.start, p.end) ? 'tt-now-col' : ''}"><span class="tt-time">${p.start}–${p.end}</span>${t('tt.period')} ${p.n}</th>`).join('') + '</tr></thead><tbody>';
    days.forEach((d, i) => {
      const today = isSchoolDay && d === now.day; const cells = TT.days[d] || {};
      h += `<tr class="${today ? 'tt-today' : ''}"><th scope="row">${esc(dn[d])}${today ? `<small>${t('tt.today')}</small>` : ''}</th>`;
      h += `<td class="tt-homeroom ${today && inSlot(TT.homeroom.start, TT.homeroom.end) ? 'tt-now' : ''}">${esc(TT.homeroom[lang] || TT.homeroom.en)}</td>`;
      for (let k = 0; k < TT.periods.length; k++) {
        const p = TT.periods[k];
        if (p.n === lunchN) {
          if (i === 0) h += `<td class="tt-lunch" rowspan="${days.length}"><span>${esc(TT.lunch[lang] || TT.lunch.en)}</span></td>`;
          continue;
        }
        const c = cells[p.n]; const span = (c && c.span) || 1;
        const end = TT.periods[Math.min(k + span - 1, TT.periods.length - 1)].end;
        const nowHere = today && inSlot(p.start, end);
        h += `<td${span > 1 ? ` colspan="${span}"` : ''} class="${c ? (c.code ? '' : 'tt-plain') : 'tt-empty'} ${nowHere ? 'tt-now' : ''}">${ttCell(c)}${nowHere ? `<span class="tt-badge">${t('tt.now')}</span>` : ''}</td>`;
        k += span - 1;
      }
      h += '</tr>';
    });
    $('#ttTable').innerHTML = h + '</tbody>';

    // Phone view: one card per day, today opened
    const openDay = isSchoolDay ? now.day : 1;
    $('#ttDays').innerHTML = days.map((d) => {
      const today = isSchoolDay && d === now.day; const cells = TT.days[d] || {};
      const rows = [`<li class="${today && inSlot(TT.homeroom.start, TT.homeroom.end) ? 'tt-now' : ''}"><span class="tt-time">${TT.homeroom.start}–${TT.homeroom.end}</span><div>${esc(TT.homeroom[lang] || TT.homeroom.en)}</div></li>`];
      TT.periods.forEach((p) => {
        const c = cells[p.n]; const nowHere = today && inSlot(p.start, p.end);
        if (p.n === lunchN) rows.push(`<li class="tt-lunch-row ${nowHere ? 'tt-now' : ''}"><span class="tt-time">${p.start}–${p.end}</span><div>🍱 ${esc(TT.lunch[lang] || TT.lunch.en)}</div></li>`);
        else if (c) rows.push(`<li class="${nowHere ? 'tt-now' : ''}"><span class="tt-time">${p.start}–${p.end}<small>${t('tt.period')} ${p.n}</small></span><div>${ttCell(c)}${nowHere ? `<span class="tt-badge">${t('tt.now')}</span>` : ''}</div></li>`);
      });
      return `<details class="tt-day ${today ? 'tt-today' : ''}" ${d === openDay ? 'open' : ''}><summary>${esc(dn[d])}${today ? ` <small>${t('tt.today')}</small>` : ''}</summary><ul>${rows.join('')}</ul></details>`;
    }).join('');

    // "Now / Next" line
    let line = t('tt.weekend');
    if (isSchoolDay) {
      const cells = TT.days[now.day] || {};
      const slots = [{ start: TT.homeroom.start, end: TT.homeroom.end, label: TT.homeroom[lang] || TT.homeroom.en }]
        .concat(TT.periods.map((p) => ({ start: p.start, end: p.end, label: p.n === lunchN ? (TT.lunch[lang] || TT.lunch.en) : ttLabel(cells[p.n]) })))
        .filter((x) => x.label);
      const cur = slots.find((x) => inSlot(x.start, x.end)); const next = slots.find((x) => toMin(x.start) > now.min);
      line = cur ? t('tt.nowIs') + cur.label + (next ? ' · ' + t('tt.next') + next.label + ' (' + next.start + ')' : '')
        : next ? t('tt.next') + next.label + ' (' + next.start + ')' : t('tt.done');
    }
    $('#ttNow').textContent = line;
  }
  setInterval(renderTimetable, 60 * 1000);

  // ---------- Saturday classes (read-only, data in js/saturday.js) ----------
  const SAT = window.BDN_SATURDAY;
  let satShowPast = false;
  const bangkokISO = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
  const satPick = (v) => (v && typeof v === 'object' ? (v[lang] || v.th || v.en || '') : (v || ''));
  function satDate(iso, opts) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString(lang === 'th' ? 'th-TH' : 'en-GB', Object.assign({ timeZone: 'UTC' }, opts));
  }
  function satTag(key) {
    const s = (SAT.subjects || {})[key];
    if (!s) return `<span class="sat-tag">${esc(key)}</span>`;
    return `<span class="sat-tag" style="--c:${esc(s.color || '#5798d7')}">${esc(satPick(s))}</span>`;
  }
  function renderSaturday() {
    const box = $('#saturday');
    if (!SAT || !Array.isArray(SAT.sessions) || !SAT.sessions.length) { box.classList.add('hidden'); return; }
    const today = bangkokISO(); const nowMin = bangkokNow().min;
    const slots = SAT.slots || []; const lastEnd = slots.length ? toMin(slots[slots.length - 1].end) : 24 * 60;
    const sessions = SAT.sessions.slice().sort((a, b) => a.date.localeCompare(b.date));
    // A session is "past" once its last class has ended; the first one that isn't is the next class.
    const isPast = (s) => s.date < today || (s.date === today && nowMin >= lastEnd);
    const next = sessions.find((s) => !isPast(s));
    const pastCount = sessions.filter(isPast).length;

    $('#satSub').textContent = [satPick(SAT.title), satPick(SAT.place)].filter(Boolean).join(' · ');

    $('#satList').innerHTML = sessions.map((s, i) => {
      const past = isPast(s); const isNext = s === next; const isToday = s.date === today;
      if (past && !satShowPast) return '';
      const badge = isToday && !past ? t('sat.today') : isNext ? t('sat.next') : past ? t('sat.done') : '';
      const rows = slots.map((sl, k) => {
        const nowHere = isToday && nowMin >= toMin(sl.start) && nowMin < toMin(sl.end);
        const key = (s.classes || [])[k];
        let row = `<li class="${nowHere ? 'sat-now' : ''}"><span class="tt-time">${sl.start}–${sl.end}</span>${key ? satTag(key) : ''}` +
          `${nowHere ? `<span class="tt-badge">${t('sat.now')}</span>` : ''}</li>`;
        if (k === 0 && SAT.break && slots.length > 1) row += `<li class="sat-break"><span class="tt-time">${SAT.break.start}–${SAT.break.end}</span><span>☕ ${esc(satPick(SAT.break))}</span></li>`;
        return row;
      }).join('');
      return `<li class="sat-day ${past ? 'sat-past' : ''} ${isNext ? 'sat-next' : ''}">
        <div class="sat-date"><small>${t('sat.no')} ${i + 1}</small><strong>${esc(satDate(s.date, { day: 'numeric', month: 'short', year: '2-digit' }))}</strong>${badge ? `<span class="sat-badge">${badge}</span>` : ''}</div>
        <ul class="sat-slots">${rows}</ul>${s.note ? `<p class="tiny sat-note">${esc(satPick(s.note))}</p>` : ''}</li>`;
    }).join('');

    const more = $('#satPastToggle');
    more.classList.toggle('hidden', !pastCount);
    more.textContent = (satShowPast ? t('sat.hidePast') : t('sat.showPast')) + (satShowPast ? '' : ` (${pastCount})`);
    $('#satNext').textContent = !next ? t('sat.over') : next.date === today ? t('sat.todayLine')
      : t('sat.nextLine') + satDate(next.date, { weekday: 'short', day: 'numeric', month: 'short' });
  }
  $('#satPastToggle').addEventListener('click', () => { satShowPast = !satShowPast; renderSaturday(); });
  setInterval(renderSaturday, 60 * 1000);

  // ---------- Class calendar (view + export; the calendar itself is set in js/config.js) ----------
  const CAL_ID = (CONFIG.calendarId || '').trim();
  function setupCalendarLinks() {
    const id = encodeURIComponent(CAL_ID);
    const ics = `https://calendar.google.com/calendar/ical/${id}/public/basic.ics`;
    $('#calOpen').href = `https://calendar.google.com/calendar/embed?src=${id}&ctz=Asia%2FBangkok`;
    $('#calAdd').href = `https://calendar.google.com/calendar/render?cid=${id}`;
    $('#calIcs').href = ics;
    $('#calWebcal').href = ics.replace(/^https:/, 'webcal:');
  }
  function renderCalendar() {
    if (!CAL_ID) { $('#calendar').classList.add('hidden'); return; }
    const u = new URL('https://calendar.google.com/calendar/embed');
    u.searchParams.set('src', CAL_ID);
    u.searchParams.set('ctz', 'Asia/Bangkok');
    u.searchParams.set('hl', lang === 'th' ? 'th' : 'en');
    u.searchParams.set('mode', 'WEEK');
    const wrap = $('#calWrap'); const iframe = wrap.querySelector('iframe');
    if (iframe && iframe.src === u.toString()) return;
    wrap.innerHTML = `<iframe src="${esc(u.toString())}" loading="lazy" title="Google Calendar"></iframe>`;
  }
  if (CAL_ID) setupCalendarLinks();

  // Little confetti burst (skipped when the device asks for reduced motion)
  function confetti(el) {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect(); const colors = ['#b9c255', '#5798d7', '#e08a3f', '#d0659f', '#8a6fd1', '#2fa3a8'];
    for (let i = 0; i < 28; i++) {
      const c = document.createElement('span'); c.className = 'confetti';
      const a = Math.random() * Math.PI * 2; const d = 80 + Math.random() * 140;
      c.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;background:${colors[i % colors.length]};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - 60}px;--r:${Math.random() * 720 - 360}deg`;
      document.body.appendChild(c); setTimeout(() => c.remove(), 1500);
    }
  }

  // ---------- Private message to teacher (stored in the Reports sheet; only admins can read) ----------
  $('#repForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const status = $('#repStatus'); const btn = $('#repSend');
    const message = $('#repMsg').value.trim();
    if (!ANN_API) { status.textContent = t('rep.off'); return; }
    if (message.length < 5) { status.textContent = t('rep.short'); return; }
    btn.disabled = true; status.textContent = t('rep.sending');
    const body = { action: 'report', category: $('#repCat').value, message, nickname: $('#repName').value.trim(), website: $('#repHp').value };
    fetch(ANN_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) })
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) { $('#repForm').reset(); status.textContent = t('rep.sent'); confetti($('#repSend')); }
        else status.textContent = t(d.error === 'busy' ? 'rep.busy' : 'rep.fail');
      })
      .catch(() => { status.textContent = t('rep.fail'); })
      .finally(() => { btn.disabled = false; });
  });

  // ---------- Teachers gallery (data in js/teachers.js) ----------
  const teachers = Array.isArray(window.BDN_TEACHERS) ? window.BDN_TEACHERS : [];
  const PALETTE = ['#5798d7', '#9aa43a', '#3a79b8', '#7a8a2a', '#4f86c6', '#6d8fb3'];
  const initials = (n) => (n || '?').trim().replace(/^(teacher|kru|ครู)\s*/i, '').slice(0, 2).toUpperCase();
  const colorFor = (n) => PALETTE[[...(n || '')].reduce((a, c) => a + c.charCodeAt(0), 0) % PALETTE.length];
  const pick = (v) => (v && typeof v === 'object' ? (v[lang] || v.en || '') : (v || ''));

  function teacherCard(x) {
    const name = pick(x.name); const role = pick(x.role);
    const photo = x.photo ? `<img src="${esc(x.photo)}" alt="${esc(name)}" loading="lazy" onerror="this.nextElementSibling.style.display='';this.remove()" />` : '';
    return `<div class="stu">
      ${x.placeholder ? `<span class="badge">${t('tea.placeholder')}</span>` : ''}
      <div class="avatar" style="--c:${colorFor(name)}">${photo}<span${photo ? ' style="display:none"' : ''}>${esc(initials(name))}</span></div>
      <div class="nick">${esc(name)}</div>
      ${role ? `<div class="no">${esc(role)}</div>` : ''}
    </div>`;
  }
  function renderGallery() {
    $('#gallery').innerHTML = teachers.map(teacherCard).join('');
  }

  // ---------- Air quality / PM2.5 (settings in js/config.js → airQuality) ----------
  const AIR = Object.assign({ lat: 13.805, lon: 100.472, place: { en: 'Bang Kruai, Nonthaburi', th: 'บางกรวย นนทบุรี' }, iqairPlace: { en: 'Bang Kruai area (IQAir)', th: 'พื้นที่บางกรวย (IQAir)' } }, CONFIG.airQuality || {});
  // US AQI bands (same scale IQAir shows)
  const AIR_LEVELS = [
    { max: 50, c: '#3fae49' }, { max: 100, c: '#e8c31c' }, { max: 150, c: '#f08a24' },
    { max: 200, c: '#e0453a' }, { max: 300, c: '#8f3f97' }, { max: Infinity, c: '#7e0023' }
  ];
  const AIR_MAIN = { p2: 'PM2.5', p1: 'PM10', o3: 'O₃', n2: 'NO₂', s2: 'SO₂', co: 'CO' };
  const airLevel = (aqi) => AIR_LEVELS.findIndex((l) => aqi <= l.max);
  let air = load('airCache', null);   // { aqi, pm25, pm10, main, time, src }
  let airState = 'loading';           // loading | ok | stale | fail

  function renderAir() {
    if (!$('#airBody')) return;
    if (AIR.detailsUrl) $('#airMore').href = AIR.detailsUrl;
    const iq = air && air.src === 'iqair';
    // With IQAir, name the place IQAir actually measured (its station nearest to Bang Kruai).
    const place = iq ? (air.city ? air.city + ' (IQAir)' : pick(AIR.iqairPlace)) : pick(AIR.place);
    if (!air || typeof air.aqi !== 'number') {
      $('#airBody').innerHTML = `<p class="air-msg muted">${esc(t(airState === 'fail' || airState === 'stale' ? 'air.fail' : 'air.loading'))}</p>`;
      return;
    }
    const i = airLevel(air.aqi); const lv = AIR_LEVELS[i];
    const time = new Date(air.time).toLocaleString(lang === 'th' ? 'th-TH' : 'en-GB',
      { timeZone: 'Asia/Bangkok', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    const num = (v) => (typeof v === 'number' ? Math.round(v) : '–');
    $('#airBody').innerHTML = `
      <div class="air-main" style="--c:${lv.c}">
        <div class="air-aqi"><strong>${air.aqi}</strong><small>${esc(t('air.aqi'))}</small></div>
        <div class="air-info">
          <div class="air-place">📍 ${esc(place)}</div>
          <div class="air-level">${esc(t('air.l' + (i + 1)))}</div>
          <p class="air-advice">${esc(t('air.a' + (i + 1)))}</p>
        </div>
        <div class="air-pm">${iq
          ? `<div><span>${esc(t('air.main'))}</span><strong>${esc(AIR_MAIN[air.main] || air.main || '–')}</strong></div>`
          : `<div><span>${esc(t('air.pm25'))}</span><strong>${num(air.pm25)}</strong><small>µg/m³</small></div>
          <div><span>${esc(t('air.pm10'))}</span><strong>${num(air.pm10)}</strong><small>µg/m³</small></div>`}
        </div>
      </div>
      <div class="air-scale" aria-hidden="true">${AIR_LEVELS.map((l, k) => `<span style="--c:${l.c}"${k === i ? ' class="on"' : ''}></span>`).join('')}</div>
      <p class="tiny muted air-meta">${airState === 'stale' ? esc(t('air.stale')) + ' · ' : ''}${esc(t('air.updated'))} ${esc(time)} · ${esc(t('air.src'))}: ${esc(t(air.src === 'iqair' ? 'air.srcIQ' : 'air.srcOM'))}</p>`;
  }

  const getJSON = (url) => fetch(url, { cache: 'no-store' }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });

  function fetchAir() {
    airState = air ? airState : 'loading'; renderAir();
    const om = 'https://air-quality-api.open-meteo.com/v1/air-quality?latitude=' + AIR.lat + '&longitude=' + AIR.lon +
      '&current=us_aqi,pm2_5,pm10&timezone=Asia%2FBangkok';
    // IQAir's number comes through the announcements Apps Script, which keeps the IQAir key private.
    const iq = ANN_API
      ? getJSON(ANN_API + (ANN_API.includes('?') ? '&' : '?') + 'action=air').then((d) => (d && d.ok ? d : null)).catch(() => null)
      : Promise.resolve(null);
    Promise.all([getJSON(om).then((d) => d.current).catch(() => null), iq]).then(([c, p]) => {
      const next = {};
      if (p && typeof p.aqi === 'number') { next.aqi = p.aqi; next.main = p.main; next.time = p.ts; next.src = 'iqair'; next.city = String(p.city || '').slice(0, 60); }
      else if (c && typeof c.us_aqi === 'number') { next.aqi = Math.round(c.us_aqi); next.time = c.time + ':00+07:00'; next.src = 'open-meteo'; }
      if (typeof next.aqi !== 'number') throw new Error('no data');
      if (c && next.src !== 'iqair') { next.pm25 = c.pm2_5; next.pm10 = c.pm10; }
      air = next; airState = 'ok'; save('airCache', air);
    }).catch(() => { airState = air ? 'stale' : 'fail'; }).finally(renderAir);
  }
  $('#airRefresh').addEventListener('click', fetchAir);
  setInterval(fetchAir, 30 * 60 * 1000);

  // ---------- Init ----------
  applyLang();
  fetchAir();
})();
