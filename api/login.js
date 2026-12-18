// POST { word } → the site's cookie when the word is right (SLOWPOKE by default).
import { norm, safeEqual, setSession, sendJson, bodyOf, sleep, requireSecret } from "./_lib.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "Usa POST" });
  if (!requireSecret(res)) return;
  const word = norm(bodyOf(req).word);
  const expected = norm(process.env.SITE_WORD || "slowpoke");
  if (word && safeEqual(word, expected)) {
    setSession(res, req, "site", 90);
    return sendJson(res, 200, { ok: true });
  }
  await sleep(500);
  sendJson(res, 401, { ok: false });
}
