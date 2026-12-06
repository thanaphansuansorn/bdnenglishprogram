/* ===== B.D.N English Program — Teacher admin (announcements) ===== */
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const API = ((window.BDN_CONFIG || {}).announcementsApi || '').trim();
  const PASS_KEY = 'bdn.adminPass'; // sessionStorage only: cleared when the tab closes
  let items = [];
  let editingId = null;
  let reports = [];
  let repFilter = 'new';
  const CATS = { class: 'Question about class', friend: 'Problem with a classmate', school: 'Something at school', site: 'Website problem', other: 'Other' };

  const ERRORS = {
    wrong_passcode: 'Wrong passcode.',
    too_many_attempts: 'Too many wrong tries. Please wait 10 minutes.',
    title_required: 'Please add a title.',
    not_found: 'That announcement no longer exists. Refreshing the list.'
  };
  const errText = (e) => ERRORS[e] || 'Something went wrong (' + e + '). Check your connection and try again.';

  let toastTimer;
  function toast(msg) {
    const el = $('#toast'); el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }
  function show(id) {
    ['#notConfigured', '#login', '#dashboard'].forEach((s) => $(s).classList.toggle('hidden', s !== id));
    $('#signOut').classList.toggle('hidden', id !== '#dashboard');
  }

  // text/plain avoids a CORS preflight, which Apps Script web apps do not answer.
  function call(action, extra) {
    const body = Object.assign({ action, passcode: sessionStorage.getItem(PASS_KEY) || '' }, extra || {});
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) })
      .then((r) => r.json())
      .catch(() => ({ ok: false, error: 'network' }))
      .then((d) => {
        if (!d.ok && (d.error === 'wrong_passcode' || d.error === 'too_many_attempts') && action !== 'verify') {
          sessionStorage.removeItem(PASS_KEY); show('#login'); $('#loginError').textContent = errText(d.error);
        }
        return d;
      });
  }

  // ---------- Sign in ----------
  $('#loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    sessionStorage.setItem(PASS_KEY, $('#passcode').value);
    $('#loginBtn').disabled = true; $('#loginError').textContent = '';
    call('verify').then((d) => {
      $('#loginBtn').disabled = false;
      if (!d.ok) { sessionStorage.removeItem(PASS_KEY); $('#loginError').textContent = errText(d.error); return; }
      $('#passcode').value = ''; show('#dashboard'); refresh();
    });
  });
  $('#signOut').addEventListener('click', () => { sessionStorage.removeItem(PASS_KEY); resetForm(); show('#login'); });

  // ---------- List + dashboard ----------
  function refresh() {
    call('reports').then((d) => { if (d.ok) { reports = d.items || []; renderReports(); } });
    return call('list').then((d) => { if (d.ok) { items = d.items || []; render(); } else if (d.error === 'network') toast(errText('network')); });
  }

  // ---------- Private messages ----------
  function renderReports() {
    const shown = reports.filter((r) => repFilter === 'all' || r.status === 'new');
    $('#sNewRep').textContent = reports.filter((r) => r.status === 'new').length;
    $('#repEmpty').style.display = shown.length ? 'none' : 'block';
    $('#repList').innerHTML = shown.map((r) => `<li class="ann ${r.status === 'new' ? 'unread' : ''}" data-id="${esc(r.id)}">
        <div class="ann-head">
          <span class="ann-title">${esc(CATS[r.category] || 'Other')}</span>
          ${r.status === 'new' ? '<span class="tag" style="--c:var(--purple)">New</span>' : ''}
        </div>
        <div class="ann-body">${esc(r.message).replace(/\n/g, '<br>')}</div>
        <div class="report-meta"><span>From: ${r.nickname ? esc(r.nickname) : '<em>anonymous</em>'}</span><span>· ${fmt(r.created, true)} ${new Date(r.created).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span></div>
        <div class="ann-actions">
          <button class="btn" data-ract="mark">${r.status === 'new' ? 'Mark as read' : 'Mark as new'}</button>
          <button class="btn danger" data-ract="delete">Delete</button>
        </div>
      </li>`).join('');
  }
  document.querySelectorAll('[data-rf]').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('[data-rf]').forEach((c) => c.classList.remove('active')); b.classList.add('active');
    repFilter = b.dataset.rf; renderReports();
  }));
  $('#repList').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-ract]'); if (!b) return;
    const id = b.closest('.ann').dataset.id; const r = reports.find((x) => x.id === id); if (!r) return;
    if (b.dataset.ract === 'delete' && !confirm('Delete this message? This cannot be undone.')) return;
    b.disabled = true;
    const req = b.dataset.ract === 'mark' ? call('markReport', { id, status: r.status === 'new' ? 'read' : 'new' }) : call('deleteReport', { id });
    req.then((d) => {
      if (!d.ok) { toast(errText(d.error)); return; }
      if (b.dataset.ract === 'delete') reports = reports.filter((x) => x.id !== id); else r.status = r.status === 'new' ? 'read' : 'new';
      renderReports();
    });
  });
  $('#reload').addEventListener('click', refresh);

  function fmt(iso, withYear) {
    const d = new Date(iso); if (isNaN(d)) return '';
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: withYear ? 'numeric' : undefined });
  }
  function render() {
    const week = Date.now() - 7 * 864e5;
    $('#sTotal').textContent = items.length;
    $('#sPinned').textContent = items.filter((a) => a.pinned).length;
    $('#sImportant').textContent = items.filter((a) => a.priority === 'important').length;
    $('#sWeek').textContent = items.filter((a) => new Date(a.created).getTime() > week).length;
    $('#adminEmpty').style.display = items.length ? 'none' : 'block';
    $('#adminList').innerHTML = items.map((a) => `<li class="ann ${a.pinned ? 'pinned' : ''} ${a.priority === 'important' ? 'important' : ''}" data-id="${esc(a.id)}">
        <div class="ann-head">
          <span class="ann-title">${a.pinned ? '📌 ' : ''}${esc(a.title)}</span>
          ${a.priority === 'important' ? '<span class="tag prio-high">Important</span>' : ''}
        </div>
        ${a.body ? `<div class="ann-body">${esc(a.body).replace(/\n/g, '<br>')}</div>` : ''}
        <div class="task-meta">
          ${a.eventDate ? `<span class="tag" style="--c:var(--blue)">📅 ${fmt(a.eventDate + 'T00:00:00')}</span>` : ''}
          <span>Posted ${fmt(a.created, true)}${a.updated && a.updated !== a.created ? ' · edited ' + fmt(a.updated, true) : ''}</span>
        </div>
        <div class="ann-actions">
          <button class="btn" data-act="edit">Edit</button>
          <button class="btn" data-act="pin">${a.pinned ? 'Unpin' : 'Pin'}</button>
          <button class="btn danger" data-act="delete">Delete</button>
        </div>
      </li>`).join('');
  }

  // ---------- Create / edit ----------
  function formItem() {
    return { title: $('#fTitle').value, body: $('#fBody').value, eventDate: $('#fDate').value, priority: $('#fPriority').value, pinned: $('#fPinned').checked };
  }
  function resetForm() {
    editingId = null; $('#annForm').reset(); $('#formError').textContent = '';
    $('#formTitle').textContent = 'New announcement'; $('#saveBtn').textContent = 'Post announcement';
    $('#cancelEdit').classList.add('hidden');
  }
  $('#cancelEdit').addEventListener('click', resetForm);
  $('#annForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = $('#saveBtn'); btn.disabled = true; $('#formError').textContent = '';
    const req = editingId ? call('update', { id: editingId, item: formItem() }) : call('create', { item: formItem() });
    req.then((d) => {
      btn.disabled = false;
      if (!d.ok) { $('#formError').textContent = errText(d.error); if (d.error === 'not_found') refresh(); return; }
      toast(editingId ? 'Announcement updated' : 'Announcement posted'); resetForm(); refresh();
    });
  });

  $('#adminList').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-act]'); if (!b) return;
    const id = b.closest('.ann').dataset.id; const a = items.find((x) => x.id === id); if (!a) return;
    if (b.dataset.act === 'edit') {
      editingId = id;
      $('#fTitle').value = a.title; $('#fBody').value = a.body; $('#fDate').value = a.eventDate || '';
      $('#fPriority').value = a.priority; $('#fPinned').checked = a.pinned;
      $('#formTitle').textContent = 'Edit announcement'; $('#saveBtn').textContent = 'Save changes';
      $('#cancelEdit').classList.remove('hidden');
      $('#annForm').scrollIntoView({ behavior: 'smooth', block: 'center' }); $('#fTitle').focus();
    } else if (b.dataset.act === 'pin') {
      b.disabled = true;
      call('update', { id, item: Object.assign({}, a, { pinned: !a.pinned }) }).then((d) => { if (!d.ok) toast(errText(d.error)); refresh(); });
    } else if (b.dataset.act === 'delete') {
      if (!confirm('Delete “' + a.title + '”? This cannot be undone.')) return;
      b.disabled = true;
      call('delete', { id }).then((d) => { if (!d.ok) toast(errText(d.error)); else toast('Announcement deleted'); if (editingId === id) resetForm(); refresh(); });
    }
  });

  // ---------- Start ----------
  if (!API) show('#notConfigured');
  else if (sessionStorage.getItem(PASS_KEY)) { show('#dashboard'); refresh(); }
  else show('#login');
})();
