# B.D.N English Program

A single-page student hub for Grade 7 English Program students and parents (English / ไทย).

## Run it
Open `index.html` in any browser. Everything (tasks, notes, schedule, quick notes, calendar link,
students added on the page) saves automatically in that browser's LocalStorage.
Use **Back up data / Restore** in the footer to move data to another device.

## Files
- `index.html` – page structure
- `css/style.css` – theme (Pistachio #B9C255 · Frost #E6F1FA · Iced Denim #5798D7, light + dark)
- `js/app.js` – all features
- `js/students.js` – the class roster everyone sees
- `images/students/` – put student photos here

## Add real students (visible to everyone)
1. Get permission from each student **and** their parents before publishing a photo. Use nicknames only.
2. Put photos in `images/students/` (square, ~400×400 px, under 200 KB), e.g. `mild.jpg`.
3. Edit `js/students.js`: `{ nickname: "Mild", no: "12", photo: "images/students/mild.jpg" }`
   and delete the `placeholder: true` sample lines.

Students added with the "+ Add student" button stay on that one browser only.

## Show your class Google Calendar
Google Calendar → Settings → your class calendar → "Integrate calendar" → copy the Public URL
(or the `src` link in the embed code) → on the site click **Set calendar** and paste it.
The calendar must be shared publicly, or viewers must be signed in to an account that can see it.

## Deploy on GitHub Pages
1. Create a new repository on github.com (e.g. `bdn-english-program`).
2. Click **Add file → Upload files**, drag in everything in this folder (keep the `css`, `js`, `images` folders), and commit.
3. Go to **Settings → Pages**, set Source to **Deploy from a branch**, branch `main`, folder `/ (root)`, Save.
4. After about a minute the site is live at `https://<your-username>.github.io/bdn-english-program/`.

Note: a public GitHub Pages site can be seen by anyone with the link. Only publish student photos with consent.

Live site: https://thanaphansuansorn.github.io/bdnenglishprogram/
