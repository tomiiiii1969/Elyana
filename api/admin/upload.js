// Uploads go straight from the admin's browser to Vercel Blob; this route only hands out the upload token.
// In local development (no Blob token) the file is posted here and saved in .data/uploads.
import { roleOf, sendJson, bodyOf, queryOf, USE_BLOB, saveLocalUpload } from "../_lib.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "Usa POST" });
  if (roleOf(req) !== "admin") return sendJson(res, 401, { error: "login" });
  try {
    if (!USE_BLOB) {
      const url = await saveLocalUpload(req, queryOf(req).get("name"));
      return sendJson(res, 200, { url });
    }
    const { handleUpload } = await import("@vercel/blob/client");
    const result = await handleUpload({
      request: req,
      body: bodyOf(req),
      onBeforeGenerateToken: async () => ({
        allowedContentTypes: ["audio/*", "image/*", "video/*"],
        addRandomSuffix: true,
        maximumSizeInBytes: 500 * 1024 * 1024
      })
    });
    sendJson(res, 200, result);
  } catch (e) {
    sendJson(res, 400, { error: String(e.message || e) });
  }
}

// Vercel parses JSON bodies for us; the local raw upload never runs on Vercel.
