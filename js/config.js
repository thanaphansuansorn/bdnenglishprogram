/*
 * ===== SITE SETTINGS =====
 * announcementsApi: the Web app URL from your Google Apps Script deployment
 * (it ends in /exec). See README → "Teacher announcements" for setup.
 * This URL is safe to publish: it only lets people READ announcements.
 * Posting, editing and deleting need the teacher passcode, which is stored in
 * Apps Script (Script properties), never in this website's code.
 */
window.BDN_CONFIG = {
  announcementsApi: 'https://script.google.com/macros/s/AKfycbwLwXjZD0WLoVEnLyLLCIpWyPOsXgchnORPsYxd-Dc7k8khxgt3GZWNIyBG7cymE7kfTQ/exec'
};
