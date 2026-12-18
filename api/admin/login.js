// POST { password } → admin cookie (and the site cookie, so the admin can preview the site).
import { safeEqual, setSession, sendJson, bodyOf, sleep, requireSecret } from "../_lib.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "Usa POST" });
  if (!requireSecret(res)) return;
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return sendJson(res, 500, { error: "Falta la variable ADMIN_PASSWORD en Vercel." });
  if (safeEqual(String(bodyOf(req).password || ""), expected)) {
    setSession(res, req, "admin", 30);
    setSession(res, req, "site", 90);
    return sendJson(res, 200, { ok: true });
  }
  await sleep(700);
  sendJson(res, 401, { ok: false });
}
