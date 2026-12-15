# How Dirtna is built and how to run it

## Built with
- Plain HTML, CSS and JavaScript. No build step, no server needed.
- `index.html` app shell, loader and footer · `app.js` all pages, sign in and accounts · `data.js` places (with map coordinates), report types, teams and demo accounts (edit it to add places) · `map.js` the maps · `icons.js` the line icons used in the menu and buttons · `styles.css` design
- `vendor/leaflet/` street and satellite maps (Leaflet 1.9.4, BSD-2 licence). Tiles: Esri World Street Map (street) and Esri World Imagery (satellite), only when online. Each place can also open in Google Maps, with directions
- The drawn map uses the real coastline from Natural Earth (public domain), so it works offline too
- `vendor/qrcode.js` QR codes (MIT licence, Kazuhiko Arase)
- `fonts/` Arabic fonts El Messiri (titles) and Tajawal (text), SIL Open Font Licence. They apply only to Arabic letters; English stays in Times New Roman
- `manifest.json` + `sw.js` install on phones and work offline after the first visit

## Where data is saved
- Since 15 Dec: a shared online database (Supabase, `cloud.js`), so a report sent on one phone reaches the team's phone within seconds. Each device also keeps a copy in the browser (localStorage, key `nq_db`), so it still opens offline. Passwords are scrambled with SHA-256. Setup: [DATABASE_SETUP.md](DATABASE_SETUP.md) · plan: [DATABASE_PLAN.md](DATABASE_PLAN.md).
- Version 11 adds to each report: `confirmed` (a visitor said it is clean) and `reopened` (a visitor reopened it with a photo).

## Run it
- **On a computer:** double-click `index.html`, or open the live link.
- **In VS Code:** open this folder, install the "Live Server" extension, right-click `index.html` → **Open with Live Server**.
- **On a phone:** open the live link, then Share → **Add to Home Screen** (iPhone) or menu → **Install app** (Android).
- After an update, if the old version still shows: refresh twice, or clear the site data in the browser.

## Files in docs/
| File | What it is |
|---|---|
| Dirtna_Proposal_Updated.pdf / .docx | Proposal: the idea, how it grew, what works today |
| Dirtna_Guide_for_Judges.docx | Guide for judges and for running the project |
| TRY_THE_DEMO.md | Demo accounts and a walkthrough |
| CHANGES.md | What changed on 12 Dec, with before and after pictures |
| DATABASE_PLAN.md | The tables, what goes in and out, and who can see what |
| SOURCES.md | All sources with links |
| dirtna-flow.png / .svg | Flowchart |
| QR_Signs_Dirtna.pdf, qr/ | Printable QR signs and one image per place |
| Dirtna_Demo_Video.mp4 | 1-minute demo video |
| videos/ | How-to videos: visitor on a phone, field team on a phone, admin on a laptop, registered visitor |
| changes/ | Pictures used in CHANGES.md |
| evidence-log.csv | Real contacts and tests, dated (initials or roles only) |
| *.jpg | Screenshots |
