// POST { answer } → the birthday gift, once chapter 3 is open and the answer is Saint-Germain.
import { CONFIG, roleOf, readContent, dateOf, todayStr, norm, sendJson, bodyOf, queryOf, sleep } from "./_lib.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "Usa POST" });
  const role = roleOf(req);
  if (!role) return sendJson(res, 401, { error: "login" });
  const preview = role === "admin" && queryOf(req).get("all") === "1";
  if (!preview && dateOf(CONFIG.giftChapter) > todayStr()) return sendJson(res, 403, { error: "todavía no" });
  if (!CONFIG.giftAnswers.includes(norm(bodyOf(req).answer))) { await sleep(400); return sendJson(res, 401, { ok: false }); }
  const c = await readContent();
  sendJson(res, 200, { ok: true, gift: c.gift });
}
