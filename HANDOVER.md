# HANDOVER: read this first (state on 17 Dec 2026)

Website for **Sir Mohammad Fazil Maniya** (O Level Islamiyat 2058 / IGCSE 0493, Karachi): mohammadfazilmaniya.com.
Built for him by **Sharjeel (Nexlyr)**. Static site on **Vercel** (deploys `main`), Supabase project **MFM**
`xgrqzlfmnkdosbaahkvn`. All SQL, edge functions and the admin panel live in **`hashirykw/ADMIN-MFM`**: read its
`HANDOVER.md` too. It has the database flows, settings and the to-do list.

## Standing rules from Sharjeel

1. Push finished changes **straight to `main`**. No asking first. No push notifications or "done" pings; reply in chat, briefly.
2. Students never see the word **"AI"**, except the one phrase *"Instant check through our trained AI, in 30 minutes"*
   (the other option: *"Checked by an experienced team within 24 hours"*). **Run `node tools/check-wording.mjs` before every push.**
3. Everything new must look like the site: grid paper (`linear-gradient(rgba(20,26,22,.045) 1px, transparent 1px)` at 22px),
   ink `#141A16`, green `#195739`, white cards with an ink border and a hard offset shadow, **Archivo Wide** (uppercase)
   headings and **Archivo** body. Not green-and-gold. Check phones (390px) as well as laptops (1366px).
4. The **GR / roll number** is asked only at TP Core (Jauhar), TP Core (Gulshan) and TP Core × TCR (North Nazimabad) (`gr` in `signup_campuses()`, admin migration 0110). One WhatsApp number = one student account (`phone_taken`).

## Release checklist (every change)

1. Edit files. Inner pages get styles from `assets/folio/*.css`; the newest shared additions are in `assets/folio/pages.css`.
2. Bump the cache-busting `?v=` of any changed CSS/JS in every page. Use the md5 of the file's contents, first 8 characters.
   A short Python loop over `*.html` replacing `(/assets/...\.(css|js))\?v=\w+` does it. `config.js` uses a counter (now `?v=24`).
3. Bump `VERSION` in `sw.js` (now `mfm-v189`) so installed copies refresh.
4. `node tools/check-wording.mjs`, then commit and push to `main`.

## Map of the site

- Pages: `index.html` (home), `contact.html` (enrol & contact), `about.html`, `crash-course.html` (crash courses & workshops; the Islamiyat Lab page was removed in Dec 2026 and `/lab` redirects home),
  `reviews.html`, `notes.html`, `syllabus.html`, `paper-checker.html`, `portal.html` (student), `parent.html`, `past-papers.html`, `courses.html`.
- `config.js`: site config (`RA_CONFIG` / `C`): socials, WhatsApp, affiliations, `fees` + `C.payCard(amount)`. The bank
  card reads the live account from the `pay_details()` RPC, so Sir can change it in his admin panel.
- `assets/folio/`: public site.
  - `home-shop.js`: lecture picker and buy drawer (`#lxBuy`, 3 steps, order_quote → fee-slip purpose `order`), notes cart
    (bank+slip / cash on delivery / collect at campus), free answer check (`#fcLook`), leaderboard.
  - `free-notes.js`: free online reader for the 4 notes booklets (gate → `reader_join`, pages from `/api/book`).
  - `visitor-push.js`: "Tell me first" alerts card for visitors (`window.MFM_ALERTS.show()`), saves to `visitor_push_save`.
  - `pages.css`: enrol hero card (`.ways`), enrol form extras, About current/previous affiliations, events page and
    registration drawer (`.ev*`, `.evd`).
- `assets/campus/`: the portal.
  - `join.js`: register: new student (two phones, nearest campus, online option) or existing student (campus code,
    GR, selfie, fee slip).
  - `notify.js`: the bell and notification sheet; `ai.js`: answer checking.
  - **Parent portal (19 Dec)**: `/parent` uses the student portal's shell (`portal-shell.css`, `study.css`, `live.css`, then
    `parent.css` last; `portal-fx.js` too). `parent.js` draws the numbered sidebar (`SECS` / `renderNav`); phones show four
    sections and the rest under More. Change the shell once and both portals follow.
  - **Live classes section (19 Dec)**: `live.js` draws it for students (`#lvPage`) and, read-only, for parents (`XA_LIVE.html`).
    Planned classes come from the `live_schedule` table and the `live_for_child` RPC (ADMIN-MFM migration 0107). Until that
    migration is applied, "Coming up" and the parents' Live section stay hidden by themselves; live now and past classes work.
