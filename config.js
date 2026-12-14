/* Shared database settings.
   Leave url and key empty to keep the app on this browser only (local test mode).
   To share data between phones, paste your Supabase Project URL and the PUBLISHABLE (anon) key.
   Never paste the secret / service_role key or the database password here: this file is public. */
window.CLOUD_CONFIG = {
  url: "https://kgcuubzmybhauonfgckp.supabase.co",   // e.g. "https://abcdefghijkl.supabase.co"
  key: "sb_publishable_Q0sczpMPSUr4ZrLfuV53vw_Ub2U1v86",   // e.g. "sb_publishable_..." (or the older "anon public" key that starts with eyJ)
  app: "dirtna",
  localKey: "nq_db",
  maps: [],
  every: 20, // seconds between checks for new data
  afterLoad: function () { if (typeof upgradeUsers === "function") upgradeUsers(); }
};
