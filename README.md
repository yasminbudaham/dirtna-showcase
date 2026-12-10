<p align="center"><img src="assets/logo-full.png" alt="Naqaa | نقاء - Khalleeha Nadheefa" width="320"></p>

# Naqaa | نقاء - Khalleeha Nadheefa | خلّها نظيفة

**Tatweer Hackathon Edition 2 · Track 1: Environment · Al Dhafra**

**Try it live:** https://yasminbudaham.github.io/naqaa-showcase/

## The problem
Beaches and desert camps in Al Dhafra get rubbish, fire pits left burning, and injured animals. Visitors see them, but don't know who to tell, or whether anything was done.

## The solution
Naqaa starts from a **QR sign at the place itself**.
1. **Scan** the sign at the beach or camp. The place is filled in automatically.
2. **Snap** a photo and pick what it is: rubbish, fire pit, injured animal or other.
3. **The right team acts:** the admin checks it and sends it to the municipality crew or the wildlife rescue team.
4. **Follow** the report with its reference number until it is cleared, with the team's after photo.

No app and no account for visitors. It works in English and Arabic, on phones, tablets and computers, and can be installed on the home screen.

## See it

| What | File |
|---|---|
| Live prototype | https://yasminbudaham.github.io/naqaa-showcase/ |
| Demo video (1 minute, English and Arabic captions) | [docs/Naqaa_Demo_Video.mp4](docs/Naqaa_Demo_Video.mp4) |
| QR signs for the 7 places (print and fix at each beach or camp) | [docs/QR_Signs_Naqaa.pdf](docs/QR_Signs_Naqaa.pdf) |
| QR images, one per file | [docs/qr/](docs/qr/) |
| Guide for the judges (accounts, how to try it, every file explained) | [docs/Naqaa_Guide_for_Judges.docx](docs/Naqaa_Guide_for_Judges.docx) |

## Screenshots
| Home | Visitor on a phone |
|---|---|
| ![Home](docs/home.jpg) | ![Phone flow](docs/phone-flow.jpg) |
| **Admin dashboard** | **One login, choose your role** |
| ![Admin](docs/admin.jpg) | ![Login](docs/login.jpg) |

## Try the demo
Visitors never log in. Staff use **Staff login**, then a pop-up asks: continue as **Field team member** or **Admin**.

| Username | Password | Can continue as |
|---|---|---|
| judge | Judge@2026 | Admin or Field team |
| admin | Admin@2026 | Admin or Field team |
| team | Team@2026 | Field team (municipality) |
| wildlife | Wild@2026 | Field team (wildlife rescue) |

New staff can press **New? Create an account**. Accounts are saved in the app's database (passwords scrambled with SHA-256). Admins see them under **Staff accounts**.

Suggested flow: **Report** a fire pit at Moreeb camp → **Admin** checks it and sends it to the team → **Field team** marks "On my way" then "Cleared" with a photo → **Track** shows every step to the visitor.

**QR signs** are printed and fixed at each beach or camp. Visitors scan the real sign there. The page that prints the signs is for staff only.

## How it is built
- Plain HTML, CSS and JavaScript. No build step, no server needed.
- `index.html` app shell · `app.js` all pages · `data.js` places, types, teams (edit to add places) · `styles.css` design
- `vendor/qrcode.js` QR codes (MIT licence, Kazuhiko Arase)
- `manifest.json` + `sw.js` install on phones and work offline
- Demo data is saved in the browser of each device (localStorage). The next step is a shared online database so reports reach the team's phones directly.

## Run it
- **On a computer:** double-click `index.html`, or open the live link above.
- **In VS Code:** open this folder, install the "Live Server" extension, right-click `index.html` → **Open with Live Server**.
- **On a phone:** open the live link, then Share → **Add to Home Screen** (iPhone) or menu → **Install app** (Android).

## Next steps
- Shared database and phone alerts for teams
- Pilot with 3 real QR signs at a beach and a desert camp
- Numbers for the municipality: reports per place, time to clear, busy weekends

Made by Yasmin Budaham · MIT licence
