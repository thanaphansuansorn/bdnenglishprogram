# B.D.N English Program

A single-page student hub for Grade 7 English Program students and parents (English / ไทย).

## Run it
Open `index.html` in any browser. Notes, schedule, quick notes, calendar link and
students added on the page save automatically in that browser's LocalStorage.
Announcements come from teachers (see "Teacher announcements" below) and are the same for everyone.
Use **Back up data / Restore** in the footer to move data to another device.

## Files
- `index.html` – page structure
- `css/style.css` – theme (Pistachio #B9C255 · Frost #E6F1FA · Iced Denim #5798D7, light + dark)
- `js/app.js` – all features of the main page
- `js/config.js` – site settings (the announcements web app URL)
- `admin.html`, `js/admin.js` – teacher admin page (dashboard + manage announcements)
- `apps-script/Code.gs` – Google Apps Script backend for announcements (paste into Apps Script, not served by the site)
- `js/students.js` – the class roster everyone sees
- `images/students/` – put student photos here

## Add real students (visible to everyone)
1. Get permission from each student **and** their parents before publishing a photo. Use nicknames only.
2. Put photos in `images/students/` (square, ~400×400 px, under 200 KB), e.g. `mild.jpg`.
3. Edit `js/students.js`: `{ nickname: "Mild", no: "12", photo: "images/students/mild.jpg" }`
   and delete the `placeholder: true` sample lines.

Students added with the "+ Add student" button stay on that one browser only.

## Teacher announcements (one-time setup)
Announcements are stored in a Google Sheet and served by a small Google Apps Script web app.
Students and parents can only read them. Teachers post from `admin.html` with a passcode.

1. Create a new Google Sheet (e.g. "BDN Announcements"). Use an account that can share a web app with
   **Anyone**. If your school account doesn't offer "Anyone" in step 5, use a personal Gmail account.
2. In the sheet: **Extensions → Apps Script**. Delete what's there and paste all of `apps-script/Code.gs`. Save.
3. **Project Settings (gear icon) → Script properties → Add script property**:
   name `ADMIN_PASSCODE`, value = a long passcode only teachers know. Save.
4. Back in the editor, choose the `setup` function and click **Run**. Approve the permissions.
5. **Deploy → New deployment → gear → Web app**. Execute as: **Me**. Who has access: **Anyone**. Deploy.
   Copy the **Web app URL** (ends in `/exec`).
6. In this repository, edit `js/config.js` and paste the URL: `announcementsApi: 'https://script.google.com/macros/s/…/exec'`. Commit.
7. Open `https://thanaphansuansorn.github.io/bdnenglishprogram/admin.html`, sign in with the passcode, and post.

To change the passcode, edit the `ADMIN_PASSCODE` script property (no redeploy needed).
If you change `Code.gs` later, use **Deploy → Manage deployments → Edit → Version: New version** so the URL stays the same.
After 10 wrong passcode tries, sign-in is locked for 10 minutes.

## Show your class Google Calendar
Google Calendar → Settings → your class calendar → "Integrate calendar" → copy the Public URL
(or the `src` link in the embed code) → on the site click **Set calendar** and paste it.
The calendar must be shared publicly, or viewers must be signed in to an account that can see it.

## Deploy on GitHub Pages
The site is published from the `main` branch, root folder. Every push to `main` updates the live site within a minute or two.

Note: a public GitHub Pages site can be seen by anyone with the link. Only publish student photos with consent.

Live site: https://thanaphansuansorn.github.io/bdnenglishprogram/
