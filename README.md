# A Universe Named Yumna

A cinematic, hand-bound digital birthday diary made for Yumna. The public site is
one burgundy leather diary that opens into sixteen chapters, each with its own
pages, real photography and interactive reading experience.

The public experience works immediately with built-in content. A private editor
at `/admin` lets the keeper edit text, upload photographs and a real voice
recording, and manage the hidden room. Full image credits and the asset-by-asset
audit are in [`IMAGE_AUDIT.md`](IMAGE_AUDIT.md) — credits are deliberately kept
out of Yumna's experience.

> Born 16 January 2005, 6:00 AM. No personal memories, meetings or conversations
> are invented; anything personal is editable or stays behind the secret door.

---

## 1. What is inside

### Routes

| Path | What happens |
| --- | --- |
| `/` | The whole public diary: cinematic opening → **Open your diary** → StPageFlip book → 16 chapters → closing page |
| `/secret` | The hidden room, protected by a password checked on the server |
| `/admin` | Private editor (real admin account required) |
| Any other path | Renders the same gated diary. Old addresses such as `/final-surprise` cannot skip the story. |

A tiny gold star inside chapter 15 leads to `/secret`. There is no chapter menu,
no homepage grid and no direct final-surprise shortcut.

### The opening celebration

1. Real Milky Way photograph (`opening-sky.jpg`) as a static midnight background,
   gold corner filigree, falling petals, soft particles and a canvas fireworks
   sequence (gold, champagne, dusty pink, deep rose; subtle distant + foreground
   layers, reduced-motion safe).
2. Four lines appear in sequence:
   - “Somewhere in this endless universe...”
   - “On a beautiful January morning...”
   - “A very special girl came into this world.”
   - “And today, the entire universe has something to celebrate.”
3. The scene moves to **HAPPY BIRTHDAY, YUMNA**, the ivory/dusty-pink cake with
   glowing candles (realistic cake artwork), and **MAKE A WISH**.
4. **MAKE A WISH** (no microphone) crossfades the candles out, adds a warm glow,
   rising gold sparkles and a grand fireworks celebration, then reveals
   “A little universe, created just for you.” and **OPEN YOUR DIARY**.
5. A **Skip intro** button jumps to the cake; it never reveals the final gift.
   Music starts only after an explicit click.

### The diary book

- One `react-pageflip` (StPageFlip) book with burgundy cover, gold lettering,
  ivory pages, page curl, shadows, ribbon and page numbers.
- Two-page spreads on desktop/landscape; single-leaf turns on phones.
- Turn pages with the diary controls, drag/swipe, or arrow keys while no overlay
  is open. Each chapter must be opened before the diary lets her turn past it;
  the final chapter stays sealed until every earlier chapter is opened.
- Progress is stored in `localStorage` under `yumna-diary-progress-v1`. Refresh
  resumes at the saved chapter; `normalizeProgress` only trusts a continuous
  prefix of explored chapters.
- Music never autoplays.

### Chapters (16)

| # | Chapter | Experience |
| --- | --- | --- |
| 01 | Somewhere in the Universe | Cinematic prologue |
| 02 | Today Is Yours | Countdown to the next 16 January + birthday letter |
| 03 | The Woman Who Made My Universe Possible | Floral parchment letter to her mother, exact closing line, small penguin mark |
| 04 | Welcome to Your Universe | Original penguin-and-dolphin artwork, glow and particles; a sincere note that penguin and dolphin are the names kept for her |
| 05 | The Library of Love | 88 pieces: 12 poems, 12 letters, 30 little pieces, 12 little things, 10 coined words, 12 thoughts |
| 06 | If You Were… | 10 cards, each opening into an original piece |
| 07 | The Sky That Witnessed Your Arrival | Real photographic plates: Milky Way, Moon (waxing crescent, 16 Jan 2005), Orion, Taurus, Canis Major — static photographs, no sources or technical disclaimers |
| 08 | Open When… | 12 sealed envelopes |
| 09 | The Garden of You | 13 distinct real flower photographs; selecting one opens a diary-style card with its message; subtle penguin/dolphin detail |
| 10 | A Thousand Little Reasons | 60 reasons dealt without repeats until the round ends |
| 11 | The Beauty of You | Penguin-and-dolphin favourite portrait + real photo carousel |
| 12 | Our Little Collection of Memories | Scrapbook with real photographs, captions, albums and viewer |
| 13 | There's Something I Want You to Hear | Exact voice placeholder and no audio element until a real recording is uploaded |
| 14 | Gifts That Have No Price | 7 gift boxes; voice/photograph gifts use the uploaded recording/favourite photo |
| 15 | Only You Can Open This | Link to the hidden door |
| 16 | The Final Surprise | Glowing gift and full final birthday letter, gated until chapters 1–15 are opened |

