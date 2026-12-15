# What changed, version by version | ما الذي تغيّر، نسخة بنسخة

Newest first. Every version stays below, so the whole journey can be checked.

| Version | Date | In short |
|---|---|---|
| [Version 7](#version-7-14-dec-night--النسخة-7) | 14 Dec, night | Track pop-up (ZB- fixed), order details, join by account, admin Site settings, support role, gift table, shared database ready, new videos and flow charts |
| [Version 6](#version-6-14-dec--النسخة-6) | 14 Dec | Real festivals and dates, cart and side checkout, stock, My favourites, cancels and returns, gift tracker, Excel and PDF reports, admin adds access or a market |
| [Version 5](#version-5-13-dec--النسخة-5) | 13 Dec | Dayem renamed to Zabayen, festivals and markets, festival organisers, join requests |
| [Version 4](#version-4-12-dec-afternoon--النسخة-4) | 12 Dec, afternoon | the founder's own shop removed from the demo, many social media links, judge accounts tidied |
| [12 Dec](#what-changed-on-12-dec--ما-الذي-تغيّر-في-12-ديسمبر) | 12 Dec | Business owners, registered buyers, managers, photos and discounts, customers, reports, QR cards, several admins |
| [11 Dec](#11-dec-update--تحديث-11-ديسمبر) | 11 Dec | Showcase README, souq survey app, gifts category and guest sellers, proposal, flowchart |
| [Check-in 2](#check-in-2-10-dec--المرحلة-الثانية) | 10 Dec | First working prototype in English and Arabic |
| [Check-in 1](#check-in-1-5-dec--المرحلة-الأولى) | 5 Dec | The idea, the place and the people |

# Version 10 (15 Dec, evening) | النسخة 10

| What changed | Why |
|---|---|
| **How it works page**: a new page in the menu with the main steps, a card for each type of user with their steps and the demo sign-in to try, and notes on free use, privacy and test data | So judges and new users understand Zabayen in one look |

صفحة "كيف يعمل" جديدة في القائمة.

# Version 9.3 (15 Dec, evening) | النسخة 9.3

| What changed | Why |
|---|---|
| **Proposal and README brought up to date**: the shared database is shown as working (since 15 Dec), status on 15 December, new features and users added, the pilot and phase 2 items marked honestly | Some rows still said "planned" or "this device only" |

تحديث المقترح والملف التعريفي: قاعدة البيانات المشتركة تعمل منذ 15 ديسمبر، وإضافة الميزات والمستخدمين الجدد.

# Version 9.1 (15 Dec, afternoon) | النسخة 9.1

| What changed | Why |
|---|---|
| **Videos updated**: the demo video and the 4 how-to videos show the latest screens (product photos, editing products, WhatsApp order message, Tell the buyer, feedback form) | So the videos match the app |
| **Feedback form** at https://yasminbudaham.github.io/zabayen-showcase/feedback/: no sign-in, English and Arabic, no names or numbers, with a consent tick. Answers are saved in the shared database (kind "feedback") | So friends who test can send their feedback the same way |
| **Survey removed**: the field survey app and the plan for souq surveys were taken out of the app, README and proposal | The souq visit did not happen; testing is now with real people remotely |
| **Proposal updated** to what really happened (Versions 4 to 9, shared database on from 15 Dec, remote testing) and the AI photo note | So the plan matches the facts |

نموذج آراء بدون تسجيل دخول، وحذف الاستبيان، وتحديث المقترح حسب ما تم فعلاً.

# Version 9 (15 Dec, afternoon) | النسخة 9

| What changed | Why |
|---|---|
| **Product photos and details for the 5 example businesses**: 24 products (16 updated, 8 new) from the example catalogue, with photos, Arabic names, prices, descriptions and a few discounts. Added on their own the first time the new version opens; products an owner already changed are left alone | So every example shop looks complete for testers and judges |
| **AI photos**: these product photos (assets/products) are AI concept pictures, and each description ends with "(AI photo)" | So no one takes them for real products |
| **Owner sign-ins for 3 example businesses**: luqaimat / Luqaimat@2026 (Bait Al Luqaimat), oud / Oud@2026 (Oud Al Mirfa), honey / Honey@2026 (Nahal Al Dhafra) | These businesses had no owner account |

صور وتفاصيل 24 منتجاً للمشاريع التجريبية الخمسة (صور توضيحية بالذكاء الاصطناعي)، وحسابات أصحاب لبيت اللقيمات وعود المرفأ ونحّال الظفرة.

# Version 8 (15 Dec, midday) | النسخة 8

| What changed | Why |
|---|---|
| **Edit a product**: each product has **Edit details and photos**. Change name, Arabic name, price, stock, description and discount, add photos (up to 5) or remove one with ✕ | Business owners asked to update products and add photos after adding them |
| **Discount fields**: "% off for everyone" now shows only the % box. "First how many buyers?" shows only for "% off for the first buyers" | The buyers box was confusing for a discount for everyone |
| **Free order confirmation** (no paid service): after ordering, **Send my order to the business on WhatsApp** (the order is written in the message) and **Alert me on this device when the status changes** | Buyers wanted a confirmation without SMS or a paid subscription |
| **Alerts on this device**: a signed-in buyer gets an alert when an order changes status; a business owner gets an alert for each new order (while Zabayen is open; also as a phone or laptop notification if allowed) | So nobody has to keep checking |
| **Tell the buyer** on WhatsApp: the owner's message now includes the order number, the new status and the tracking link | Owners can confirm in one tap |
| **Tab icon**: new file names (v8) and an SVG icon, so Safari on MacBook loads the transparent icon instead of an old cached one with a white background | The icon showed a white box on MacBook |
| **AI photos noted**: the test business product photos are AI concept pictures; this is now written in the README | So judges and testers know they are not real products |

يمكن الآن تعديل المنتج وإضافة صور له، وخانة "لأول كم مشتري" تظهر فقط لخصم أول المشترين، وتأكيد مجاني للطلب عبر واتساب وتنبيهات على الجهاز، وأيقونة التبويب على ماك بدون خلفية بيضاء.

# Version 7 (14 Dec, night) | النسخة 7

| Area | Change |
|---|---|
| Shared database | **Ready to switch on.** Paste the Supabase Project URL and publishable key in `config.js` and every phone and laptop shares the same businesses, orders, accounts and festivals. Empty `config.js` = this device only, as before. Steps: [DATABASE_SETUP.md](DATABASE_SETUP.md) |
| Track order | Now a **pop-up**, not an empty page. **ZB-** is fixed, you type only the number (like a code box). Shows the order, its steps and a Full details button |
| Order step and numbers | No more two rankings. Visitors: **most ordered businesses and products**. Buyers: their own orders. Business owners: their own orders and reports |
| Join menu by account | Guest: festival or business. Buyer: **register my home business** on the same account (keep shopping too; switch in Profile). Business: **join a market as my business**. Organiser: add a festival. Admin: **add a new market** and **add a business to a market** (only businesses the Zabayen team manages, after the owner agreed) |
| My orders | **Details** for each order: items, prices, discount, how you receive it, contact and every step with its time |
| Welcome | Registered buyers get a simple greeting (no counts) |
| Gift tracker | Now a **table**. Tap a row for when, what was sent, where, and the next step. On phones it shows customer, gift and status |
| My business: festivals | Lists only the festivals the business is in now, next and was in. No add-event form |
| Admin orders | Order counts for every business; **full order details only for businesses the Zabayen team manages** |
| Site settings (admin) | New **Site** page: show or hide home sections, an **announcement bar** (English and Arabic, link, colour) and a **featured** business and festival |
| Support account | Support adds home businesses, markets and other support members (an admin approves them). No Site page, no admins |
| Organiser | No Site page. **How visitors see it** preview on My festivals |
| Look | No sideways scrolling: filter chips and tabs wrap onto lines and get smaller on phones. New tab icon files (transparent) and a brown app icon, so old white icons are not reused from the browser's memory |
| Videos | Demo video and the 4 how-to videos remade for Version 7 (track pop-up, order details, gift table, join by account, Site settings, organiser preview) |
| Phones | The Join menu opens as a panel at the bottom of the screen, so nothing is cut off |
| Videos | Demo video and the 4 how-to videos remade for Version 7 |
| Flows | Each user page in [flows/](flows/README.md) now has its own flow chart (PNG and SVG) in the same style as the main chart, and a new Support page. The main chart says My favourites and the Track pop-up |
| Documents | Test message, register-a-business guide, test data guide and social media notes updated for Zabayen (kept outside the repository) |
| QR | One print file with every QR card and sign for testing |
| Docs | [PHASE2_MESSAGES.md](PHASE2_MESSAGES.md) (order messages, phase 2 only, after the milestones), tools and services in [SOURCES.md](SOURCES.md), [DATABASE_SETUP.md](DATABASE_SETUP.md) |

![Track pop-up](track.jpg)
![Site settings](site-settings.jpg)
![Gift tracker table](gifts.jpg)


### Before and after | قبل وبعد

![01 track popup](changes/v7-01-track-popup.jpg)
![02 order details](changes/v7-02-order-details.jpg)
![03 join by account](changes/v7-03-join-by-account.jpg)
![04 gift table](changes/v7-04-gift-table.jpg)
![05 business festivals](changes/v7-05-business-festivals.jpg)
![06 admin orders](changes/v7-06-admin-orders.jpg)
![07 site settings](changes/v7-07-site-settings.jpg)
![08 no sideways scroll](changes/v7-08-no-sideways-scroll.jpg)

# Version 6 (14 Dec) | النسخة 6

| Area | Change |
|---|---|
| Festivals | **Real festivals with their real names and dates** (Liwa International Festival 2027 until 2 Jan 2027, Al Dhafra Festival, Sheikh Zayed Festival, Mother of the Nation in Al Dhafra, Liwa Dates Festival, Liwa 2026), each with its official source. They are **not registered with Zabayen**; the businesses at them are **test data**. One made-up "test event" shows how an organiser uses Zabayen |
| Festivals page | Search by festival, place or business, plus "On this date". **Join** button with two options: as a festival or market, or as a home business. Heart to save a festival. "You're in" or "You were here" signs. Business names shown as small chips on each festival |
| Shop | New product grid with photos, **Add to cart**, heart to save a product, "Only 2 left" and "Sold out". **Side cart** with checkout, and a big **discount pop-up** before checkout |
| Stock | Products have a **quantity in stock**: set it when adding a product, change it with + and -. Orders lower it; cancelled orders put it back |
| Buyers | **My favourites** (was My businesses) with three groups: products, businesses, markets and festivals. **My orders**: in your cart, on the way, cancelled (with the reason), returns (with the reason) and delivered. Buyers can cancel before the business confirms, and ask to return within 14 days. Saved **delivery address**; after saving it you go back to where you were. **Profile photo** |
| Home | Scan opens the **camera** to scan the card. Steps have no numbers (any order). **Order** and Receive are now one step (most ordered businesses, then track). "Home businesses" opens a new **all businesses** page with search and filters. "Buyers who came back" shows **stories**: which market each business met them at. New business cards |
| Business owners | New **My business** design. **Gift tracker** for loyalty and birthday gifts: eligible, to be sent, with the next order, on the way, received, or came back (not home), with the next steps. **Reports** in the business colours with **Excel (.xlsx) and PDF** downloads. QR printing: **the cards, or the QR codes only**. "See my shop": owner view without cart, checkout or WhatsApp |
| Business profile | No position. Business name required; mobile, email and **logo** optional. The welcome card shows the photo or logo, or a button to add it |
| Closing a business | The owner sends a closing request: the shop is hidden at once, open orders and returns are finished, and an admin confirms within 7 days. The owner can keep it open before then. Managers can stop managing |
| Admin | **Add access or a market**: choose Home business (the owner with a new shop, or someone else who manages a registered business, with the relationship), Market or festival (dates, place, who can join, stall fee, who accepts the businesses), or Zabayen admin (another admin approves). Admins can **remove a market** |
| Sign in | Same design as Dirtna. The join panel no longer says Buyer. Privacy is a plain link |
| Look | Tab icon with a transparent background. In Arabic the menu keeps its place and starts from Home on the right |
| Videos | New demo video and how-to videos for Version 6 |

![Festivals](festivals.jpg)
![Cart and discount](cart-discount.jpg)
![My favourites](my-favourites.jpg)
![My orders](my-orders.jpg)
![Gift tracker](gifts.jpg)
![Admin: add a market](admin-add-market.jpg)


### Before and after | قبل وبعد

![01 cart checkout](changes/v6-01-cart-checkout.jpg)
![02 real festivals](changes/v6-02-real-festivals.jpg)
![03 gift tracker](changes/v6-03-gift-tracker.jpg)
![04 admin access](changes/v6-04-admin-access.jpg)

# Version 5 (13 Dec) | النسخة 5

| Area | Change |
|---|---|
| Name | **Dayem is now Zabayen \| زباين** ("customers" in Emirati), because dayem.ae is an existing project with a similar idea. New logo, icons and repository link: yasminbudaham.github.io/zabayen-showcase |
| Festivals | New **Festivals and markets** page and home section: on now, coming soon and ended, with dates, number of days, opening hours, place, emirate, directions, add to calendar and share. Each festival lists its home businesses. "Looking for a business?" shows which festivals a business joins |
| Festival organisers | New account type. Organisers add festivals and markets and **accept or decline** businesses that ask to join. An admin approves organisers. Demo: organiser / Fest@2026 |
| Joining a festival | Business owners tap **Join this festival**: what they sell, what they need (table, stall, electricity), which days, a note. Accepted businesses show on the festival page and "Find us at" on their shop |
| Stall events | Events now belong to a festival and show on its page |
| Sign in | Username and password only; the account decides which page opens. "I am a" is only for joining |
| Judge account | Removed. Every account is shared in TRY_THE_DEMO.md |
| Footer and privacy | Clean footer without the leaf, and privacy opens inside the app |
| Logo | Tapping the logo plays the opening screen again, then goes home |
| Devices | Screens fit phone, tablet and laptop; the tab icon loads at once |
| Team | Team name is now **Team Nakhla \| فريق نخلة** |
| Videos | New demo video and how-to videos with the new name, logo and features, including a festival organiser video |


### Before and after | قبل وبعد

![01 new name logo](changes/v5-01-new-name-logo.jpg)
![02 festivals](changes/v5-02-festivals.jpg)
![03 organiser](changes/v5-03-organiser.jpg)

# Version 4 (12 Dec, afternoon) | النسخة 4

| Area | Change |
|---|---|
| Founder's own shop | Removed from the demo (shop, events, account and pictures). The judge now continues as Admin or as the owner of Um Saeed Dates |
| Social media | A business can add **as many social media links as it has** (Instagram, TikTok, Snapchat, X, Facebook, YouTube, website, other): when joining, and later in **My business, Shop details**. Buyers see them all on the shop |
| Tab | Tab icon has a transparent background |
| Menu | New line icons. The menu and the logo **stay in the same place in English and Arabic**; only the words change. Logo on the left, language button on the right |
| Phone home | The first screen fits the phone. The bottom menu appears once you start scrolling |
| Loader | Bigger logo, no rings and no repeated name |
| How it works | New icons, and each step opens something: Scan (example QR card), Save (free account), Order again (shops or My orders), Receive (pickup and delivery) |
| Numbers | Icons, numbers that count up, and each opens a ranking of businesses (most saved, most ordered, most buyers who came back) |
| Sign in | No repeated logo or icons: one icon for the account type |

# What changed on 12 Dec | ما الذي تغيّر في 12 ديسمبر

Check-in 2 was submitted on 10 Dec. These changes were made after it, on GitHub only. Each picture shows **before** (Check-in 2) and **after**.

## Summary
| Area | Before (10 Dec) | After (12 Dec) |
|---|---|---|
| Name | Producer | **Business owner**, everywhere (app, guides, README, survey) |
| Users | Buyer (no account), producer, admin | Guest buyer, **registered buyer**, business owner, **business manager**, admin (**one or more**) |
| Saving businesses | Anyone, on that phone | Registered buyers only (❤️ My businesses), so it works on any phone later |
| Order | Name, mobile, pickup or delivery | Delivery: contact method, emirate, area and **address (required)**. Pickup: **shop address** and how the buyer wants the location |
| Products | Name and price | **Up to 5 photos**, optional description, **discounts** (% or first N buyers) with price before and after and "only X left" |
| Business owner dashboard | Numbers only | **Clickable numbers** with full reports by day, week, month and year, Excel download |
| Customers | Not there | Repeat buyers, **loyalty** (every 5 orders a gift), **birthdays** (only if the buyer agrees), WhatsApp messages |
| QR cards | Made by hand, with a website address box | **Made automatically** when a business joins, plus a **payment card** if bank details are added. Admins don't see them |
| Admin | One admin, My producers and Track pages | **Who is logged in**, several admins, **people and access** (approve, stop, remove, add managers and admins with a position) |
| Events | Not there | 🎪 **Events at the stalls**: live demonstrations, fresh batches, workshops |
| Sign in | Producer / admin login with a demo box | One page with **"I am a"**, Sign in and Join tabs, demo accounts in the guide only |
| Register a business | Long form | **One screen, no scrolling**, with 4 steps |
| Judge | Admin or producer (Um Saeed) | Admin or business owner of **Um Saeed Dates** |
| Look | Times New Roman for Arabic | **El Messiri and Tajawal** Arabic fonts, **animated logo loader**, footer in English only or Arabic only with 🍃 |
| Example label | None | "Example businesses for the prototype. Real Al Dhafra home businesses will be added soon." |
| Survey | 4 surveys | "Who can fill this" intro, **filling on behalf of someone**, and **would you open an account? Yes / Maybe / No and why**, with a report |

## Pictures
![Home](changes/01-home.jpg)
![Shop](changes/02-shop.jpg)
![Sign in](changes/03-sign-in.jpg)
![Business owner dashboard](changes/04-owner-dashboard.jpg)
![QR cards](changes/05-qr-cards.jpg)
![Customers](changes/06-customers.jpg)
![Reports](changes/07-reports.jpg)
![Pickup](changes/08-pickup.jpg)
![Events](changes/09-events.jpg)
![Admin](changes/10-admin.jpg)
![My businesses](changes/11-my-businesses.jpg)
![Register your business](changes/12-register-business.jpg)
![Arabic font](changes/14-arabic-font.jpg)

## Files changed
`app.js` (rewritten), `data.js` (rewritten), `index.html`, `styles.css`, `sw.js`, `manifest.json`, `favicon.ico` (new), `fonts/` (new), `survey/index.html`, `README.md`, `README.ar.md`, every file in `docs/` that mentions producers, new `docs/CHANGES.md`, `docs/DATABASE_PLAN.md`, `docs/videos/`, `docs/changes/`. Removed: `docs/producer.jpg` (now `docs/owner.jpg`).

---

<div dir="rtl">

## بالعربي
سُلّمت المرحلة الثانية في 10 ديسمبر، وهذه التغييرات بعدها على GitHub فقط.
- **"المنتج" أصبح "صاحب المشروع"** في كل مكان.
- **مستخدمون جدد:** مشتري مسجّل، مدير حساب المشروع، وأكثر من مشرف.
- **الحفظ** للمشتري المسجّل فقط (❤️ مشاريعي).
- **الطلب:** التوصيل يطلب طريقة التواصل والعنوان (إجباري)، والاستلام يعرض عنوان المتجر وطريقة إرسال الموقع.
- **المنتجات:** حتى 5 صور، وصف اختياري، وخصومات بالسعر قبل وبعد و"باقي X".
- **لوحة صاحب المشروع:** أرقام قابلة للضغط مع تقارير باليوم والأسبوع والشهر والسنة.
- **الزبائن:** المتكررون، الولاء، أعياد الميلاد (بموافقة المشتري).
- **بطاقات QR تلقائية** مع بطاقة دفع عند إضافة الحساب البنكي، ولا يراها المشرف.
- **المشرف:** من دخل الآن، الأشخاص والصلاحيات، إضافة مدير أو مشرف مع المنصب.
- **الفعاليات** في البسطات.
- **صفحة دخول واحدة** مع "أنا"، و**تسجيل المشروع في شاشة واحدة**.
- **خط عربي جديد** وشاشة تحميل متحركة وتذييل عربي فقط أو إنجليزي فقط.
- **الاستبيان:** من يمكنه التعبئة، التعبئة نيابة عن شخص، وسؤال فتح الحساب مع السبب.

</div>

# 11 Dec update | تحديث 11 ديسمبر

| Area | Change |
|---|---|
| README | Rebuilt as a showcase page: pitch line, quick links (live site, video, proposal, demo accounts, Arabic), problem, solution, who uses it, how it works with a flowchart and screenshots, how it fits with what already exists (festival souqs, Instagram and WhatsApp, Tajer licence), project journey, working now and planned, status and evidence, project files, next steps. Arabic README with the same structure |
| App | New category: Handmade gifts and stationery. New area: Other UAE (guest seller) |
| Survey | New field survey app for the souq (`survey/`): business owner, visitor, staff and souq office surveys, photos, test entries, results charts, Excel and zip export |
| Docs | New proposal (4 pages, Word and PDF), TRY_THE_DEMO, TECHNICAL, SOURCES, an empty evidence log, and the flowchart (PNG and SVG) |

# Check-in 2 (10 Dec) | المرحلة الثانية

Working prototype in English and Arabic: shops, QR cards, saved businesses, orders with tracking, one-tap repeat order, WhatsApp, admin approval and a demo video. (The project was called Dayem then.)

# Check-in 1 (5 Dec) | المرحلة الأولى

The idea: a QR card at festival stalls so buyers save home and family businesses and order again all year, with no app. Public showcase repository created.
