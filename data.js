/* Naqaa data: places with QR signs, report types, statuses, teams, and demo reports.
   Edit this file to add your own places. */
const NAQAA = {
  places: [
    { id: "mirfa",   en: "Mirfa beach",               ar: "شاطئ المرفأ",          kind: "beach", x: 640, y: 92 },
    { id: "ruwais",  en: "Ruwais beach",              ar: "شاطئ الرويس",          kind: "beach", x: 300, y: 100 },
    { id: "jd",      en: "Jebel Dhanna beach",        ar: "شاطئ جبل الظنة",       kind: "beach", x: 205, y: 88 },
    { id: "sila",    en: "Sila beach",                ar: "شاطئ السلع",           kind: "beach", x: 70,  y: 110 },
    { id: "moreeb",  en: "Moreeb dune camp, Liwa",    ar: "مخيم تل مرعب، ليوا",   kind: "camp",  x: 520, y: 372 },
    { id: "hameem",  en: "Hameem desert camp",        ar: "مخيم حميم الصحراوي",   kind: "camp",  x: 690, y: 330 },
    { id: "zayed",   en: "Madinat Zayed camp area",   ar: "منطقة مخيمات مدينة زايد", kind: "camp", x: 470, y: 230 }
  ],
  types: {
    rubbish: { en: "Rubbish",        ar: "نفايات",            icon: "🗑️", color: "#d68910", team: "municipality" },
    fire:    { en: "Fire pit",       ar: "موقد نار",          icon: "🔥", color: "#c0392b", team: "municipality" },
    animal:  { en: "Injured animal", ar: "حيوان مصاب",        icon: "🐢", color: "#7d3c98", team: "wildlife" },
    other:   { en: "Other",          ar: "أخرى",              icon: "❔", color: "#5d6b66", team: "municipality" }
  },
  status: [
    { id: "received", en: "Report received",   ar: "تم استلام البلاغ" },
    { id: "checked",  en: "Checked",           ar: "تم التحقق" },
    { id: "onway",    en: "Team on the way",   ar: "الفريق في الطريق" },
    { id: "cleared",  en: "Cleared",           ar: "تمت المعالجة" }
  ],
  teams: {
    municipality: { en: "Al Dhafra Municipality crew", ar: "فريق بلدية الظفرة" },
    wildlife:     { en: "Wildlife rescue team",        ar: "فريق إنقاذ الحياة البرية" }
  },
  /* Demo staff accounts. They are saved (with the password scrambled) in the app's database the first time it opens.
     roles: "team" = field team member, "admin" = admin. After login, a pop-up asks which one to continue as. */
  demoAccounts: [
    { name: "Judge (demo)",          username: "judge",    password: "Judge@2026", roles: ["admin", "team"], team: "municipality" },
    { name: "Naqaa Admin",           username: "admin",    password: "Admin@2026", roles: ["admin", "team"], team: "municipality" },
    { name: "Mirfa crew member",     username: "team",     password: "Team@2026",  roles: ["team"],          team: "municipality" },
    { name: "Wildlife rescuer",      username: "wildlife", password: "Wild@2026",  roles: ["team"],          team: "wildlife" }
  ],
  demoReports: [
    { place: "ruwais", type: "rubbish", note: "Plastic bags and bottles near the shaded seats.", hoursAgo: 30, status: "cleared", afterNote: "3 bags collected." },
    { place: "moreeb", type: "fire",    note: "Fire pit left burning after a camp, near the parking.", hoursAgo: 5, status: "onway" },
    { place: "mirfa",  type: "animal",  note: "Turtle on the sand, not moving much.", hoursAgo: 2, status: "checked" },
    { place: "hameem", type: "rubbish", note: "Camp left with food waste and cans.", hoursAgo: 1, status: "received" }
  ]
};
