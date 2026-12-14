# Version 6 (14 Dec) | النسخة 6

| Area | Change |
|---|---|
| Report | **Change place** is now a button that works, and keeps what you already typed. Choosing **Other** opens a box to write what it is (required), and it shows on the report as "Other: ..." for the visitor, admins and the team |
| Home | The 4 boxes each do something different: **Scan** opens the camera, **Snap** shows what you can report (tap one to start with it chosen), **Team acts** shows each team and how many reports they are working on, **Follow** shows how a report moves, the average time to clear, and a box for your reference number. No step numbers: start with any of them |
| Look | Tab icon with a transparent background. In Arabic the menu keeps its place and starts from Home on the right |
| Videos | New demo video and how-to videos for Version 6 |

# Version 5 (13 Dec) | النسخة 5

| Area | Change |
|---|---|
| Name | **Naqaa is now Dirtna \| ديرتنا** ("our homeland" in Emirati), because the name Naqaa is used by other companies. New logo and icons. The slogan stays: Khalleeha Nadheefa \| خلّها نظيفة |
| Sign in | One card on every device: username and password only, and the account decides which page opens. Join is for visitors; staff and partners use "Staff or partner? Request access" |
| Judge account | Removed. The registered visitor demo is now **yasmin / Yasmin@2026** |
| Home | Visitors see "Good to know before you go" tips instead of report numbers; signed-in visitors see **Your impact**; staff keep their numbers. Beaches and camps is a compact list |
| Scan | On phones and tablets Scan opens the camera and reads the sign inside the app. On a laptop it explains why and shows a QR code to open Dirtna on a phone |
| Reports | Up to 4 photos and 2 short videos (30 seconds) per report |
| Map | Street map works again (Esri). Name labels no longer overlap. A test place near Al Warqa'a 1 for recording real tests, with a Test place badge |
| Examples | Made-up reports show an **Example** badge, and the map says statuses come from example reports |
| Footer and privacy | Clean footer without the leaf, and privacy opens inside the app |
| Logo | Tapping the logo plays the opening screen again, then goes home |
| Devices | Screens fit phone, tablet and laptop; the tab icon loads at once |
| Link | The repository is now **dirtna-showcase**: yasminbudaham.github.io/dirtna-showcase. QR signs updated |
| Team | Team name is now **Team Nakhla \| فريق نخلة** |
| Videos | New demo video and how-to videos with the new name, logo and features |

# Version 4 (12 Dec, afternoon) | النسخة 4

| Area | Change |
|---|---|
| Tab | Tab title now also has the Arabic slogan: Naqaa - Khalleeha Nadheefa \| نقاء - خلّها نظيفة. Tab icon has a transparent background |
| Menu | New line icons. The menu and the logo **stay in the same place in English and Arabic**; only the words change. Logo on the left, language button on the right |
| Phone home | The first screen fits the phone. The bottom menu appears once you start scrolling |
| Loader | Bigger logo, no rings and no repeated name, and a new wave that draws itself |
| How it works | New icons, and each step opens something: Scan (example sign with a real QR), Snap (report page), Team acts (who handles what), Follow (track page) |
| Numbers | Icons, numbers that count up, and each opens a list (latest, cleared or being handled reports, without names) or the places list |
| Account invitation | Clearer: "Keep all your reports in one place", with Join free and Sign in |
| Map | Removed the blue and yellow block (it came from the map library). New clean street style, a **Google Maps** button, and **Open in Google Maps** and **Directions** for each place. Tap the colours, Beach or Desert camp to filter |
| Sign in | No repeated logo or icons: one icon for the account type |

# What changed on 12 Dec | ما الذي تغيّر في 12 ديسمبر

Check-in 2 was submitted on 10 Dec. These changes were made after it, on GitHub only. Each picture shows **before** (Check-in 2) and **after**.

## Summary
| Area | Before (10 Dec) | After (12 Dec) |
|---|---|---|
| Map | A simple drawing | **Real Al Dhafra coastline**, plus **Street** and **Satellite** views when online. Visitors see **clean** or **being cleaned**; staff see the details |
| Users | Visitor, field team, admin (registered visitor added 11 Dec) | Visitor, registered visitor, field team, admin (**one or more**), **partner organisation** (view only) |
| Sign in | Separate visitor and staff sign in, with a demo box | One page with **"I am a"**, Sign in and Join tabs. The team list shows only for field team members. Demo accounts in the guide only |
| Welcome | None | A **welcome card for each user type** (judges keep the role pop-up) |
| Reference number | Also kept in "My reports on this phone" | Shown **once**, with **Copy**, **Save as image** and **Send to my WhatsApp**. Tracking by reference number only |
| Report page | Small scroll on laptops | **Two columns**, no scrolling on a MacBook |
| QR signs page | Had a website address box | Box removed |
| Browser tab icon | Empty on some browsers | Fixed (`favicon.ico` and new sizes) |
| Admin icon | Old icon | 🎛️ everywhere |
| Look | Times New Roman for Arabic | **El Messiri and Tajawal** Arabic fonts, **animated logo loader**, footer in English only or Arabic only with 🍃 |
| Flowchart | 3 user types | All 5 user types |

## Pictures
![Home and map](changes/01-home-map.jpg)
![Sign in](changes/02-sign-in.jpg)
![Accounts](changes/03-accounts.jpg)
![Reference shown once](changes/04-reference-once.jpg)
![Welcome card](changes/05-welcome.jpg)
![Partner view](changes/06-partner.jpg)
![Arabic font](changes/07-arabic-font.jpg)
![Loader](changes/08-loader.jpg)

## Files changed
`app.js`, `data.js` (map coordinates, partner account), `map.js` (new), `index.html`, `styles.css`, `sw.js`, `favicon.ico` (new), `fonts/` (new), `vendor/leaflet/` (new), `README.md`, `README.ar.md`, `docs/TRY_THE_DEMO.md`, `docs/TECHNICAL.md`, `docs/naqaa-flow.png` and `.svg`, the proposal and guide, screenshots, new `docs/CHANGES.md`, `docs/DATABASE_PLAN.md`, `docs/videos/`, `docs/changes/`.

---

<div dir="rtl">

## بالعربي
سُلّمت المرحلة الثانية في 10 ديسمبر، وهذه التغييرات بعدها على GitHub فقط.
- **خريطة من ساحل الظفرة الحقيقي** مع عرض الشوارع والقمر الصناعي. الزائر يرى نظيف أو قيد التنظيف فقط.
- **صفحة دخول واحدة** مع "أنا"، وقائمة الفرق تظهر لعضو الفريق فقط، وبدون صندوق الحسابات التجريبية.
- **الجهة الشريكة** (عرض فقط) وأكثر من مشرف.
- **بطاقة ترحيب** لكل نوع مستخدم.
- **رقم البلاغ يظهر مرة واحدة** مع النسخ والحفظ كصورة والإرسال لواتساب، وحُذفت "بلاغاتي على هذا الجهاز".
- صفحة البلاغ بدون تمرير على اللابتوب، وإصلاح أيقونة المتصفح، وأيقونة المشرف الجديدة.
- **خط عربي جديد** وشاشة تحميل متحركة وتذييل عربي فقط أو إنجليزي فقط.

</div>
