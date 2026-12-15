/* Sir Fazil's Study Pack, one page at a time, only for a signed-in student.

   The page files in /assets/books are encrypted (AES-256-GCM). Anyone can download them, but they are noise
   without BOOKS_KEY, which lives only in Vercel's environment settings (never in this public repository).
   This function:
     1. checks the student's own Supabase session (the same check the portal does: touch_session),
        so a signed-out, paused or non-student account gets nothing;
     2. lets demo accounts open only the first pages of each book (a preview);
     3. fetches the encrypted page, decrypts it here on the server and sends the picture back
        with no-store headers, so no copy stays in any cache or CDN.
   The browser never receives a link to a readable file, only the picture bytes for one page. */
const crypto = require("crypto");
const BOOKS = require("./_books.json");

const SUPA = "https://xgrqzlfmnkdosbaahkvn.supabase.co";
const ANON = "sb_publishable_X8jX1yaiIyIcHNMoHUcZCg_FjWYwZCX";   /* public key, the same one the site uses */
const PREVIEW = 6;                                                   /* pages a demo account can open per book */
const FREE_BOOKS = new Set(["nt-1-12", "nt-1-34", "nt-2-12", "nt-2-34"]); /* Sir's notes booklets: free to read for anyone with a reading pass */
const FULL = new Set(["MFM-00"]);                                    /* Sir's own account always sees everything */

const seen = new Map();   /* token -> { until, who } : a warm function doesn't re-check the same session for 5 minutes */
const rate = new Map();   /* user -> { from, n } : at most 400 pages per 10 minutes, so a script can't pull whole books */

async function who(token) {
  const hit = seen.get(token);
  if (hit && hit.until > Date.now()) return hit.who;
  const h = { apikey: ANON, Authorization: "Bearer " + token, "Content-Type": "application/json" };
  const [u, t] = await Promise.all([
    fetch(SUPA + "/auth/v1/user", { headers: h }).then(r => r.ok ? r.json() : null).catch(() => null),
    fetch(SUPA + "/rest/v1/rpc/touch_session", { method: "POST", headers: h, body: "{}" }).then(r => r.ok ? r.json() : null).catch(() => null)
  ]);
  let w = null;
  if (u && u.id && t && t.ok) {
    const st = await fetch(`${SUPA}/rest/v1/students?select=demo&id=eq.${encodeURIComponent(u.id)}`, { headers: h })
      .then(r => r.ok ? r.json() : []).catch(() => []);
    w = { uid: u.id, id: t.login_id, role: t.role, status: t.status, demo: !!(st[0] && st[0].demo) };
  }
  if (seen.size > 5000) seen.clear();
  seen.set(token, { until: Date.now() + 5 * 60 * 1000, who: w });
  return w;
}

/* a visitor's reading pass (name, WhatsApp and email given once on the website): checked by reader_ok() */
async function guest(pass) {
  const hit = seen.get("r:" + pass);
  if (hit && hit.until > Date.now()) return hit.who;
  const r = await fetch(SUPA + "/rest/v1/rpc/reader_ok", { method: "POST", headers: { apikey: ANON, Authorization: "Bearer " + ANON, "Content-Type": "application/json" }, body: JSON.stringify({ p_token: pass }) })
    .then(x => x.ok ? x.json() : null).catch(() => null);
  const w = r && r.ok ? { uid: "reader-" + r.id, id: "reader", role: "reader" } : null;
  seen.set("r:" + pass, { until: Date.now() + 5 * 60 * 1000, who: w });
  return w;
}

function deny(res, code, msg) {
  res.statusCode = code;
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({ error: msg }));
}

module.exports = async (req, res) => {
  const key = process.env.BOOKS_KEY;
  if (!key || key.length !== 64) return deny(res, 503, "not_ready");
  const b = String((req.query && req.query.b) || ""), p = parseInt((req.query && req.query.p) || "", 10);
  const book = BOOKS[b];
  if (!book || !(p >= 1 && p <= book.pages)) return deny(res, 400, "bad_page");

  const auth = String(req.headers.authorization || "");
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  const pass = String(req.headers["x-reader"] || "").trim().toLowerCase();
  let w;
  if (token.length < 20 && /^[0-9a-f]{48}$/.test(pass)) {
    /* the free notes: any visitor with a reading pass, never the workbooks */
    if (!FREE_BOOKS.has(b)) return deny(res, 403, "not_free");
    w = await guest(pass);
    if (!w) return deny(res, 401, "no_pass");
  } else {
    if (token.length < 20) return deny(res, 401, "signed_out");
    w = await who(token);
    if (!w) return deny(res, 401, "signed_out");
    if (w.role !== "student") return deny(res, 403, "not_student");
    if (w.status === "fee_due") return deny(res, 402, "fee_due");
    if (w.status !== "active") return deny(res, 403, "paused");
    const preview = w.demo && !FULL.has(w.id) && !FREE_BOOKS.has(b);
    if (preview && p > PREVIEW) return deny(res, 403, "preview");
  }

  const r0 = rate.get(w.uid), now = Date.now();
  const r = r0 && now - r0.from < 10 * 60 * 1000 ? r0 : { from: now, n: 0 };
  r.n++; rate.set(w.uid, r);
  if (r.n > 400) return deny(res, 429, "slow_down");

  try {
    const host = req.headers["x-forwarded-host"] || req.headers.host;
    const url = `https://${host}/assets/books/${book.dir}/${String(p).padStart(3, "0")}.bin`;
    const enc = Buffer.from(await (await fetch(url)).arrayBuffer());
    if (enc.length < 40) throw new Error("missing");
    const iv = enc.subarray(0, 12), tag = enc.subarray(enc.length - 16), body = enc.subarray(12, enc.length - 16);
    const d = crypto.createDecipheriv("aes-256-gcm", Buffer.from(key, "hex"), iv);
    d.setAAD(Buffer.from(b)); d.setAuthTag(tag);
    const img = Buffer.concat([d.update(body), d.final()]);
    res.statusCode = 200;
    res.setHeader("Content-Type", "image/avif");
    res.setHeader("Content-Length", img.length);
    res.setHeader("Cache-Control", "private, no-store, max-age=0");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Disposition", "inline");
    res.end(img);
  } catch (e) {
    deny(res, 502, "page_unavailable");
  }
};
