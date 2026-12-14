/* Shared database settings.
   Leave url and key empty to keep the app on this browser only (local test mode).
   To share data between phones, paste your Supabase Project URL and the PUBLISHABLE (anon) key.
   Never paste the secret / service_role key or the database password here: this file is public. */
window.CLOUD_CONFIG = {
  url: "",   // e.g. "https://abcdefghijkl.supabase.co"
  key: "",   // e.g. "sb_publishable_..." (or the older "anon public" key that starts with eyJ)
  app: "dirtna",
  localKey: "nq_db",
  maps: [],
  every: 20, // seconds between checks for new data
  afterLoad: function () { if (typeof upgradeUsers === "function") upgradeUsers(); }
};
