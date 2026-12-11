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

  // Air quality (PM2.5) card. Default data: Open-Meteo (free, no key, model estimate for the
  // coordinates below, updated hourly). Optional: paste a free IQAir/AirVisual Community API key
  // (https://www.iqair.com/dashboard/api) into iqairKey to use IQAir's nearest-station US AQI instead.
  // Note: anything in this file is public, so only use a free key you don't mind others seeing.
  airQuality: {
    lat: 13.8050, lon: 100.4720,                       // Bang Kruai, Nonthaburi
    place: { en: 'Bang Kruai, Nonthaburi', th: 'บางกรวย นนทบุรี' },
    iqairKey: '',
    detailsUrl: 'https://www.iqair.com/th/air-quality/thailand/bangkok/bangkok'
  }
};