The penguin and dolphin appear as personal marks: the chapter 04 artwork and
nickname message, a small penguin by the mother's handwritten sign-off, the
garden header, the universe closing line, the final letter and the secret room.
No invented story is attached to the nicknames.

### Built-in content counts

- Library: 88 pieces (`src/content/library.ts`, `src/content/words.ts`)
- 10 If You Were prompts; 12 Open When letters; 13 garden flowers with real photos
- 60 reasons across 6 categories; 7 gifts; 9 gallery photographs (real photos + penguin/dolphin artwork)
- 16 diary chapters (`src/diary/chapters.ts`)

Defaults are merged over saved Supabase content at load time, so new fields
never break older saves.

---

## 2. Run locally

Requirements: Node.js 20+ and Bun 1.x (npm works too).

```bash
bun install
bun run dev          # http://127.0.0.1:5173
```

No environment variables are needed for the public diary.

```bash
bun run typecheck    # tsc -b
bun run test         # Vitest: birthday/countdown logic + secret phrase verification
bun run build        # typecheck + production build + PWA service worker
bun run preview      # preview the production build at http://127.0.0.1:4173
bun run assets       # regenerate icons, favicon and social card only (never photographs)
```

### Local API functions

`/api/secret.ts` and `/api/admin-secret.ts` are Vercel Functions. The plain Vite
dev server does not run them; `/secret` stays locked and shows a gentle message.
To run them locally with Vercel CLI:

```bash
bun add -g vercel
vercel dev
```

---

## 3. Secret door password — `I LOVE YOU`

The secret phrase is **`I LOVE YOU`** and is checked **only on the server**.
It is not in the public frontend bundle.

How it resolves, in order (`api/_lib/secretPhrase.ts`):

1. `SECRET_DOOR_PASSWORD` server-only environment variable, if set.
2. A hashed phrase saved in `/admin` → Secret page (scrypt, `secret_config`).
3. Otherwise the built-in server default **`I LOVE YOU`**.

Matching is consistent: Unicode NFKC, trim, collapse repeated whitespace to one
space, uppercase. So `I LOVE YOU`, `i love you`, `  I   Love You ` all open the
door; anything else is refused.

Setup:

1. In the hosting dashboard add `SECRET_DOOR_PASSWORD="I LOVE YOU"` as a
   **server-side** variable (never prefix with `VITE_`; `.env.local` locally and
   in `.gitignore`). `.env.example` shows the exact line.
2. If you leave it unset, the door still opens with `I LOVE YOU` (the default
   is bundled only into the server function).
3. Optional: edit the private room's letter, message, poem, surprise and photos
   in `/admin` → Secret page. The door works before Supabase is connected using
   the built-in private template; private photos and custom text load when
   Supabase is connected.
4. Wrong phrases get an elegant refusal and are rate-limited (10 failures / 10
   minutes per IP, in memory). Private content is only returned after success.
   `/secret` and `/admin` are `noindex` and disallowed in `robots.txt`.

The visitor page shows only the mysterious door — no security or technical
explanations. Correct entry plays a soft gold bloom and sparkles before revealing
the private room.

---

## 4. Connect Supabase (optional for editing)

1. Create a project at supabase.com, open **SQL Editor**, run all of
   [`supabase/schema.sql`](supabase/schema.sql). This creates `site_content`,
   `admins`, `is_admin()`, `secret_config`, `secret_content`, and the public
   `media` and private `private-media` storage buckets with policies.
