// GET → everything, for the admin page. POST { content } → save it.
import { CONFIG, roleOf, readContent, writeContent, sendJson, bodyOf, todayStr, dateOf, USE_BLOB } from "../_lib.js";

export default async function handler(req, res) {
  if (roleOf(req) !== "admin") return sendJson(res, 401, { error: "login" });
  try {
    if (req.method === "GET") {
      const dates = Array.from({ length: CONFIG.days }, (_, i) => dateOf(i + 1));
      return sendJson(res, 200, { mode: USE_BLOB ? "blob" : "local", today: todayStr(), dates, content: await readContent() });
    }
    if (req.method === "POST") {
      const saved = await writeContent(bodyOf(req).content);
      return sendJson(res, 200, { ok: true, content: saved });
    }
    sendJson(res, 405, { error: "Usa GET o POST" });
  } catch (e) {
    sendJson(res, 500, { error: String(e.message || e) });
  }
}
