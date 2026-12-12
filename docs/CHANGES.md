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
