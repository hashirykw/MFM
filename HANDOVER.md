# HANDOVER: read this first (state on 16 Dec 2026)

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
4. Campus registration keeps the **GR / roll number**.

## Release checklist (every change)

1. Edit files. Inner pages get styles from `assets/folio/*.css`; the newest shared additions are in `assets/folio/pages.css`.
2. Bump the cache-busting `?v=` of any changed CSS/JS in every page. Use the md5 of the file's contents, first 8 characters.
   A short Python loop over `*.html` replacing `(/assets/...\.(css|js))\?v=\w+` does it. `config.js` uses a counter (now `?v=24`).
3. Bump `VERSION` in `sw.js` (now `mfm-v117`) so installed copies refresh.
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
