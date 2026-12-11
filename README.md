# B.D.N English Program

A single-page student hub for Grade 7 English Program students and parents (English / ไทย).

## Run it
The public site is read-only. Students and parents can:
1. read teacher announcements,
2. view the class Google Calendar and add it to their own calendar (Google, iPhone/Mac, or a .ics download),
3. send a private message to the teacher (topic, message, optional nickname; nothing else is collected),
plus use the focus timer and open the Grade Tracker.

Everything is managed by teachers on `admin.html` (announcements, private messages) or in the repo
(`js/config.js` for the calendar, `js/teachers.js` for the teacher list).
Use **Back up data / Restore** in the footer to move data to another device.

## Files
- `index.html` – page structure
- `css/style.css` – theme (Pistachio #B9C255 · Frost #E6F1FA · Iced Denim #5798D7, light + dark)
- `js/app.js` – all features of the main page
- `js/config.js` – site settings (the announcements web app URL)
- `admin.html`, `js/admin.js` – teacher admin page (dashboard + manage announcements)
- `apps-script/Code.gs` – Google Apps Script backend for announcements (paste into Apps Script, not served by the site)
- `js/timetable.js` – the class timetable (read-only for everyone)
- `js/saturday.js` – the Saturday class schedule (ตารางเรียนวันเสาร์)
- `js/teachers.js` – the "Our Teachers" list everyone sees
- `images/teachers/` – put teacher photos here

## Add real teachers (visible to everyone)
1. Only publish a teacher's photo and name with that teacher's permission.
2. Put photos in `images/teachers/` (square, ~400×400 px, under 200 KB), e.g. `kru-ann.jpg`.
3. Edit `js/teachers.js`, for example
   `{ name: { en: "Teacher Ann", th: "ครูแอน" }, role: { en: "English", th: "ภาษาอังกฤษ" }, photo: "images/teachers/kru-ann.jpg" }`,
   and delete the `placeholder: true` sample entries.

## Teacher announcements (one-time setup)
Announcements are stored in a Google Sheet and served by a small Google Apps Script web app.
Students and parents can only read announcements and send private messages. Teachers sign in to `admin.html` with a passcode to post announcements and read messages (Reports sheet).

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
Pictures attached to announcements are saved in a Drive folder called "BDN Announcement Images" (viewable by anyone with the link). Deleting or replacing a picture moves the old file to Drive trash.
If you change `Code.gs` later (paste the new version over the old one, then run `setup` again), use **Deploy → Manage deployments → Edit → Version: New version** so the URL stays the same.
After 10 wrong passcode tries, sign-in is locked for 10 minutes.

## Update the timetable (each semester)
Edit `js/timetable.js`: change `title`, then each day's periods (`1` = Monday … `5` = Friday).
Each period is `{ code, name, teacher, room }`; leave a period number out if it's empty.
Period times are in `periods`; lunch is set by `lunch.period`. Commit, and the site updates in a minute or two.
Today's row and the current period are highlighted automatically (Thailand time).

## Update the Saturday classes (ตารางเรียนวันเสาร์)
Edit `js/saturday.js`. Each Saturday is one line in `sessions`, e.g. `{ date: '2026-12-12', classes: ['thai', 'eng'] }`:
`date` is the Western (ค.ศ.) date (พ.ศ. 2569 = 2026), and `classes` lists the subject for each time slot in `slots`.
Subjects (name and tag colour) are set once in `subjects`. The next Saturday class is highlighted automatically
(Thailand time), and past Saturdays are hidden behind a "Show past classes" button.

## Class Google Calendar
Set `calendarId` in `js/config.js` (Google Calendar → Settings → the calendar → "Integrate calendar" → Calendar ID).
Turn on **Make available to public** in that calendar's access permissions so everyone can see it and add it.

## Deploy on GitHub Pages
The site is published from the `main` branch, root folder. Every push to `main` updates the live site within a minute or two.

Note: a public GitHub Pages site can be seen by anyone with the link. Only publish photos with consent.

Live site: https://thanaphansuansorn.github.io/bdnenglishprogram/

## Air quality card (ค่าฝุ่น PM2.5)
The "Air Quality (PM2.5)" card shows the current US AQI with a colour-coded level and advice for students in
English and Thai. It refreshes every 30 minutes and keeps the last reading if the data can't be loaded.

**Show the same number as IQAir (recommended).** IQAir's number needs a free IQAir key. The key is kept in the
announcements Apps Script, so it never appears in the website code.
1. Sign up at https://www.iqair.com/dashboard/api and create a free **Community** API key.
2. Open the announcements Apps Script (the Google Sheet → **Extensions → Apps Script**) and paste the latest
   `apps-script/Code.gs` over the old code. Save.
3. **Project Settings → Script properties → Add script property**: name `IQAIR_KEY`, value = your key. Save.
4. **Deploy → Manage deployments → pencil (Edit) → Version: New version → Deploy** (the URL stays the same).

The card then shows the AQI and main pollutant from IQAir's station nearest to Bang Kruai (change `AIR_LAT` /
`AIR_LON` in `Code.gs` to move it), labelled with the place name IQAir returns.
The script asks IQAir at most once every 10 minutes, well inside the free plan's limits. The free key expires after
a year; renew it on the IQAir dashboard and update `IQAIR_KEY`.

**Without a key**, the card uses the free [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api)
for Bang Kruai (AQI, PM2.5, PM10). It is a model estimate, so it can differ from IQAir's station readings.
Change the location (`lat`, `lon`, `place`) or the IQAir link (`detailsUrl`) in `js/config.js` → `airQuality`.
