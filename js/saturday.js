/*
 * ===== SATURDAY CLASSES (ตารางเรียนวันเสาร์ — shown to everyone, read-only) =====
 *
 * How to edit:
 *   - "slots": the class times. Every Saturday uses the same times.
 *   - "subjects": one entry per subject (name, colour, teacher). The key (thai, sci, …) is used in "sessions".
 *   - "sessions": one line per Saturday. date is the Western (ค.ศ.) date as YYYY-MM-DD,
 *     e.g. 14 พ.ย. 2569 = '2026-11-14'. "classes" lists the subject key for each slot, in order.
 *     Teacher names are shown as written (Thai) in both languages.
 *     Add a "note" to a session to show a short message on it (e.g. a room change).
 * The next Saturday class is highlighted automatically (Thailand time). Past Saturdays are greyed out.
 */
window.BDN_SATURDAY = {
  title: {
    th: 'ตารางเรียนเสริมวันเสาร์ ภาคเรียนที่ 2 ปีการศึกษา 2569',
    en: 'Saturday classes · Semester 2, academic year 2569 (2026)'
  },
  place: { th: 'โรงเรียนบดินทร์ฯ นนทบุรี', en: 'Bodindecha Nonthaburi School' },
  slots: [
    { start: '08:00', end: '10:00' },
    { start: '10:30', end: '12:30' }
  ],
  break: { start: '10:00', end: '10:30', th: 'พักเบรก', en: 'Break' },

  subjects: {
    math: { th: 'คณิตศาสตร์', en: 'Mathematics', color: '#5798d7',
      teacher: 'นายนันทิพัฒน์ ธงอุทธ', nick: 'อ.กราวคุ้ง' },
    thai: { th: 'ภาษาไทย', en: 'Thai', color: '#e2685f',
      teacher: 'นายธนพวัฒน์ ที่อง่า', nick: 'อ.หยก' },
    eng: { th: 'ภาษาอังกฤษ', en: 'English', color: '#8a6fd1',
      teacher: 'นายภัทวพงศ์ หนานกุล', nick: 'อ.คะ' },
    sci: { th: 'วิทยาศาสตร์', en: 'Science', color: '#8f9a2c',
      teacher: 'นางสาววิศรา แก้วสน', nick: 'อ.บิม' }
  },

  sessions: [
    { date: '2026-11-14', classes: ['thai', 'sci'] },
    { date: '2026-11-21', classes: ['thai', 'math'] },
    { date: '2026-11-28', classes: ['sci', 'math'] },
    { date: '2026-12-12', classes: ['thai', 'eng'] },
    { date: '2026-12-19', classes: ['eng', 'math'] },
    { date: '2027-01-09', classes: ['eng', 'sci'] },
    { date: '2027-01-16', classes: ['eng', 'math'] },
    { date: '2027-01-23', classes: ['thai', 'sci'] },
    { date: '2027-01-30', classes: ['thai', 'math'] },
    { date: '2027-02-06', classes: ['eng', 'sci'] }
  ]
};
