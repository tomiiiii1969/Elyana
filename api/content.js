// GET → what she can see today. Chapters unlock by date on the server, in CONFIG.tz.
// An admin can add ?all=1 to preview every chapter.
import { CONFIG, roleOf, readContent, dateOf, todayStr, sendJson, queryOf, USE_BLOB } from "./_lib.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return sendJson(res, 405, { error: "Usa GET" });
  const role = roleOf(req);
  if (!role) return sendJson(res, 401, { error: "login" });
  try {
    const c = await readContent();
    const all = role === "admin" && queryOf(req).get("all") === "1";
    const today = todayStr();
    const letters = [];
    for (let n = 1; n <= CONFIG.days; n++) {
      const date = dateOf(n), open = all || date <= today, l = c.letters[n] || {};
      letters.push({ n, date, open, audio: open && l.audio ? l.audio.url : null, text: open ? l.text || "" : "" });
    }
    sendJson(res, 200, {
      mode: USE_BLOB ? "live" : "local",
      admin: role === "admin",
      preview: all,
      today,
      letters,
      poems: c.poems.map(p => ({ title: p.title, date: p.date, text: p.text, audio: p.audio ? p.audio.url : null })),
      photos: c.photos.map(p => ({ url: p.url, caption: p.caption })),
      gift: { chapter: CONFIG.giftChapter, ready: !!(c.gift.text || c.gift.file) }
    });
  } catch (e) {
    sendJson(res, 500, { error: String(e.message || e) });
  }
}
