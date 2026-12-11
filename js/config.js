/*
 * ===== SITE SETTINGS =====
 * See README → "Teacher announcements" for setup.
 * The announcementsApi URL is safe to publish: the public can only READ announcements
 * and SEND a private message. Reading messages, posting, editing and deleting need the teacher passcode, which is stored in
 * Apps Script (Script properties), never in this website's code.
 */
window.BDN_CONFIG = {
  // Class Google Calendar shown on the main page (Google Calendar → Settings → this calendar →
  // "Integrate calendar" → Calendar ID). The calendar must be public for others to see it.
  calendarId: 'c_b9aafd0c6e33a338022171d8b5a99721eb82283596c16d8119aa7fc21255271a@group.calendar.google.com',

  // Announcements + private messages backend (Google Apps Script web app URL ending in /exec).
  announcementsApi: 'https://script.google.com/macros/s/AKfycbwLwXjZD0WLoVEnLyLLCIpWyPOsXgchnORPsYxd-Dc7k8khxgt3GZWNIyBG7cymE7kfTQ/exec',

  // Air quality (PM2.5) card. To show IQAir's reading from its station nearest Bang Kruai, add your free
  // IQAir key as the Script property IQAIR_KEY in the announcements Apps Script (see README → "Air quality card").
  // Without it, the card uses Open-Meteo (free, no key, a model estimate for the coordinates below).
  airQuality: {
    lat: 13.8050, lon: 100.4720,                       // Bang Kruai, Nonthaburi
    place: { en: 'Bang Kruai, Nonthaburi', th: 'บางกรวย นนทบุรี' },
    iqairPlace: { en: 'Bang Kruai area (IQAir)', th: 'พื้นที่บางกรวย (IQAir)' },
    detailsUrl: 'https://www.iqair.com/th/air-quality/thailand/bangkok/bangkok'
  }
};
