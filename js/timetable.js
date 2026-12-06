/*
 * ===== CLASS TIMETABLE (shown to everyone, read-only) =====
 * M.1/7 EP (English Program) · Semester 2 · Academic year 2569
 *
 * To update next semester: change "title", then edit each day's periods below.
 *   - Each period is { code, name, teacher, room } (leave a field out if it's empty).
 *   - A period with nothing in it: leave its number out.
 *   - "span: 2" makes one cell cover two periods (e.g. Club for periods 9–10).
 * Days: 1 = Monday … 5 = Friday. Times are in "periods" (Thailand time).
 */
window.BDN_TIMETABLE = {
  title: {
    th: 'ตารางเรียนชั้นมัธยมศึกษาปีที่ 1/7 กลุ่มการเรียน EP (English program) ภาคเรียนที่ 2 ปีการศึกษา 2569',
    en: 'M.1/7 English Program timetable · Semester 2, academic year 2569 (2026)'
  },
  homeroom: { start: '08:00', end: '08:40', th: 'โฮมรูม', en: 'Homeroom' },
  lunch: { period: 4, th: 'พักกลางวัน', en: 'Lunch break' },
  periods: [
    { n: 1, start: '08:40', end: '09:30' },
    { n: 2, start: '09:30', end: '10:20' },
    { n: 3, start: '10:20', end: '11:10' },
    { n: 4, start: '11:10', end: '12:00' },
    { n: 5, start: '12:00', end: '12:50' },
    { n: 6, start: '12:50', end: '13:40' },
    { n: 7, start: '13:40', end: '14:30' },
    { n: 8, start: '14:30', end: '15:20' },
    { n: 9, start: '15:20', end: '16:10' },
    { n: 10, start: '16:10', end: '17:00' }
  ],
  days: {
    1: { // จันทร์ Monday
      1: { code: 'ค21102', name: 'Maths 2', teacher: 'ครู Alyssa', room: '335' },
      2: { code: 'อ21102', name: 'English 2', teacher: 'ครู Finelareign', room: '335' },
      3: { code: 'ก21206', name: 'ภาษาเอเชีย 2', teacher: 'ครูวงศ์วริศ', room: '335' },
      5: { code: 'ส21202', name: 'เจ้าพระยาบดินทร2', teacher: 'ครูวิลาวัณย์', room: '335' },
      6: { code: 'ส21103', name: 'Social studies 2', teacher: 'ครู Finelareign', room: '335' },
      7: { code: 'ว21202', name: 'Additional Science 2', teacher: 'ครู Esthephanie', room: '335' },
      8: { code: 'ว21202', name: 'Additional Science 2', teacher: 'ครู Esthephanie', room: '335' },
      9: { code: 'ง21102', name: 'การงานอาชีพ', teacher: 'ครูธนพรรษ์', room: '335' }
    },
    2: { // อังคาร Tuesday
      1: { code: 'ศ21102', name: 'ศิลปะ 2', teacher: 'ครูเดชา', room: '467' },
      2: { code: 'ศ21102', name: 'ศิลปะ 2', teacher: 'ครูเดชา', room: '467' },
      3: { code: 'ค21102', name: 'Maths 2', teacher: 'ครู Alyssa', room: '335' },
      5: { code: 'อ21202', name: 'English for Communication2', teacher: 'ครู Finelareign', room: '335' },
      6: { code: 'อ21202', name: 'English for Communication2', teacher: 'ครู Finelareign', room: '335' },
      7: { code: 'ว21102', name: 'Science 2', teacher: 'ครู Esthephanie', room: '335' },
      8: { code: 'ว21102', name: 'Science 2', teacher: 'ครู Esthephanie', room: '335' },
      9: { name: 'Self-Study' }
    },
    3: { // พุธ Wednesday
      1: { code: 'ท21102', name: 'ภาษาไทย 2', teacher: 'ครูอุบลพิชญ์', room: '335' },
      2: { code: 'ค21204', name: 'Additional Maths 2', teacher: 'ครู Alyssa', room: '335' },
      3: { code: 'ค21204', name: 'Additional Maths 2', teacher: 'ครู Alyssa', room: '335' },
      5: { code: 'พ21104', name: 'พลศึกษา', teacher: 'ครูศรุตยา', room: 'ไม่ระบุ' },
      6: { code: 'ส21203', name: 'การป้องกันการทุจริต', teacher: 'ครูปองภพ', room: '335' },
      7: { code: 'ส21103', name: 'Social studies2', teacher: 'ครู Finelareign', room: '335' },
      8: { name: 'Morals M.1' },
      9: { name: 'Club' }
    },
    4: { // พฤหัสบดี Thursday
      1: { code: 'ส21104', name: 'ประวัติศาสตร์ 2', teacher: 'ครูคัมภีร์', room: '335' },
      2: { code: 'อ21102', name: 'English 2', teacher: 'ครู Finelareign', room: '335' },
      3: { code: 'ค21102', name: 'Maths 2', teacher: 'ครู Alyssa', room: '335' },
      5: { code: 'ว21102', name: 'Science 2', teacher: 'ครู Esthephanie', room: '335' },
      6: { code: 'ก21202', name: 'เกาหลีพื้นฐาน 2', teacher: 'ครูปาจรีย์', room: '335' },
      7: { code: 'ก21202', name: 'เกาหลีพื้นฐาน 2', teacher: 'ครูปาจรีย์', room: '335' },
      8: { code: 'ก21902', name: 'ลูกเสือ - เนตรนารี' },
      9: { name: 'Self-Study' }
    },
    5: { // ศุกร์ Friday
      1: { code: 'ท21102', name: 'ภาษาไทย 2', teacher: 'ครูอุบลพิชญ์', room: '335' },
      2: { code: 'ท21102', name: 'ภาษาไทย 2', teacher: 'ครูอุบลพิชญ์', room: '335' },
      3: { code: 'อ21102', name: 'English 2', teacher: 'ครู Finelareign', room: '335' },
      5: { code: 'ส21103', name: 'Social studies 2', teacher: 'ครู Finelareign', room: '335' },
      6: { code: 'พ21103', name: 'Health 2', teacher: 'ครู Esthephanie', room: '335' },
      7: { code: 'ว21203', name: 'Computer Program 1', teacher: 'ครู Alyssa', room: 'Com 1' },
      8: { code: 'ว21203', name: 'Computer Program 1', teacher: 'ครู Alyssa', room: 'Com 1' },
      9: { code: 'ก21905', name: 'แนะแนว', teacher: 'ครูสุปราณี', room: '335' }
    }
  }
};
