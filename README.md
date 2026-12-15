<p align="center"><img src="assets/logo-full.png" alt="Zabayen - Min Al Dhafra | زباين - من الظفرة" width="300"></p>

<h1 align="center">Zabayen - Min Al Dhafra | زباين - من الظفرة</h1>

<p align="center"><b>Met them at the festival? Keep them all year.</b><br>
Tatweer Hackathon Edition 2 · Track 2: Community · Al Dhafra</p>

<p align="center">
<a href="https://yasminbudaham.github.io/zabayen-showcase/"><b>▶ Try it live</b></a> ·
<a href="docs/Zabayen_Demo_Video.mp4">Demo video</a> ·
<a href="docs/videos/">How-to videos</a> ·
<a href="docs/Zabayen_Proposal_Updated.pdf">Proposal</a> ·
<a href="docs/TRY_THE_DEMO.md">Demo accounts</a> ·
<a href="MILESTONE3.md">Milestone 3: who tested it</a> ·
<a href="README.ar.md">اقرأ بالعربية</a>
</p>

> **New name:** Zabayen | زباين ("customers" in Emirati) was called **Dayem** until 13 Dec 2026. We renamed it because dayem.ae is an existing project with a similar idea.

## The problem
Home and family businesses in Al Dhafra meet many buyers at festivals, but lose them when the festival ends. A buyer who liked a product often can't find the business again, and the business owner has no list of who bought from them.

## The solution
Zabayen keeps that link all year.
1. **Scan** the Zabayen QR card at the stall. It opens the business's shop.
2. **Order** with pickup or delivery, with no app and no account. WhatsApp and all of the business's social media links (Instagram, TikTok, Snapchat, X, Facebook, YouTube, website) are one tap away.
3. **Save** your favourite businesses with a free buyer account (❤️ My favourites: products, businesses and festivals), and order again with one tap.
4. **Follow** the order until it is delivered.
5. **Find them at festivals:** see which festivals and markets are on, where, for how many days, and which home businesses are there. Festival organisers add their festivals and accept businesses that ask to join.

Business owners get a shop page, orders with a status, their customers (repeat buyers, birthdays, loyalty gifts), reports by day, week, month and year, and QR cards made automatically. Works in English and Arabic, on phones, tablets and computers, and can be installed on the home screen.

## Who uses Zabayen
| User | Account | What they do |
|---|---|---|
| Guest buyer | None | Scan a card, browse, order with pickup or delivery, track the order |
| Registered buyer | Free, optional | The same, plus ❤️ My favourites, My orders (cart, on the way, cancelled, returns), order again, profile with optional birthday |
| Business owner (home or family business) | Business owner, shop shown after an admin approves it | Shop, shop details with as many social media links as they have, products with photos and discounts, orders, customers, reports, QR cards, joining festivals, stall events, who can manage |
| Business manager | Given by the owner or an admin | Runs the business account for the owner (for example a son or daughter, or a team member) |
| Festival organiser | Approved by an admin | Adds festivals and markets (dates, hours, place, map, stalls), accepts or declines businesses that ask to join |
| Admin (one or more) | Admin, approved by another admin | Approves businesses (licence checked), manages people and access, sees all orders |

At Check-in 2 the users were buyers (no account), producers and admins. **On 12 Dec "producer" became "business owner", and registered buyers and business managers were added.** Buyers can still order without an account. **On 13 Dec festival organisers and the festivals page were added, and sign-in became username and password only.**

## How it works
![Zabayen flow](docs/zabayen-flow.png)

### Flows by type of user
Each page has its own flow chart (in the same style as the main chart), what that user can see and do, and a screenshot:
- [Guest buyer (no account)](docs/flows/guest-buyer.md)
- [Registered buyer](docs/flows/registered-buyer.md)
- [Business owner](docs/flows/business-owner.md)
- [Business manager](docs/flows/business-manager.md)
- [Festival organiser](docs/flows/festival-organiser.md)
- [Admin](docs/flows/admin.md)
- [Support](docs/flows/support.md)

![Home](docs/home.jpg)