2. Create an admin user in **Authentication → Users**, then add its UUID:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'you@example.com'
on conflict do nothing;
```

3. Copy `.env.example` to `.env.local` and fill:

| Variable | Used by | Browser-safe? |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Public content load + admin sign-in | Yes |
| `VITE_SUPABASE_ANON_KEY` | Public content load + admin sign-in | Yes (RLS protects data) |
| `SUPABASE_URL` | Server functions | Server only |
| `SUPABASE_SERVICE_ROLE_KEY` | Server functions | **Server only — never commit** |
| `VITE_SITE_URL` | Canonical, social preview, PWA | Yes (optional on Vercel) |
| `SECRET_DOOR_PASSWORD` | Secret door phrase | **Server only** |

`/admin` shows a setup guide when browser-side Supabase values are missing.

### Using `/admin`

Drafts are not public until **Save & publish**. Tabs cover Basics & theme
(including the Mother's chapter), Photographs (hero/favourite/albums), Words &
letters, Worlds & gifts (If You Were, Open When, 13 garden flowers with optional
photograph path, reasons, gifts, timeline), Audio & music, and Secret page
(password, private content, private photo uploads). Uploaded images are resized
to ≤2400 px and converted to WebP in the browser.

**Voice-note rule:** chapter 13 and the voice-note gift only play an uploaded
recording. The chapter keeps the exact placeholder “Some words are meant to be
heard. Your personal audio letter will appear here.” with no audio element until
a real recording is added. No speech is generated.

---

## 5. Deploy to Vercel

Vercel is recommended because the project includes `/api` functions.

1. Push this folder to a GitHub repository (never commit `.env.local`).
2. In Vercel: **Add New → Project** → import the repository. `vercel.json`
   sets install `bun install`, build `bun run build`, output `dist`, SPA rewrites,
   long-lived asset caching, `no-store` on `/api/*` and safe API headers.
3. Add environment variables for Production (and Preview as needed):
   `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_URL`,
   `SUPABASE_SERVICE_ROLE_KEY`, `SECRET_DOOR_PASSWORD="I LOVE YOU"`, and
   optionally `VITE_SITE_URL=https://your-domain`.
4. Deploy, then set `VITE_SITE_URL` to the final HTTPS address and redeploy so
   the canonical URL and social preview are correct.
5. Open the public URL in a fresh browser and `/admin` to sign in.

PWA support: HTTPS serves a service worker that precaches the app shell, fonts,
images and built-in content; `/api/*` is never cached or served the offline
fallback. Static hosts without Vercel Functions can serve the diary, but
`/secret` and the Secret tab need porting the two API handlers to stay live.

---

## 6. Privacy

| Data | Who can read it |
| --- | --- |
| Built-in text, `site_content`, public `media` bucket (gallery, voice, music) | Anyone with the link — never upload private/sensitive files here |
| `secret_content`, `secret_config` | Server functions only (service role); RLS denies anon/authenticated |
| `private-media` | Server only, then one-hour signed URLs after the correct phrase |
| `admins` | Through `is_admin()` and the server check only |
| Admin credentials | Supabase Auth; never stored by the site |

No analytics, no ad trackers, no external font calls, no generated speech.
Fonts and images are self-hosted. The service-role key exists only in server
functions.

### Honest limits

The hidden room is protected by a server-checked phrase, not encryption; anyone
with the phrase can open it. The in-memory attempt limiter resets when a
serverless instance recycles — use a shared store (e.g. Upstash Redis) for
stronger production rate limiting.

---

## 7. Project structure

```
api/
  secret.ts              server-side phrase check → private content + signed photo URLs
  admin-secret.ts        admin-only read/save for secret page
  _lib/
    secretPhrase.ts      "I LOVE YOU" default, env override, normalization, verification
    secretHash.ts        scrypt hashing, timing-safe compare, attempt limiter
    backend.ts           service client, sanitizers, signing, no-store headers
    secretTemplate.ts    built-in private room copy (server bundle only)
    secretPhrase.test.ts unit tests
public/
  images/                29 audited visual assets (see IMAGE_AUDIT.md)
  icons/, favicon*, apple-touch-icon.png, og-image.jpg, robots.txt
scripts/make-assets.mjs  regenerates icons + social card only
src/
  App.tsx                routes: /admin, /secret, everything else → diary
  components/diary/      DiaryOpening.tsx, Fireworks.tsx
  diary/                 DiaryJourney, DiaryBook, ChapterOverlay, chapters.ts, art.tsx, chapters/*
  components/            ArtImage, Atmosphere, Dialog, ImageViewer, MusicControl, ...
  content/               built-in copy (site, garden, library, words, gifts, ...)
  context/               ContentContext, MusicContext
  lib/                   birthday logic, API helpers, ambient synth, utils
  pages/                 AdminPage, SecretPage
supabase/schema.sql      tables, RLS, buckets, policies
IMAGE_AUDIT.md           full image inventory, credits, licences
vercel.json              SPA rewrites, caching, API headers
```

Design notes: burgundy `#430D25`, wine `#260D1B`, dusty rose `#D99BB1`, blush
`#F4DCE5`, champagne gold `#D6B477`, ivory `#FFF7F0`; Cormorant Garamond, Great
Vibes, Jost, Caveat. Motion respects `prefers-reduced-motion`. Chapter overlays
are portaled and set the diary root `inert`.

---

## 8. Verification performed (23–24 December 2026)

- `bun run typecheck` — passes.
- `bun run test` — 19 tests pass: 13 birthday/countdown tests + 6 secret-phrase
  tests (normalization, default phrase, env override, saved hash).
- `bun run build` — passes; PWA service worker and manifest generated.
- **Server handler test** (`api/secret.ts`, run directly with mocked request):
  7/7 checks passed — wrong phrase → 401; `"  i   Love YOU "` → 200 with content
  and no hash/secret fields; empty → 400; `SECRET_DOOR_PASSWORD` override rejects
  the default and accepts the override; GET → 405.
- **Automated Chromium QA** (playwright-core + installed Chrome, dev server):
  55/55 checks passed at 1366×900 and 390×844, covering:
  - opening line 1, cake phase, cake image load, wish → ready copy, no horizontal
    overflow; mobile cake and post-wish view fully fit inside the 390×844 screen;
  - diary opens, unopened chapter blocks turning with notice, direct
    `/final-surprise` opens only the cover, gapped progress clamps to chapter 14
    without exposing chapter 16, opened chapter + progress survive refresh;
  - all 16 chapters open in sequence via **Turn the page**, with no development /
    AI / placeholder / source language in visible text; mother's chapter exact
    closing line; all images load; no horizontal overflow;
  - garden shows 13 flower cards, all photographs load, a flower opens a
    photo diary card and Escape closes only the card; sky chapter shows the
    real waxing-crescent Moon photo and Orion plate; voice chapter keeps the
    exact placeholder and renders zero audio elements; chapter 15 links to
    `/secret`;
  - `/secret` shows the wrong-phrase error, unlocks with varied case/spacing and
    reveals the private room. (The `/api/secret` response was mocked in the UI
    test; the real handler was tested separately above.)
- Screenshots inspected: opening lines/cake/ready desktop, mobile cake and
  post-wish, mobile diary, mother's letter, universe, sky Moon/Orion, garden grid
  and flower dialog, Beauty, voice, final surprise, secret locked/error/unlocked.

**Not verified live:** Vercel deployment, a real Supabase project, real admin
sign-in, storage uploads, live `/api` on Vercel, playback of an uploaded voice
recording or custom music, drag/touch gesture automation, and a physical phone
or Safari/Firefox run. Those need the credentials/host below and a real device.

### Post-deploy manual checklist

1. Open the public URL in a fresh private window → opening plays → **Open your
   diary** → turn pages, open chapters, refresh and confirm the saved place.
2. Open `/secret`; try a wrong phrase (elegant error), then `I LOVE YOU`
   (gold bloom → hidden room).
3. On a phone, verify touch swipe, the mobile cake fit, and no horizontal scroll.
4. Sign in at `/admin` (after Supabase setup), save a text change, upload a photo
   and a voice recording, confirm they appear in the diary and chapter 13 shows
   a working player; confirm music stays silent until pressed.
5. Confirm the chat-app social preview shows the gold “Yumna” card and HTTPS.

---

Made with love, under a January sky.