- `api/book.js` (Vercel function): serves encrypted notes pages. `BOOKS_KEY` is only in Vercel env. Free books `nt-*` open
  with a reader pass (`X-Reader` → `reader_ok`).
- `sw.js`: offline cache + push notification display.

## Page notes (Dec 2026 refresh)

- Process wording (keep in step if a flow changes): new students = enrolment form, 4 steps (Class, Student, Parent, Campus), team replies on WhatsApp. Existing students = Register → "I am already a student", 5 steps (You, Parent, Campus with code/GR, this month fee slip, selfie), login by email in about an hour, parent gets a login too. Notes = cart → pay online (bank transfer), cash on delivery, or pay and collect at campus. These lines live in: contact.html (What happens next, portal card, FAQ), index.html (FAQ + JSON-LD), notes.html (Ordering), portal.html (#verify), the menu feature line on every page, and the assistant answer in core.js.

- Notes reader (`assets/folio/free-notes.js`, opened by any `[data-read]`): grid-paper theme, seal + title, Booklet/Chapter dropdowns, page counter with a green progress line, ink-edged pages. The once-per-phone sign-up card uses the same card look.

- `contact.html` enrolment form is 4 steps (Class, Student, Parent, Campus/Finish): `.ef-step[data-s]` panes, `#efSteps` stepper, `go(n)` in the page script. Next checks only the step on screen; Send re-checks all and jumps back to the step with the problem. Recorded lectures hides the steps and points to `/#sections`.
- Menu and other pop-ups push a history step (`assets/campus/xa.js`, "back" block). A link tapped while one is open undoes that step first, then opens the page. Inside xa.js, `URL` is the Supabase address string, so use `window.URL` for the constructor.

- **Enrol & contact**: hero "Ways to study" card. The form has campus / live online / recorded; student + parent
  WhatsApp (must differ), parent name optional, email, area → nearest campus, session. It saves via `submit_query`
  (kind `other`) and offers WhatsApp. Recorded lectures send people to `/#sections`.
- **About**: the teacher's file is in two cards; "Currently teaching at" (logos) / "Previously taught at" (chips). The
  journey and "What students get" sections were removed. "Where you'll find Sir Fazil" has 4 cards with current logos.
- **Crash courses & workshops**: live from `events_public()`, with placeholders if the database can't be reached.
  - Tabs: All / Crash courses / Workshops.
  - Area picker + "Near me": rough area coordinates in the script; a Google Maps link with `@lat,lng` also works.
  - Registration drawer: campus events → `event_register` (fee at the campus). Paid online events → bank card + slip →
    `fee-slip` purpose `event`, then the slip checker confirms and the team sends the pass.
  - Sir adds and edits events, venues, Maps links, fees and seats in the admin panel.
- **Reviews**: unchanged apart from nav and footer.
- Every inner page's bottom bar matches the home page (Home, Syllabus, Notes, Portal, Free check). Footers have Facebook + TikTok.

## Testing locally

`python3 -m http.server 8765` in this folder, then Playwright (Chromium) against `http://localhost:8765/<page>.html`.
Route `**/*supabase.co/**` to fake responses (e.g. `events_public`, `signup_campuses`, `pay_details`) so nothing real is written.

## 17 Dec 2026 changes

- **Answers are handwritten only.** The typed-answer option is gone from the paid checker (`paper-checker.html` + `assets/campus/ai.js`: the
  photo picker is always open) and from the free check. Photos or a PDF (up to 5 pages). Migration 0097 lets the free check upload `.pdf`.
- **Free check, shared:** the free check code moved out of `home-shop.js` into `assets/folio/free-check.js`, loaded on the home page and on
  `/paper-checker` (new `#free-check` section at the top; styles in `assets/folio/free-check.css`, built from `home.css` and scoped to
  `#free-check`). After the free checks are used it points to the MFM portal. Signed-in students (`xa-student` in storage) don't see it there.
  Fixed on the way: `check3()` called an undefined `usedPhones()`, so the home free check failed at the details step.
- **Logo walls (About + home):** every logo is centred in its box. Tiles from the 9th on had `display:grid` with no horizontal centring, so their logos sat to the left; now flex-centred (`trust.css`, `home.css`, end of file).
- **Crash courses & workshops:** an event can be at campuses, online or both (`mode`), with its own dates per place (`sessions`), a campus fee
  (`campus_fee_rs`) and an online fee (`fee_rs`), and "announcing soon" (`soon`). Migration 0098; Sir edits it in the admin panel. Cards and
  the sign-up drawer ("How will you attend?") are in the page script of `crash-course.html`; styles at the end of `pages.css`.
- **Topics = Sir's notes, everywhere.** The tracker (`/syllabus`), `/courses` topic map, home section pop-ups, portal sections and the admin
  lecture form all use the sections and topics exactly as named and counted on the contents pages of Sir's four notes booklets: 8 sections,
  203 topics (1.1: 15, 1.2: 21, 1.3: 36, 1.4: 22, 2.1: 20, 2.2: 16, 2.3: 32, 2.4: 41). Data: `NOTES` in `core.js` and
  `assets/folio/notes-topics.js` (also copied to the admin repo). Key points are the notes' own paragraph headings, past paper question and
  codes. Regenerate with `tools/notes/parse.py` + `gen.py` from the notes PDFs (not in the repo). Topic ids changed, so old ticks in
  `ilm-done` no longer line up. `DEFS`/`DATES` were re-pointed to the new topic numbers. Timelines (`DATES` in `core.js`,
  `EVENTS`/`TOPICS` in `home-data.js`, `ERAS` in `home-shop.js`) name each event as its notes topic ("2 AH Battle of Badr", "6 AH Treaty of Hudaibiya").
- **About · where he teaches:** the four card photos are pre-cropped 16:10 files (`photos/place-*.webp`, 960×600) shown whole and centred (no parallax overscan); CSS at the end of `pages.css`.

### 17 Dec: the workshop is at one venue in Karachi
- The exam workshop is held at ONE venue for students from every campus (plus online). Its in-person seat is the session place `Venue in Karachi` (`VENUE1` in crash-course.html). The venue name, area and map link come from the event's own `venue`, `area`, `map` fields, which Sir fills in the admin panel ("In person at: One venue in Karachi"). While they are empty the card says the venue is being finalised and the confirmation promises the venue and map on WhatsApp.
- The crash course still runs per campus. Copy, FAQ and meta now say crash course at campuses, workshop at one venue. `.ev-where ul` uses auto-fit so two places fill the card.

### 17 Dec: tighter section gaps
- Sections now sit about 3 grid lines (84px) apart instead of ~224px. The override is at the end of base.css AND inside `@layer fpbridge` at the end of bridge.css: the folio pages' own `.sec` padding is an `!important` rule inside that layer, and a layered `!important` beats an unlayered one, so the copy in the layer is what applies on those pages. The hero sections (`.hero`, `#home`) keep their padding; `.fp-hero` keeps its top padding, and only its bottom padding was reduced.

### 17 Dec: missing topics added, Sources of Islamic Law merged (207 topics)
- The notes PDFs' contents pages skip 8 questions that the notes do answer: 1.2 Q7, 1.3 Q5, 1.4 Q8/Q11/Q16/Q18, 2.4 Q8/Q30. `tools/notes/missing.py` lists them; parse.py injects an anchor before each so it gets its own block (this also took their key points out of the topic before them). Every Q number now runs without gaps, and in 1.2–1.4 and 2.4 the topic number equals the Q number.
- 2.2 Q16 to Q23 ("Sources of Islamic Law" repeated) are one topic, `Q16–Q23 · Sources of Islamic Law`, built by `tools/notes/merge.py` (run after gen.py).
- Pipeline: parse.py → notes.json → gen.py → notes-gen.json → merge.py → NOTES in core.js + notes-topics.js (both repos). DEFS/DATES topic numbers were remapped; syllabus.html moves students' ticks once (flag `ilm-done-207`).
- 1.1 is the 15 passages only (topic n = passage n). The handout line and the three themes (Allah in Himself, Allah’s relationship with the created world, Allah’s Messengers) are headings: the third field of each NOTES entry, shown as `.u-sub` rows on /syllabus and `.nt-h` rows in the home pop-up (`groups` in notes-topics.js). Total 203 topics. Done in merge.py; the tick move flag is now `ilm-done-203`.
- 1.2 Q1 to Q3 are named "Stage … compilation" (merge.py).

### 17 Dec: paper checker "Practice or test" redesigned, sample tabs, section gaps
- #modes on /paper-checker is rebuilt with its own `pt-*` classes in `assets/folio/practice.css` (loaded only there), so the older `.mode`/`.card` rules (2-line clamps) no longer touch it: two route cards (practice on paper, test on emerald) with hollow numbers, a key fact, numbered steps and a "best for" line, then "What it can check" with section codes.
- The sample result (#sample) has two tabs: Feedback (with Sir Fazil's line under it) and "Model answer from Sir Fazil's notes" (parts a and b). ai.js tabs now also bind `.ai-tabs`, which they never did before.
- Section gaps raised a little after review: plain sections clamp(40px,4.2vw,60px), torn edges the tear height + clamp(34px,3.6vw,54px) (base.css and the fpbridge layer in bridge.css).

## 21 Dec 2026: assistant from the notes, topic pages
- **Sir Fazil's Assistant** (`assets/folio/core.js`, `RA.botAnswer`): site questions (fees, timings, where, contact, zakat, passages, Hadiths) are answered on the page; knowledge questions go to the `ask-mfm` function, which answers from Sir's notes (bank of 3,486 questions, spelling and Roman Urdu handled). Shows "Checking Sir's notes…" after 1.6 s; never hangs (25 s limit, then the local answer).
- **Topic pages** `/notes/<topic>`: 200 pages, one per passage, Hadith and question of the four notes booklets. `vercel.json` rewrites them to `api/topic.js`, which fills `api/_shell.json` (notes.html's header and footer) with Supabase `notes_topic()` (ADMIN-MFM 0114): exam question, key questions answered from the notes (FAQ schema), section list, previous/next, and "Read this topic free", which opens the free reader at that page (`free-notes.js`: `data-page`, or `/notes#read=nt-1-34:157`). Cached a day at the edge.
- After changing notes.html, its CSS/JS versions, or the books' contents, run `python3 tools/notes-pages/build.py`: it rebuilds `api/_shell.json`, `api/_topics.json`, the "Every topic" index on /notes, the sitemap entries and llms.txt between `<!-- topics:start -->` markers. Topic titles that don't stand alone are fixed in `FIX` / `CALIPH` there.
- Installed app: name "MFM Islamiyat", maskable icons with the logo on the splash colour.

## 24 Dec 2026: Lectures by paper and section
- Portal → Lectures (`renderLectures` / `lecChips` in `assets/campus/portal.js`, styles in `assets/campus/lectures.css`): Paper 1 | Paper 2, four section cards each (count, hours, watched bar), then that section's lectures numbered from 1. Search looks through all eight sections. Lectures outside the eight sections get a "More" tab.
- A lecture's section comes from its topic name, so topics must match the section names exactly. Don't start a lecture title with a number and a dash ("7–8 AH"): the database reads it as the lecture's number.
- Never commit YouTube ids: this repo is public.
- `tools/campus/apply.py` drops `trust.css` from other pages when run over the whole site. Check `git diff` and keep only the pages you meant to change.
- Registration (`assets/campus/join.js`, 24 Dec): the slip stays on screen when a student goes back a step; a draft reopened without its slip returns to the slip step; unreadable photos get their own message; a failed quick look never rejects a slip. The Campus step calls `campus_code_check(p_campus, p_code)` (ADMIN-MFM 0119).
- **Lecture player (24 Dec)**: styles at the end of `assets/campus/lectures.css` (written twice: plain and inside `@layer fpbridge`, change both). The video fills the window, one line under it (title, % watched, Rate). `.yt-fit` makes the YouTube frame 128px taller than what shows, so its title and logo fall outside. Rating opens from "Rate" or when the lecture ends.
- **% watched**: `lp*` functions in `portal.js`; 100 marks per lecture, only real playing counts, resumes where the student stopped. Saved on the device (`mfm-lp:<student id>`), and in the student's account through `lecture_progress` (ADMIN-MFM 0118).
- **Nexlyr bar**: `portal-fx.js` copies the footer's `.nxb` to the end of every portal and parent section (`.ps-nx`).
- **Back = one step (24 Dec)**: `XA.back` in `assets/campus/xa.js`. `push/pop` for pop-ups, `steps(key, show)` for forms in steps, `drop(prefix)` to clear several at once. Used by the sign-up sheet (`join.js`), enrolment forms (home, contact), lecture buying and event sign-up. Portal and parent sections and each lecture section are history steps; reload or returning from another page reopens the last section. The arrow in the top bar (`#stepBack`) is on every page with `xa.js`. Use `history.replaceState(history.state, …)`, never `null`, or the step is lost.
- **Fee slip survives a page restart (24 Dec)**: Android can reload the page while the camera is open. `join.js` keeps the shrunk slip in sessionStorage (`jn-slip`, removed once sent) and reopens the form at the slip step with a note.
- **Selfie (24 Dec)**: optional. `wireSelfie` in `join.js`: page camera (front, then any), the phone's camera app (`capture="user"`), or skip. Every camera failure ends in a message plus those two ways; too-dark pictures are refused. `XA_JOIN.selfie.ready()` = taken or skipped. The portal's "clearer selfie" card has no skip.

## 28 Dec 2026: `/fix` (send one thing again)
- `fix.html` + `assets/campus/fix.js|css`: opened from the "Ask to fix" email or WhatsApp link (`/fix#t=…`). Shows only what the team asked for and sends it to the `fix-item` function.
  noindex, not in the menu or sitemap. The database side is ADMIN-MFM migration 0124.

- 29 Dec 2026: **TP Core (Online)** added to the sign-up fallback list, home and About logo walls, the online card, contact answers and the site helper. The live sign-up list comes from the database (ADMIN-MFM 0127).

## 29 Dec 2026 changes

- **Syllabus topics open as question pages**: `open(n)` in `syllabus.html`, styles `assets/folio/topic-page.css`, questions `assets/folio/topic-questions.js`
  (`MFM_TQ["3.8"] = {a:[...], b:[...]}`, taken from the four notes booklets). Part (a) 18 min, part (b) 7 min, answer plan = the notes' paragraph headings,
  past paper chips link to `/past-papers#p-<code>-<year>`. "I've written it" is saved in `ilm-qw`; both parts written ticks the topic (`ilm-done`).
  27 topics have no part (b) in the notes, so they show part (a) only.
- **Registration received** (`doneScreen` in `join.js`): the query number, what happens next, and a "we have your registration" strip (`pendingStrip`) when they come back.
- **Assistant**: "define X" and "when was X" answer from the page itself; the rest goes to `ask-mfm` (admin migration 0128: exam wording).
- **Installed app**: icons are `?v=3` in the manifest so older installs refresh their name and splash screen.

## 30 Dec 2026: speed

- **CSS is packed**: pages load `assets/min/shared.css` + `assets/min/<page>-N.css`, not the source files. After changing ANY css run
  `(cd tools/folio && npm ci)` once, then `node tools/speed/css.mjs`; it re-packs and updates every page's `?v=`. Lists are in `tools/speed/pages.json`.
  The pack also drops rules for classes that no page or script mentions. If a class only ever comes from the database, name it once in a comment in the page's script so it is kept.
  Then run `python3 tools/speed/stamp.py`: it writes the right `?v=` on every css and js link.
- `assets/folio/finish.css` is the last file on every page: dark mode card colours and readable small text. It sits in the `ckfix` layer, because `!important` there beats every other file. New card with a hard-coded white background? Add it to the list at the top, or it is white on white in dark mode.
- Pictures: photos have a `-480.webp` copy, book covers have `-front-140.webp` and `-front-280.webp`, the logo has `-128` and `-256`. Replacing a picture means replacing its small copies too.
- Cards that open a pop-up (`.lx-card`): the plus is the button for keyboards and screen readers; a tap anywhere on the card still opens it.
  (Css named inside JS, like `join.css`, and `fix.html` are not packed: bump `?v=` by hand as before.)
- **3D start**: home on laptops once the visitor moved and paused 0.7 s, on phones only when they touch the masjid itself; reviews and 404 on the first move, touch or scroll. Home shows a still of the same masjid first: `assets/folio/img/folio/mosque-{phone,laptop}-{light,dark}.webp`.
  If the masjid model changes, take new stills. On weak devices `mosque3d.js` lowers its sharpness, then only draws while dragged.
- Logos are at most 174 px tall (`?v=5`), the small round logo is `mfm-logo-128.webp`, the photo is `nabawi-640/1170.webp`.
- Test with Lighthouse WITH software 3D (`--enable-unsafe-swiftshader --use-angle=swiftshader`), the way PageSpeed runs it.
- **Taps (INP)**: Google's Core Web Vitals on 30 Dec were LCP 2.8 s, INP 536 ms, CLS 0.01 (28-day average of real visitors, so changes take up to 4 weeks to show).
  Rule: a tap must paint first. Heavy work goes in `requestAnimationFrame(() => setTimeout(f, 0))` (sounds in `luxe.js`, menu and theme in `shell.js`, join in `join.js`).
  Never set a CSS variable on `<html>` during a tap: it restyles the whole page.