## How Zabayen fits with what already exists
Home businesses already sell at festival souqs and on Instagram and WhatsApp. Zabayen does not replace either; it connects them so a festival buyer becomes a year-round buyer.

| What exists | Where Zabayen adds value |
|---|---|
| Festival souqs | One place for visitors to see festivals, dates and the home businesses at each one; keeps the buyer after the festival: saved business, repeat order, tracking |
| Instagram and WhatsApp Business | One scan opens the shop, and orders have a status. Zabayen links to the business's Instagram and WhatsApp instead of replacing them |
| Tajer Abu Dhabi e-commerce licence | Selling online needs this licence, so the admin approval step is where a business owner's licence is checked |

Sources: [docs/SOURCES.md](docs/SOURCES.md)

## Project journey: the idea and what works today
| Stage | Date | What it was |
|---|---|---|
| **Check&#8209;in&nbsp;1** | 5&nbsp;Dec | A QR card at festival stalls so buyers save home and family businesses and order again all year, with no app. |
| **Check&#8209;in&nbsp;2** | 10&nbsp;Dec | Working prototype in English and Arabic: shops, QR cards, saved businesses, orders with tracking, one-tap repeat order, WhatsApp, admin approval, demo video. |
| **Update** | 11&nbsp;Dec | Gifts category and guest sellers, flowchart, updated proposal. |
| **Update** | 12&nbsp;Dec | Business owners, registered buyers and business managers; product photos and discounts; delivery address and pickup location; customers, loyalty and birthdays; reports; automatic QR cards; events; several admins. See [docs/CHANGES.md](docs/CHANGES.md). |
| **Update** | 13&nbsp;Dec | Renamed from Dayem to Zabayen with a new logo. Festivals and markets: festival organisers, join requests from business owners, "Find us at" on each shop, add to calendar and directions. In-app privacy page, single sign-in, phone/tablet/laptop fit. |
| **Update** | 14&nbsp;Dec | Version 6: real festivals with real dates (not registered with Zabayen, test businesses), search and Join options; shop with cart, side checkout and discount pop-up; stock quantities; My favourites (products, businesses, festivals); cancelled orders and returns; gift tracker; reports with Excel and PDF; admin adds access or a market. See [docs/CHANGES.md](docs/CHANGES.md). |
| **Update** | 14&nbsp;Dec (night) | Version 7: track pop-up with a fixed ZB- prefix; order details; most ordered businesses and products for visitors; Join menu by account (buyers can open a business on the same account); admin Site settings; gift tracker table; support and organiser pages cleaned up; shared database ready in `config.js`. See [docs/CHANGES.md](docs/CHANGES.md). |
| **Update** | 15&nbsp;Dec | Version 8: edit products and their photos, clearer discount fields, free order confirmation (WhatsApp message and alerts on the device), shared database on, transparent tab icon on MacBook. See [docs/CHANGES.md](docs/CHANGES.md). |
| **Update** | 15&nbsp;Dec (afternoon) | Version 9: photos and details for 24 products in the 5 example shops (AI concept photos), and owner sign-ins for Bait Al Luqaimat, Oud Al Mirfa and Nahal Al Dhafra. See [docs/CHANGES.md](docs/CHANGES.md). |
| **Update** | 15&nbsp;Dec (afternoon) | Version 9.1: feedback form with no sign-in (https://yasminbudaham.github.io/zabayen-showcase/feedback/), survey removed, proposal updated to what really happened. |
| **Update** | 15&nbsp;Dec (evening) | Version 10: How it works page. See [docs/CHANGES.md](docs/CHANGES.md). |
| **Next** | 14&#8209;19&nbsp;Dec | Testing with real people (friends, remote) and their feedback, pilot with 2 or 3 real business owners, first real orders. |

**Working now:** QR card to shop, cart and checkout with pickup or delivery, free order confirmation on WhatsApp and alerts on the device, Track pop-up (type only the number), order details, My favourites and order again for registered buyers, business owner dashboard (orders, products with stock and editing with photos, customers and gift tracker, reports with Excel and PDF), festivals and markets with join requests and organiser preview, admin approval, Site settings and support accounts, English and Arabic on all devices, shared Supabase database on (since 15 Dec).
**Planned:** alerts when the app is closed (web push or email),  sign in with Google, pilot with real business owners. The database plan: [docs/DATABASE_PLAN.md](docs/DATABASE_PLAN.md). Details: [proposal](docs/Zabayen_Proposal_Updated.pdf). Switch on the shared database: [docs/DATABASE_SETUP.md](docs/DATABASE_SETUP.md). Messages after an order (phase 2, after the milestones): [docs/PHASE2_MESSAGES.md](docs/PHASE2_MESSAGES.md).

> **Test data:** all businesses in the demo are labelled test data, and the real festivals listed are not registered with Zabayen. Product photos in the test business are AI-generated concept pictures, used only to show how a shop looks; they are not real products or seller photos. صور المنتجات في المشروع التجريبي صور توضيحية بالذكاء الاصطناعي، وليست منتجات حقيقية.

## Status and evidence (updated 15 Dec 2026)
- [x] Working prototype, live link, demo video, how-to videos, QR cards
- [x] Shared online database on (15 Dec): orders reach the owner's phone
- [x] Feedback form with no sign-in: [feedback/](https://yasminbudaham.github.io/zabayen-showcase/feedback/)
- [ ] Testing with real people (friends, remotely), logged in the evidence log
- [ ] 2 or 3 business owners agreed to try Zabayen
- [ ] First real order

Every real contact is logged with its date in [docs/evidence-log.csv](docs/evidence-log.csv) (initials or roles only, for privacy). If it is not in the log, it is not claimed.

## Project files
| What | Link |
|---|---|
| Live prototype | https://yasminbudaham.github.io/zabayen-showcase/ |
| Demo video (1 minute) | [docs/Zabayen_Demo_Video.mp4](docs/Zabayen_Demo_Video.mp4) |
| How-to videos: buyer, business owner, admin, festival organiser | [docs/videos/](docs/videos/) |
| Proposal (updated 15 Dec) | [PDF](docs/Zabayen_Proposal_Updated.pdf) · [Word](docs/Zabayen_Proposal_Updated.docx) |
| Pitch deck | Coming with the final submission on 19 Dec |
| Demo accounts and walkthrough | [docs/TRY_THE_DEMO.md](docs/TRY_THE_DEMO.md) |
| Guide for the judges | [docs/Zabayen_Guide_for_Judges.docx](docs/Zabayen_Guide_for_Judges.docx) |
| What changed (each version) | [docs/CHANGES.md](docs/CHANGES.md) |
| Database plan | [docs/DATABASE_PLAN.md](docs/DATABASE_PLAN.md) · how to switch it on: [docs/DATABASE_SETUP.md](docs/DATABASE_SETUP.md) |
| Messages idea (phase 2) | [docs/PHASE2_MESSAGES.md](docs/PHASE2_MESSAGES.md) |
| QR cards for the example businesses | [docs/QR_Cards_Zabayen.pdf](docs/QR_Cards_Zabayen.pdf) · [images](docs/qr/) |
| Evidence log | [docs/evidence-log.csv](docs/evidence-log.csv) |
| Sources | [docs/SOURCES.md](docs/SOURCES.md) |
| Privacy: what is collected and how to delete it | [docs/PRIVACY.md](docs/PRIVACY.md) |
| How it is built and how to run it | [docs/TECHNICAL.md](docs/TECHNICAL.md) |

## Next steps
- Order alerts when the app is closed (web push or email)
- Pilot with 2 or 3 real home businesses
- Sign in with Google, and "fresh batch" alerts for seasonal products

## Contact
- Questions about the project: open an [issue](https://github.com/yasminbudaham/zabayen-showcase/issues) on this repository.
- Private questions and requests to delete data: email Yasmin Budaham, the team lead (the address will be added here before any real data is collected) (please don't put personal details in a public issue). See [docs/PRIVACY.md](docs/PRIVACY.md).

<p align="center">Made by <a href="https://github.com/yasminbudaham">Yasmin Budaham</a> · Team Nakhla · <a href="LICENSE">MIT licence</a></p>
