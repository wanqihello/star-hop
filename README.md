# Star Hop

A pixel-art space learning game for JS, JY and JE. Runs in Safari on iPad and iPhone and works offline once opened.

Part 1: login with secret pictures, grown-ups area, Star Port home, explorer maker, Planet Plus (maths) with 50 levels, the 20-level Lift-off track, boss levels and Endless mode. Progress saves on the device.

To play on an iPad: open the link in Safari, tap Share, then "Add to Home Screen".

No build step: plain HTML, CSS and JavaScript. Bump `VERSION` in `sw.js` whenever files change.

Part 2: six planets (maths, letters, clocks, money, Chinese, puzzles), 50 levels each.

Part 3: Draw (pixel drawing board and gallery), Trip Diary (+20 coins for today's page), Gift Rocket (send gifts, mailbox, say thank you), Family Star Jar (the children's stars fill one jar; when it is full every child gets the same rare pet), and Family sync.

Part 4: Play Zone (the flying saucer on Star Port), games just for fun with no questions: Moon Runner (a one-button jumping game, 120 levels in 6 worlds; stars become Shop coins), Letter Moons (make words from 7 letters), Secret Signal (guess the 5-letter word), Jelly Rise (squish jellies up to 20) and Super Squish (slide and double up to 2048). Grown-ups can set a daily Play Zone time limit. Word lists come from SCOWL (wordlist-english), with rude words removed.

## Family sync (optional, about 5 minutes, free)

Without sync, each iPad or iPhone keeps its own progress. With sync, all family devices share stars, coins, drawings, diaries and gifts.

1. Make a free account at supabase.com and create a new project (any name and password; pick a region near you).
2. In the project, open **SQL Editor**, paste this and press **Run**:

```sql
create table starhop_saves (
  family text primary key,
  data jsonb not null,
  updated_at timestamptz default now()
);
alter table starhop_saves enable row level security;
create policy "star hop family" on starhop_saves for all to anon using (true) with check (true);
```

3. Open **Project Settings → API Keys** (or the **Connect** button). Copy the **Project URL** (https://xxxx.supabase.co) and the **publishable key** (starts with `sb_publishable_`; an older `anon` key starting `eyJ` also works).
4. On each device: Star Hop → Grown-ups → Family sync. Paste the URL and key, and type the same made-up family code on every device (for example `purple-otter-42`). Tap **Turn on sync**.

The URL and key are only stored on your devices, never in this public repository. The family code works like a password for your family's save, so keep it to yourselves. The game still works fully offline and catches up when it is back online.
