/*
 * ===== CLASS ROSTER (shown to everyone who opens the site) =====
 *
 * How to add real students:
 *   1. Put each photo in the folder  images/students/  (e.g. images/students/mild.jpg).
 *      Square photos around 400x400 px work best. Keep each file small (< 200 KB).
 *   2. Add one line per student below:  { nickname: "Mild", no: "12", photo: "images/students/mild.jpg" }
 *   3. Delete the placeholder lines (the ones with placeholder: true).
 *
 * PRIVACY: students are minors. Only publish a photo with permission from the
 * student AND their parents. Use nicknames only, never full names, on a public site.
 *
 * Students added with the "+ Add student" button on the page are saved only in
 * that browser (LocalStorage). To make them visible to everyone, add them here.
 */
window.BDN_STUDENTS = [
  { nickname: "Student A", no: "1", photo: "", placeholder: true },
  { nickname: "Student B", no: "2", photo: "", placeholder: true },
  { nickname: "Student C", no: "3", photo: "", placeholder: true },
  { nickname: "Student D", no: "4", photo: "", placeholder: true }
];
