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
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const todayISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };

  // ---------- Subjects ----------
  const SUBJECTS = [
    { id: 'english', en: 'English', th: 'ภาษาอังกฤษ', c: 'var(--blue)' },
    { id: 'math', en: 'Math', th: 'คณิตศาสตร์', c: 'var(--red)' },
    { id: 'science', en: 'Science', th: 'วิทยาศาสตร์', c: 'var(--green)' },
    { id: 'thai', en: 'Thai', th: 'ภาษาไทย', c: 'var(--orange)' },
    { id: 'social', en: 'Social Studies', th: 'สังคมศึกษา', c: 'var(--purple)' },
    { id: 'chinese', en: 'Chinese', th: 'ภาษาจีน', c: 'var(--pink)' },
    { id: 'computing', en: 'Computing', th: 'วิทยาการคำนวณ', c: 'var(--teal)' },
    { id: 'health', en: 'Health & PE', th: 'สุขศึกษาและพลศึกษา', c: 'var(--yellow)' },
    { id: 'arts', en: 'Arts & Music', th: 'ศิลปะและดนตรี', c: 'var(--pink)' },
    { id: 'other', en: 'Other', th: 'อื่น ๆ', c: 'var(--muted)' }
  ];
  const subj = (id) => SUBJECTS.find((s) => s.id === id) || SUBJECTS[SUBJECTS.length - 1];
  const subjName = (id) => subj(id)[lang];

  // ---------- i18n ----------
  const I18N = {
    en: {
      'nav.tasks': 'Tasks', 'nav.focus': 'Focus', 'nav.notes': 'Notes', 'nav.schedule': 'Schedule', 'nav.calendar': 'Calendar', 'nav.students': 'Students',
      'hero.eyebrow': 'Grade 7 · English Program', 'hero.title': 'Welcome to your study hub',
      'hero.sub': 'Plan your tasks, focus with the timer, keep class notes and check your grades, all in one place. Everything you type saves on this device automatically.',
      'hero.grades': 'Open Grade Tracker', 'hero.gradesNote': 'Sign in with your school (bodindechanon.ac.th) Google account.',
      'hero.open': 'tasks to do', 'hero.done': 'completed', 'hero.pomos': 'focus sessions today',
      'tasks.title': 'Tasks & Assignments', 'tasks.all': 'All', 'tasks.open': 'To do', 'tasks.doneF': 'Done',
      'tasks.ph': 'What do you need to do?', 'tasks.add': 'Add', 'tasks.empty': 'No tasks here. Nice work! 🎉',
      'tasks.due': 'Due', 'tasks.today': 'Today', 'tasks.tomorrow': 'Tomorrow', 'tasks.late': 'Overdue', 'tasks.nodue': 'No due date',
      'prio.high': 'High', 'prio.medium': 'Medium', 'prio.low': 'Low',
      'pomo.title': 'Focus Timer', 'pomo.focus': 'Focus 25', 'pomo.break': 'Break 5', 'pomo.start': 'Start', 'pomo.pause': 'Pause', 'pomo.resume': 'Resume', 'pomo.reset': 'Reset',
      'pomo.labelFocus': 'Time to focus', 'pomo.labelBreak': 'Take a break', 'pomo.doneFocus': 'Great focus! Time for a 5-minute break.', 'pomo.doneBreak': 'Break over. Ready to focus again?',
      'quick.title': 'Quick Notes', 'quick.ph': 'Jot down reminders… (saves automatically)', 'quick.saved': 'Saved',
      'notes.title': 'Class Notes', 'notes.search': 'Search notes…', 'notes.new': '+ New note', 'notes.empty': 'No class notes yet. Click “+ New note” to start.',
      'notes.edit': 'Class note', 'notes.titlePh': 'Topic (e.g. Unit 3: Past Simple)', 'notes.bodyPh': 'Write your notes here…',
      'sched.title': 'Class Schedule', 'sched.edit': 'Edit', 'sched.doneEdit': 'Done', 'sched.room': 'Room / teacher', 'sched.empty': 'No classes', 'sched.today': 'Today',
      'sched.hint': 'Click “Edit” to add your classes.', 'sched.bad': 'End time must be after start time.',
      'cal.title': 'Google Calendar', 'cal.open': 'Open Google Calendar ↗', 'cal.setup': 'Set calendar', 'cal.save': 'Save', 'cal.clear': 'Remove',
      'cal.ph': "Paste the calendar's embed link (https://calendar.google.com/calendar/embed?src=…)",
      'cal.help': 'In Google Calendar: Settings → choose your class calendar → “Integrate calendar” → copy the “Public URL” or the src link from “Embed code”. The calendar must be shared publicly (or with your school account) to show here.',
      'cal.empty': 'No calendar connected yet. Click “Set calendar” and paste your class calendar link.', 'cal.bad': 'Please paste a calendar.google.com link.',
      'stu.title': 'Our Class', 'stu.add': '+ Add student', 'stu.nick': 'Nickname (e.g. Mild)', 'stu.no': 'Class number (optional)', 'stu.photo': 'Choose photo',
      'stu.photoNote': 'Photos are resized and stored only in this browser.', 'stu.placeholder': 'Sample', 'stu.local': 'This device', 'stu.noLabel': 'No.',
      'stu.privacy': '🔒 Please only show a student’s photo with permission from the student and their parents. Use nicknames, not full names, on a public site.',
      'common.delete': 'Delete', 'common.cancel': 'Cancel', 'common.save': 'Save', 'common.confirmDel': 'Delete this?',
      'footer.local': 'Your tasks and notes are saved only in this browser.', 'footer.export': 'Back up data', 'footer.import': 'Restore',
      'io.done': 'Backup downloaded', 'io.restored': 'Data restored', 'io.bad': 'That file is not a valid backup',
      'err.storage': 'Storage is full. Try a smaller photo or delete some items.',
      'days': ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    },
    th: {
      'nav.tasks': 'งาน', 'nav.focus': 'จับเวลา', 'nav.notes': 'สมุดโน้ต', 'nav.schedule': 'ตารางเรียน', 'nav.calendar': 'ปฏิทิน', 'nav.students': 'เพื่อนในห้อง',
      'hero.eyebrow': 'มัธยมศึกษาปีที่ 1 · English Program', 'hero.title': 'ยินดีต้อนรับสู่พื้นที่การเรียนของคุณ',
      'hero.sub': 'วางแผนงาน จับเวลาอ่านหนังสือ จดโน้ตในห้องเรียน และดูคะแนนได้ในที่เดียว ทุกอย่างที่พิมพ์จะบันทึกในเครื่องนี้อัตโนมัติ',
      'hero.grades': 'เปิดระบบติดตามคะแนน', 'hero.gradesNote': 'เข้าสู่ระบบด้วยบัญชี Google ของโรงเรียน (bodindechanon.ac.th)',
      'hero.open': 'งานที่ต้องทำ', 'hero.done': 'ทำเสร็จแล้ว', 'hero.pomos': 'รอบโฟกัสวันนี้',
      'tasks.title': 'งานและการบ้าน', 'tasks.all': 'ทั้งหมด', 'tasks.open': 'ยังไม่เสร็จ', 'tasks.doneF': 'เสร็จแล้ว',
      'tasks.ph': 'ต้องทำอะไรบ้าง?', 'tasks.add': 'เพิ่ม', 'tasks.empty': 'ไม่มีงานค้าง เก่งมาก! 🎉',
      'tasks.due': 'ส่ง', 'tasks.today': 'วันนี้', 'tasks.tomorrow': 'พรุ่งนี้', 'tasks.late': 'เลยกำหนด', 'tasks.nodue': 'ไม่มีกำหนดส่ง',
      'prio.high': 'ด่วนมาก', 'prio.medium': 'ปานกลาง', 'prio.low': 'ไม่ด่วน',
      'pomo.title': 'จับเวลาโฟกัส', 'pomo.focus': 'โฟกัส 25', 'pomo.break': 'พัก 5', 'pomo.start': 'เริ่ม', 'pomo.pause': 'หยุดชั่วคราว', 'pomo.resume': 'ทำต่อ', 'pomo.reset': 'เริ่มใหม่',
      'pomo.labelFocus': 'ได้เวลาโฟกัส', 'pomo.labelBreak': 'พักสักครู่', 'pomo.doneFocus': 'เยี่ยมมาก! พัก 5 นาทีกัน', 'pomo.doneBreak': 'หมดเวลาพัก พร้อมโฟกัสต่อหรือยัง?',
      'quick.title': 'โน้ตด่วน', 'quick.ph': 'จดเรื่องที่ต้องจำ… (บันทึกอัตโนมัติ)', 'quick.saved': 'บันทึกแล้ว',
      'notes.title': 'สมุดโน้ตในห้องเรียน', 'notes.search': 'ค้นหาโน้ต…', 'notes.new': '+ โน้ตใหม่', 'notes.empty': 'ยังไม่มีโน้ต กด “+ โน้ตใหม่” เพื่อเริ่ม',
      'notes.edit': 'โน้ตในห้องเรียน', 'notes.titlePh': 'หัวข้อ (เช่น Unit 3: Past Simple)', 'notes.bodyPh': 'เขียนโน้ตที่นี่…',
      'sched.title': 'ตารางเรียน', 'sched.edit': 'แก้ไข', 'sched.doneEdit': 'เสร็จสิ้น', 'sched.room': 'ห้อง / ครู', 'sched.empty': 'ไม่มีคาบเรียน', 'sched.today': 'วันนี้',
      'sched.hint': 'กด “แก้ไข” เพื่อเพิ่มคาบเรียน', 'sched.bad': 'เวลาเลิกต้องอยู่หลังเวลาเริ่ม',
      'cal.title': 'Google ปฏิทิน', 'cal.open': 'เปิด Google ปฏิทิน ↗', 'cal.setup': 'ตั้งค่าปฏิทิน', 'cal.save': 'บันทึก', 'cal.clear': 'ลบ',
      'cal.ph': 'วางลิงก์ฝังปฏิทิน (https://calendar.google.com/calendar/embed?src=…)',
      'cal.help': 'ใน Google ปฏิทิน: การตั้งค่า → เลือกปฏิทินของห้อง → “ผสานรวมปฏิทิน” → คัดลอก “URL สาธารณะ” หรือลิงก์ src จาก “โค้ดสำหรับฝัง” ปฏิทินต้องแชร์แบบสาธารณะ (หรือกับบัญชีโรงเรียน) จึงจะแสดงได้',
      'cal.empty': 'ยังไม่ได้เชื่อมปฏิทิน กด “ตั้งค่าปฏิทิน” แล้ววางลิงก์ปฏิทินของห้อง', 'cal.bad': 'กรุณาวางลิงก์จาก calendar.google.com',
      'stu.title': 'เพื่อนในห้องของเรา', 'stu.add': '+ เพิ่มนักเรียน', 'stu.nick': 'ชื่อเล่น (เช่น มายด์)', 'stu.no': 'เลขที่ (ไม่บังคับ)', 'stu.photo': 'เลือกรูป',
      'stu.photoNote': 'รูปจะถูกย่อขนาดและเก็บไว้ในเบราว์เซอร์นี้เท่านั้น', 'stu.placeholder': 'ตัวอย่าง', 'stu.local': 'เครื่องนี้', 'stu.noLabel': 'เลขที่',
      'stu.privacy': '🔒 แสดงรูปนักเรียนเฉพาะเมื่อได้รับอนุญาตจากนักเรียนและผู้ปกครองแล้วเท่านั้น และใช้ชื่อเล่นแทนชื่อจริงบนเว็บสาธารณะ',
      'common.delete': 'ลบ', 'common.cancel': 'ยกเลิก', 'common.save': 'บันทึก', 'common.confirmDel': 'ต้องการลบใช่ไหม?',
      'footer.local': 'งานและโน้ตของคุณบันทึกไว้ในเบราว์เซอร์นี้เท่านั้น', 'footer.export': 'สำรองข้อมูล', 'footer.import': 'กู้คืน',
      'io.done': 'ดาวน์โหลดไฟล์สำรองแล้ว', 'io.restored': 'กู้คืนข้อมูลแล้ว', 'io.bad': 'ไฟล์นี้ไม่ใช่ไฟล์สำรองที่ถูกต้อง',
      'err.storage': 'พื้นที่เก็บข้อมูลเต็ม ลองใช้รูปที่เล็กลงหรือลบบางรายการ',
      'days': ['วันอาทิตย์', 'วันจันทร์', 'วันอังคาร', 'วันพุธ', 'วันพฤหัสบดี', 'วันศุกร์', 'วันเสาร์']
    }
  };
  let lang = load('lang', 'en');
  const t = (k) => (I18N[lang][k] !== undefined ? I18N[lang][k] : I18N.en[k] || k);

  function applyLang() {
    document.documentElement.lang = lang;
    $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    $('#langToggle').textContent = lang === 'en' ? 'TH' : 'EN';
    fillSubjectSelects();
    fillDaySelect();
    renderDate(); renderTasks(); renderNotes(); renderSchedule(); renderCalendar(); renderGallery(); renderPomo();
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

  function fillSubjectSelects() {
    ['#taskSubject', '#noteSubject', '#schedSubject'].forEach((sel) => {
      const el = $(sel); const cur = el.value;
      el.innerHTML = SUBJECTS.map((s) => `<option value="${s.id}">${esc(s[lang])}</option>`).join('');
      if (cur) el.value = cur;
    });
  }
  function fillDaySelect() {
    const el = $('#schedDay'); const cur = el.value || '1';
    el.innerHTML = [1, 2, 3, 4, 5].map((d) => `<option value="${d}">${t('days')[d]}</option>`).join('');
    el.value = cur;
  }

  // ---------- Tasks ----------
  let tasks = load('tasks', []);
  let taskFilter = 'all';
  const PRIO_ORDER = { high: 0, medium: 1, low: 2 };

  function dueLabel(due) {
    if (!due) return { text: t('tasks.nodue'), late: false };
    const today = todayISO();
    const tm = new Date(); tm.setDate(tm.getDate() + 1); tm.setMinutes(tm.getMinutes() - tm.getTimezoneOffset());
    if (due < today) return { text: t('tasks.late') + ' · ' + fmtDate(due), late: true };
    if (due === today) return { text: t('tasks.due') + ' ' + t('tasks.today'), late: false };
    if (due === tm.toISOString().slice(0, 10)) return { text: t('tasks.due') + ' ' + t('tasks.tomorrow'), late: false };
    return { text: t('tasks.due') + ' ' + fmtDate(due), late: false };
  }
  function fmtDate(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(lang === 'th' ? 'th-TH' : 'en-GB', { day: 'numeric', month: 'short' });
  }

  function renderTasks() {
    const list = $('#taskList');
    const shown = tasks
      .filter((x) => taskFilter === 'all' || (taskFilter === 'done' ? x.done : !x.done))
      .sort((a, b) => (a.done - b.done) || ((a.due || '9999') < (b.due || '9999') ? -1 : (a.due || '9999') > (b.due || '9999') ? 1 : 0) || (PRIO_ORDER[a.priority] - PRIO_ORDER[b.priority]));
    list.innerHTML = shown.map((x) => {
      const s = subj(x.subject); const d = dueLabel(x.due);
      return `<li class="task ${x.done ? 'done' : ''}" data-id="${x.id}">
        <input type="checkbox" ${x.done ? 'checked' : ''} aria-label="Done" />
        <div class="task-body">
          <span class="task-title">${esc(x.title)}</span>
          <span class="task-meta">
            <span class="tag" style="--c:${s.c}">${esc(s[lang])}</span>
            <span class="tag prio-${x.priority}">${t('prio.' + x.priority)}</span>
            <span class="${d.late && !x.done ? 'due-late' : ''}">${d.text}</span>
          </span>
        </div>
        <button class="del-btn" title="${t('common.delete')}" aria-label="${t('common.delete')}">✕</button>
      </li>`;
    }).join('');
    $('#taskEmpty').style.display = shown.length ? 'none' : 'block';
    $('#statOpen').textContent = tasks.filter((x) => !x.done).length;
    $('#statDone').textContent = tasks.filter((x) => x.done).length;
  }
  $('#taskForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = $('#taskTitle').value.trim(); if (!title) return;
    tasks.push({ id: uid(), title, subject: $('#taskSubject').value, due: $('#taskDue').value, priority: $('#taskPriority').value, done: false, created: Date.now() });
    save('tasks', tasks); $('#taskTitle').value = ''; $('#taskDue').value = ''; renderTasks(); $('#taskTitle').focus();
  });
  $('#taskList').addEventListener('click', (e) => {
    const li = e.target.closest('.task'); if (!li) return;
    const id = li.dataset.id;
    if (e.target.matches('input[type="checkbox"]')) {
      const x = tasks.find((x) => x.id === id); x.done = e.target.checked; save('tasks', tasks); renderTasks();
    } else if (e.target.closest('.del-btn')) {
      li.style.opacity = '0';
      setTimeout(() => { tasks = tasks.filter((x) => x.id !== id); save('tasks', tasks); renderTasks(); }, 150);
    }
  });
  $$('.filters .chip').forEach((b) => b.addEventListener('click', () => {
    $$('.filters .chip').forEach((c) => c.classList.remove('active')); b.classList.add('active');
    taskFilter = b.dataset.filter; renderTasks();
  }));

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

  // ---------- Quick notes ----------
  const quick = $('#quickNotes');
  quick.value = load('quick', '');
  let quickTimer;
  quick.addEventListener('input', () => {
    $('#quickSaved').textContent = '…';
    clearTimeout(quickTimer);
    quickTimer = setTimeout(() => { if (save('quick', quick.value)) $('#quickSaved').textContent = '✓ ' + t('quick.saved'); }, 400);
  });

  // ---------- Class notes ----------
  let notes = load('notes', []);
  let editingNote = null;
  function renderNotes() {
    const q = $('#noteSearch').value.trim().toLowerCase();
    const shown = notes
      .filter((n) => !q || (n.title + ' ' + n.body + ' ' + subjName(n.subject)).toLowerCase().includes(q))
      .sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.updated - a.updated);
    $('#notesGrid').innerHTML = shown.map((n) => {
      const s = subj(n.subject);
      return `<button class="note-card" data-id="${n.id}" style="--c:${s.c}">
        <h4>${esc(n.title)}</h4>
        <p>${esc(n.body)}</p>
        <span class="task-meta"><span class="tag" style="--c:${s.c}">${esc(s[lang])}</span>${n.date ? fmtDate(n.date) : ''}</span>
      </button>`;
    }).join('');
    $('#notesEmpty').style.display = shown.length ? 'none' : 'block';
  }
  function openNote(n) {
    editingNote = n ? n.id : null;
    $('#noteSubject').value = n ? n.subject : 'english';
    $('#noteDate').value = n ? n.date : todayISO();
    $('#noteTitle').value = n ? n.title : '';
    $('#noteBody').value = n ? n.body : '';
    $('#noteDelete').style.display = n ? '' : 'none';
    $('#noteDialog').showModal();
    $('#noteTitle').focus();
  }
  $('#noteNew').addEventListener('click', () => openNote(null));
  $('#notesGrid').addEventListener('click', (e) => {
    const c = e.target.closest('.note-card'); if (c) openNote(notes.find((n) => n.id === c.dataset.id));
  });
  $('#noteSearch').addEventListener('input', renderNotes);
  $('#noteDialog').addEventListener('close', () => {
    if ($('#noteDialog').returnValue !== 'save') return;
    const data = { subject: $('#noteSubject').value, date: $('#noteDate').value, title: $('#noteTitle').value.trim(), body: $('#noteBody').value, updated: Date.now() };
    if (!data.title) return;
    if (editingNote) Object.assign(notes.find((n) => n.id === editingNote), data);
    else notes.push(Object.assign({ id: uid() }, data));
    save('notes', notes); renderNotes();
  });
  $('#noteDelete').addEventListener('click', () => {
    if (!confirm(t('common.confirmDel'))) return;
    notes = notes.filter((n) => n.id !== editingNote); save('notes', notes);
    $('#noteDialog').close('deleted'); renderNotes();
  });

  // ---------- Schedule ----------
  let schedule = load('schedule', []);
  let schedEditing = false;
  function renderSchedule() {
    const now = new Date(); const dow = now.getDay();
    const hm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    const week = $('#week');
    week.classList.toggle('editing', schedEditing);
    week.innerHTML = [1, 2, 3, 4, 5].map((d) => {
      const slots = schedule.filter((s) => +s.day === d).sort((a, b) => a.start.localeCompare(b.start));
      return `<div class="day ${d === dow ? 'is-today' : ''}">
        <h4>${t('days')[d]}${d === dow ? `<small>${t('sched.today')}</small>` : ''}</h4>
        ${slots.length ? slots.map((s) => {
          const sj = subj(s.subject); const isNow = d === dow && s.start <= hm && hm < s.end;
          return `<div class="slot ${isNow ? 'now' : ''}" style="--c:${sj.c}">
            <b>${esc(sj[lang])}</b><span>${s.start}–${s.end}${s.room ? ' · ' + esc(s.room) : ''}</span>
            <button class="del-btn" data-id="${s.id}" aria-label="${t('common.delete')}">✕</button>
          </div>`;
        }).join('') : `<p class="tiny muted" style="margin:0">${schedule.length ? t('sched.empty') : t('sched.hint')}</p>`}
      </div>`;
    }).join('');
    $('#schedEdit').textContent = schedEditing ? t('sched.doneEdit') : t('sched.edit');
  }
  $('#schedEdit').addEventListener('click', () => {
    schedEditing = !schedEditing; $('#schedForm').classList.toggle('hidden', !schedEditing); renderSchedule();
  });
  $('#schedForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const s = { id: uid(), day: $('#schedDay').value, start: $('#schedStart').value, end: $('#schedEnd').value, subject: $('#schedSubject').value, room: $('#schedRoom').value.trim() };
    if (s.end <= s.start) { toast(t('sched.bad')); return; }
    schedule.push(s); save('schedule', schedule);
    $('#schedStart').value = s.end; $('#schedEnd').value = ''; $('#schedRoom').value = '';
    renderSchedule();
  });
  $('#week').addEventListener('click', (e) => {
    const b = e.target.closest('.del-btn'); if (!b) return;
    schedule = schedule.filter((s) => s.id !== b.dataset.id); save('schedule', schedule); renderSchedule();
  });
  setInterval(renderSchedule, 60 * 1000);

  // ---------- Google Calendar ----------
  // Class calendar shown to everyone by default. "Set calendar" saves a personal override in this browser;
  // "Remove" clears the override and goes back to this default.
  const DEFAULT_CALENDAR = 'https://calendar.google.com/calendar/embed?src=c_b9aafd0c6e33a338022171d8b5a99721eb82283596c16d8119aa7fc21255271a%40group.calendar.google.com&ctz=Asia%2FBangkok';
  function toEmbedUrl(raw) {
    let u; try { u = new URL(raw.trim()); } catch (e) { return null; }
    if (u.hostname !== 'calendar.google.com') return null;
    if (u.pathname.includes('/calendar/embed')) return u.toString();
    // Accept "Public URL" (…/calendar/u/0?cid=…) or ical-style links with a src/cid
    const id = u.searchParams.get('src') || u.searchParams.get('cid');
    if (!id) return null;
    let cal = id;
    try { if (!id.includes('@')) cal = atob(id); } catch (e) { cal = id; }
    return 'https://calendar.google.com/calendar/embed?src=' + encodeURIComponent(cal);
  }
  function renderCalendar() {
    const url = load('calendar', DEFAULT_CALENDAR);
    const wrap = $('#calWrap');
    if (!url) { wrap.innerHTML = `<div class="cal-empty">📅 ${t('cal.empty')}</div>`; return; }
    const u = new URL(url);
    u.searchParams.set('hl', lang === 'th' ? 'th' : 'en');
    u.searchParams.set('ctz', 'Asia/Bangkok');
    if (!u.searchParams.has('mode')) u.searchParams.set('mode', 'WEEK');
    const iframe = wrap.querySelector('iframe');
    if (iframe && iframe.src === u.toString()) return;
    wrap.innerHTML = `<iframe src="${esc(u.toString())}" loading="lazy" title="Google Calendar"></iframe>`;
  }
  $('#calSetup').addEventListener('click', () => { $('#calForm').classList.toggle('hidden'); $('#calUrl').value = load('calendar', DEFAULT_CALENDAR); });
  $('#calForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const url = toEmbedUrl($('#calUrl').value);
    if (!url) { toast(t('cal.bad')); return; }
    save('calendar', url); $('#calForm').classList.add('hidden'); renderCalendar();
  });
  $('#calClear').addEventListener('click', () => { localStorage.removeItem(KEY('calendar')); $('#calUrl').value = ''; renderCalendar(); });

  // ---------- Students gallery ----------
  const roster = Array.isArray(window.BDN_STUDENTS) ? window.BDN_STUDENTS : [];
  let localStudents = load('students', []);
  const PALETTE = ['#5798d7', '#9aa43a', '#3a79b8', '#7a8a2a', '#4f86c6', '#6d8fb3'];
  const initials = (n) => (n || '?').trim().slice(0, 2).toUpperCase();
  const colorFor = (n) => PALETTE[[...(n || '')].reduce((a, c) => a + c.charCodeAt(0), 0) % PALETTE.length];

  function studentCard(s, isLocal) {
    const photo = s.photo ? `<img src="${esc(s.photo)}" alt="${esc(s.nickname)}" loading="lazy" onerror="this.remove()" />` : '';
    const badge = s.placeholder ? `<span class="badge">${t('stu.placeholder')}</span>` : (isLocal ? `<span class="badge">${t('stu.local')}</span>` : '');
    return `<div class="stu" ${isLocal ? `data-id="${s.id}"` : ''}>
      ${badge}
      ${isLocal ? `<button class="del-btn" aria-label="${t('common.delete')}">✕</button>` : ''}
      <div class="avatar" style="--c:${colorFor(s.nickname)}">${photo}<span>${esc(initials(s.nickname))}</span></div>
      <div class="nick">${esc(s.nickname)}</div>
      ${s.no ? `<div class="no">${t('stu.noLabel')} ${esc(s.no)}</div>` : ''}
    </div>`;
  }
  function renderGallery() {
    const sortNo = (a, b) => (parseInt(a.no, 10) || 999) - (parseInt(b.no, 10) || 999);
    $('#gallery').innerHTML =
      roster.slice().sort(sortNo).map((s) => studentCard(s, false)).join('') +
      localStudents.slice().sort(sortNo).map((s) => studentCard(s, true)).join('');
    // hide initials when photo loads
    $$('#gallery .avatar img').forEach((img) => { img.nextElementSibling && (img.nextElementSibling.style.display = 'none'); });
  }
  let pendingPhoto = '';
  $('#stuAdd').addEventListener('click', () => {
    pendingPhoto = ''; $('#stuForm').reset(); $('#stuPreview').hidden = true; $('#stuPreviewInit').hidden = false; $('#stuPreviewInit').textContent = '?';
    $('#stuDialog').showModal();
  });
  $('#stuNick').addEventListener('input', (e) => { $('#stuPreviewInit').textContent = initials(e.target.value) || '?'; });
  $('#stuPhoto').addEventListener('change', (e) => {
    const f = e.target.files[0]; if (!f) return;
    resizeImage(f, 320).then((data) => {
      pendingPhoto = data; $('#stuPreview').src = data; $('#stuPreview').hidden = false; $('#stuPreviewInit').hidden = true;
    });
  });
  $('#stuDialog').addEventListener('close', () => {
    if ($('#stuDialog').returnValue !== 'save') return;
    const nickname = $('#stuNick').value.trim(); if (!nickname) return;
    const next = localStudents.concat([{ id: uid(), nickname, no: $('#stuNo').value.trim(), photo: pendingPhoto }]);
    if (save('students', next)) { localStudents = next; renderGallery(); }
  });
  $('#gallery').addEventListener('click', (e) => {
    const b = e.target.closest('.del-btn'); if (!b) return;
    if (!confirm(t('common.confirmDel'))) return;
    const id = b.closest('.stu').dataset.id;
    localStudents = localStudents.filter((s) => s.id !== id); save('students', localStudents); renderGallery();
  });
  function resizeImage(file, size) {
    return new Promise((resolve) => {
      const img = new Image(); const url = URL.createObjectURL(file);
      img.onload = () => {
        const c = document.createElement('canvas'); c.width = c.height = size;
        const side = Math.min(img.width, img.height);
        c.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
        URL.revokeObjectURL(url); resolve(c.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => resolve('');
      img.src = url;
    });
  }

  // ---------- Backup / restore ----------
  const BACKUP_KEYS = ['tasks', 'notes', 'schedule', 'quick', 'calendar', 'students', 'lang'];
  $('#exportBtn').addEventListener('click', () => {
    const data = { app: 'bdn-english-program', version: 1, exported: new Date().toISOString() };
    BACKUP_KEYS.forEach((k) => { data[k] = load(k, null); });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    a.download = 'bdn-backup-' + todayISO() + '.json'; a.click(); URL.revokeObjectURL(a.href);
    toast(t('io.done'));
  });
  $('#importFile').addEventListener('change', (e) => {
    const f = e.target.files[0]; if (!f) return;
    f.text().then((txt) => {
      const data = JSON.parse(txt);
      if (data.app !== 'bdn-english-program') throw new Error('bad');
      BACKUP_KEYS.forEach((k) => { if (data[k] != null) save(k, data[k]); });
      location.reload();
    }).catch(() => toast(t('io.bad')));
  });

  // ---------- Init ----------
  $('#taskDue').min = '';
  applyLang();
})();
