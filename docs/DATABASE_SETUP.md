# Shared database setup | ربط قاعدة البيانات المشتركة

**On since 15 Dec 2026 (Version 9):** Dirtna shares its data between phones and laptops through **Supabase** (a free online database). These are the steps that were followed, kept so anyone can set it up again. If the shared database is switched off, Dirtna still works, saving only in the browser of each device.

> **Prototype limit (said openly):** in this first version anyone who has the app link can read and write the test data, because the table is open to the public key. Use **fake details only** while testing (fake names and mobiles). Phase 2 moves to Supabase sign-in, so each person sees only their own data.

## What is shared and what is not
| Shared between devices | Stays on the device |
|---|---|
| Reports (with their photos), accounts and the status of every report | Videos in reports (too big for the free plan), language and who is signed in |

How it works: each record (one order, one report, one account) is one row in a table called `items`. A small file, `cloud.js`, sends changes about one second after you save, and checks for changes from other devices every 20 seconds and whenever you come back to the tab. A small label at the bottom of the screen shows **Shared database on** when it works.

## Step 1: the Supabase project (done)
Dirtna uses the Supabase project that was first made as **dayem** on 5 Dec, before the rename. To give it the new name: open https://supabase.com/dashboard, open that project, then **Project Settings** (gear icon) > **General** > **Project name**, write **dirtna** and press **Save**. The Project URL does **not** change when you rename.

## Step 2: create the table (copy and paste once)
1. In the **dirtna** project, left menu: **SQL Editor** > **New query**.
2. Paste everything below and press **Run**. It should say "Success. No rows returned".

```sql
-- One table for all Dirtna records. Each record is one row.
create table if not exists public.items (
  app        text not null,
  kind       text not null,
  id         text not null,
  data       jsonb,
  updated_at timestamptz not null default now(),
  primary key (app, kind, id)
);
create index if not exists items_app_updated on public.items (app, updated_at);

-- The time is set by the database, so all devices agree on what is new.
create or replace function public.items_touch() returns trigger
language plpgsql as $$ begin new.updated_at := clock_timestamp(); return new; end $$;
drop trigger if exists items_touch on public.items;
create trigger items_touch before insert or update on public.items
for each row execute function public.items_touch();

-- Prototype access: only Dirtna rows, read, add and change. No delete (removed records are kept as empty rows).
alter table public.items enable row level security;
drop policy if exists "dirtna read" on public.items;
drop policy if exists "dirtna add" on public.items;
drop policy if exists "dirtna change" on public.items;
create policy "dirtna read"   on public.items for select to anon using (app = 'dirtna');
create policy "dirtna add"    on public.items for insert to anon with check (app = 'dirtna');
create policy "dirtna change" on public.items for update to anon using (app = 'dirtna') with check (app = 'dirtna');
grant select, insert, update on public.items to anon;
```

## Step 3: copy the two public values
1. Left menu: **Project Settings** > **Data API** (or **API**): copy the **Project URL** (it looks like `https://abcdefghijkl.supabase.co`).
2. **Project Settings** > **API Keys**: copy the **Publishable key** (starts with `sb_publishable_`). If you only see "Legacy API keys", copy the **anon public** key (starts with `eyJ`).

**Never copy** the **secret** key, the **service_role** key or the **database password**. They must never go on GitHub or in chat.

## Step 4: put them in `config.js` on GitHub
1. Open https://github.com/yasminbudaham/dirtna-showcase and click **config.js**.
2. Click the pencil (Edit).
3. Paste the URL between the quotes after `url:` and the key between the quotes after `key:`:
```js
  url: "https://abcdefghijkl.supabase.co",
  key: "sb_publishable_xxxxxxxxxxxxxxxx",
```
4. **Commit changes**. Title: `Switch on the shared database`. Description: `Adds the Supabase Project URL and publishable key. Test data only.`
5. Wait for the green tick in **Actions** (1 to 2 minutes).

## Step 5: test on two devices
1. Open the live link on **one device first** (the laptop). The first device uploads the demo data. Wait until the label at the bottom says **Shared database on** (about 10 seconds) before you open the link on a second device.
2. In Supabase: **Table Editor** > **items**: you should see rows with app = `dirtna`.
3. Open the link on your phone. Send a report on the phone (fake details). On the laptop sign in as admin and within about 20 seconds the report is in the Control room. Move it to Checked and watch the phone's Track pop-up change.
4. If the label says **Offline: saving on this device**, check `config.js`: the URL and key must be inside the quotes, with no spaces, and the SQL in Step 2 must have said "Success".

## Start again with clean demo data
Sign in as **admin / Admin@2026**, open the Control room and press **Reset demo data**. With the shared database on, every device gets the fresh demo data within about 20 seconds.
Don't delete rows by hand in the Table Editor while devices have the app open: a device that still has the old data will upload it again.

## Switch it off
Empty the two values in `config.js` again (`url: ""`, `key: ""`) and commit. The app goes back to saving on each device only.

## Phase 2 (after the milestones)
Supabase sign-in instead of the app's own accounts, rules so each person reads only their own rows, photos in Supabase Storage, and message alerts (see [PHASE2_MESSAGES.md](PHASE2_MESSAGES.md)).
