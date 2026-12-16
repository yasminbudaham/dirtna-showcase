# Milestone 3: Working core | Dirtna | ديرتنا

Tatweer Hackathon Edition 2 · Track 1: Environment · Team Nakhla (Yasmin Budaham)

**Live demo:** https://yasminbudaham.github.io/dirtna-showcase/
*Dirtna was called Naqaa until 13 Dec 2026.*

**Video of it working:** [docs/Dirtna_Demo_Video.mp4](docs/Dirtna_Demo_Video.mp4) and the how-to videos in [docs/videos/](docs/videos/). Real tester recordings: add to docs/videos/ (for example milestone3_tester_A.mp4).
**Repository:** this repository

## What the working core does today
- A QR sign at each beach and desert camp opens the report page with the place already filled in (scan inside the app on phones and tablets).
- Report in under a minute: type, note, up to 4 photos and 2 short videos, optional mobile. No app and no account needed.
- Reference number shown once, to copy, save as an image or send to WhatsApp, then track every step until cleared, with the team's after photo.
- Admin checks each report and sends it to the right team (municipality crew or wildlife rescue); the field team marks On my way and Cleared.
- Optional visitor accounts with Your impact; staff and partner access approved by an admin; partner view is read only.
- Map of the real Al Dhafra coastline, plus street and satellite maps; English and Arabic on phone, tablet and laptop.

## Simulation note
The 7 beaches and camps use real Al Dhafra coordinates. Reports with an **Example** badge are made up for the prototype. Real test reports were made at "Al Warqa'a 1 test spot" in Dubai (badge **Test place**) as a simulation of a beach or camp. Since 15 Dec all data is saved in a shared online database (Supabase), so a report sent on one phone reaches the admin and the team on other devices. Testers used fake details; photos in the test reports are AI pictures.

## Who tested it
Real people outside the team used the working core themselves. Roles only, no names, shared with their consent. Full log: [docs/evidence-log.csv](docs/evidence-log.csv).

| Tester | Role | Date | How | What they did | What happened | What they said |
|---|---|---|---|---|---|---|
| T1 | Visitor with a free account (friend) | 15 Dec | Remotely, on her phone, live link | Registered, reported a sea turtle caught in a fishing net (Sila beach) with a photo, tracked DR-1005 | The report reached the admin on another device; the admin checked it and sent it to the wildlife team | (Arabic) She could make the report, but there was no way to scan the QR code inside the app |
| T2 | Visitor, no account (friend) | 15 Dec | Remotely, on her phone, live link | Reported an injured gazelle (Hameem desert camp) with a photo and an Arabic note, got DR-1006 | The report reached the admin within seconds | (Arabic) Overall nice, but no way to send the report number to her email instead of her phone number |

Both testers used Arabic, fake details and AI pictures, and agreed that their words can be used without their names or numbers.

**Testing:** the first tests took place on 15 Dec 2026, with feedback given by WhatsApp. The online feedback form was added after that, so those answers are copied into the form by the team from 16 Dec. Testing is still going on: new testers fill in the form themselves. [docs/evidence-log.csv](docs/evidence-log.csv) shows which, for each answer.

## What we learned
- Testers expect to scan the sign from inside Dirtna, not only with the phone's own camera.
- Not everyone wants to share a phone number: some prefer email to keep their report number.
- Both testers chose Arabic.

## What we changed because of testing
- 15 Dec (Version 9.3): Scan opens one camera that reads the Dirtna sign and takes photos, then continues to the report (from T1).
- 15 Dec (Version 10): Send to my email next to Send to WhatsApp, so the report number can be kept without sharing a phone number (from T2).
