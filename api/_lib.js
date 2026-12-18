// Shared helpers for the API. Files that start with "_" are not deployed as routes.
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

export const CONFIG = {
  start: "2026-12-20",            // capítulo 1
  days: 16,                        // capítulo 16 = 4 de enero
  giftChapter: 4,                  // 23 de diciembre
  giftAnswers: ["saintgermain", "stgermain"],
  tz: process.env.UNLOCK_TZ || "America/Mexico_City"
};

const IS_VERCEL = !!process.env.VERCEL;
export const USE_BLOB = !!process.env.BLOB_READ_WRITE_TOKEN;
const SECRET = process.env.SESSION_SECRET || (IS_VERCEL ? "" : "solo-para-desarrollo-local");
const LOCAL_DIR = path.join(process.cwd(), ".data");

/* ---------- small utils ---------- */
export const norm = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]/g, "");
const hmac = s => crypto.createHmac("sha256", SECRET).update(s).digest("base64url");
export function safeEqual(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
export const sleep = ms => new Promise(r => setTimeout(r, ms));

export function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}
export const bodyOf = req => (req.body && typeof req.body === "object" ? req.body : {});
export const queryOf = req => new URL(req.url, "http://local").searchParams;

/* ---------- sessions (signed cookies) ---------- */
export function requireSecret(res) {
  if (!SECRET) { sendJson(res, 500, { error: "Falta la variable SESSION_SECRET en Vercel." }); return false; }
  return true;
}
function sign(role, days) {
  const payload = role + "." + (Date.now() + days * 864e5);
  return payload + "." + hmac(payload);
}
function verify(token) {
  const parts = String(token || "").split(".");
  if (parts.length !== 3) return null;
  const payload = parts[0] + "." + parts[1];
  if (!safeEqual(parts[2], hmac(payload))) return null;
  if (Number(parts[1]) < Date.now()) return null;
  return parts[0];
}
function cookies(req) {
  const out = {};
  String(req.headers.cookie || "").split(";").forEach(p => { const i = p.indexOf("="); if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim()); });
  return out;
}
export function setSession(res, req, role, days) {
  const secure = IS_VERCEL || req.headers["x-forwarded-proto"] === "https" ? "; Secure" : "";
  const name = role === "admin" ? "ely_admin" : "ely";
  const prev = res.getHeader("Set-Cookie");
  const list = Array.isArray(prev) ? prev : prev ? [prev] : [];
  list.push(name + "=" + sign(role, days) + "; Path=/; HttpOnly; SameSite=Lax; Max-Age=" + days * 86400 + secure);
  res.setHeader("Set-Cookie", list);
}
// "admin", "site" or null. An agent can also send "Authorization: Bearer <ADMIN_PASSWORD>".
export function roleOf(req) {
  const auth = String(req.headers.authorization || "");
  if (process.env.ADMIN_PASSWORD && auth.startsWith("Bearer ") && safeEqual(auth.slice(7), process.env.ADMIN_PASSWORD)) return "admin";
  if (!SECRET) return null;
  const c = cookies(req);
  if (verify(c.ely_admin) === "admin") return "admin";
  if (verify(c.ely) === "site") return "site";
  return null;
}

/* ---------- dates ---------- */
export function dateOf(n) {
  const d = new Date(CONFIG.start + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n - 1);
  return d.toISOString().slice(0, 10);
}
export const todayStr = () => new Intl.DateTimeFormat("en-CA", { timeZone: CONFIG.tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

/* ---------- content storage: Vercel Blob in production, a local folder in development ---------- */
const contentPath = () => "data/contenido-" + crypto.createHash("sha256").update("contenido:" + SECRET).digest("hex").slice(0, 32) + ".json";

export function emptyContent() {
  return { start: CONFIG.start, letters: {}, poems: [], photos: [], gift: { text: "", file: null } };
}

export async function readContent() {
  if (USE_BLOB) {
    const { head } = await import("@vercel/blob");
    let meta;
    try { meta = await head(contentPath()); }
    catch (e) { if (e && /NotFound/i.test(e.name || e.message)) return emptyContent(); throw e; }
    const r = await fetch(meta.url + "?v=" + Date.now(), { cache: "no-store" });
    if (!r.ok) throw new Error("No pude leer el contenido (" + r.status + ")");
    return sanitize(await r.json());
  }
  try { return sanitize(JSON.parse(await fs.readFile(path.join(LOCAL_DIR, "content.json"), "utf8"))); }
  catch (e) { return emptyContent(); }
}

export async function writeContent(content) {
  const clean = sanitize(content);
  const json = JSON.stringify(clean, null, 2);
  if (USE_BLOB) {
    const { put } = await import("@vercel/blob");
    await put(contentPath(), json, { access: "public", addRandomSuffix: false, allowOverwrite: true, contentType: "application/json", cacheControlMaxAge: 60 });
  } else {
    await fs.mkdir(LOCAL_DIR, { recursive: true });
    await fs.writeFile(path.join(LOCAL_DIR, "content.json"), json);
  }
  return clean;
}

export async function saveLocalUpload(req, name) {
  const dir = path.join(LOCAL_DIR, "uploads");
  await fs.mkdir(dir, { recursive: true });
  const file = crypto.randomBytes(6).toString("hex") + "-" + String(name || "archivo").replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80);
  const chunks = [];
  for await (const c of req) chunks.push(c);
  await fs.writeFile(path.join(dir, file), Buffer.concat(chunks));
  return "/uploads/" + file;
}

/* ---------- validation ---------- */
const str = (v, max) => (typeof v === "string" ? v.slice(0, max) : "");
const url = v => (typeof v === "string" && (/^https:\/\//.test(v) || /^\/uploads\//.test(v)) ? v.slice(0, 2000) : null);
const file = f => (f && url(f.url) ? { url: url(f.url), name: str(f.name, 200), type: str(f.type, 100) } : null);

export function sanitize(c) {
  c = c && typeof c === "object" ? c : {};
  const out = emptyContent();
  // Content saved before 20 Dec was added counted chapter 1 as 21 Dec: move those chapters one place up.
  const shift = c.letters && !c.start ? 1 : 0;
  for (let n = 1; n <= CONFIG.days; n++) {
    const l = c.letters && c.letters[n - shift];
    if (l) out.letters[n] = { audio: file(l.audio), text: str(l.text, 6000) };
  }
  out.poems = (Array.isArray(c.poems) ? c.poems : []).slice(0, 300).map(p => ({
    id: str(p.id, 40) || crypto.randomBytes(5).toString("hex"), title: str(p.title, 200), date: str(p.date, 100), text: str(p.text, 10000), audio: file(p.audio)
  }));
  out.photos = (Array.isArray(c.photos) ? c.photos : []).slice(0, 500).filter(p => url(p.url)).map(p => ({
    id: str(p.id, 40) || crypto.randomBytes(5).toString("hex"), url: url(p.url), caption: str(p.caption, 300)
  }));
  const g = c.gift || {};
  out.gift = { text: str(g.text, 10000), file: file(g.file) };
  return out;
}
