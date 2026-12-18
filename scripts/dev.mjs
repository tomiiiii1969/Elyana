// Local preview: serves public/ and the api/ routes, keeping content in .data/ instead of Vercel Blob.
// npm run dev  →  http://localhost:3000  (admin: /admin, password from ADMIN_PASSWORD or "admin")
import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

process.env.ADMIN_PASSWORD ||= "admin";
delete process.env.BLOB_READ_WRITE_TOKEN;
const ROOT = process.cwd(), PORT = Number(process.env.PORT || 3000);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".pdf": "application/pdf", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".mp3": "audio/mpeg", ".m4a": "audio/mp4", ".wav": "audio/wav", ".ogg": "audio/ogg" };

async function serveFile(res, file) {
  try {
    const data = await fs.readFile(file);
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream" });
    res.end(data);
  } catch { res.writeHead(404); res.end("No encontrado"); }
}

http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, "http://local");
  if (pathname.startsWith("/api/")) {
    const file = path.join(ROOT, pathname.replace(/\/$/, "") + ".js");
    if (!file.startsWith(path.join(ROOT, "api")) || path.basename(file).startsWith("_")) { res.writeHead(404); return res.end(); }
    try {
      const mod = await import(pathToFileURL(file).href);
      if (String(req.headers["content-type"] || "").includes("application/json")) {
        let raw = ""; for await (const c of req) raw += c;
        try { req.body = raw ? JSON.parse(raw) : {}; } catch { req.body = {}; }
      }
      return await mod.default(req, res);
    } catch (e) { console.error(e); res.writeHead(500); return res.end(String(e)); }
  }
  if (pathname.startsWith("/uploads/")) return serveFile(res, path.join(ROOT, ".data", "uploads", path.basename(pathname)));
  let file = path.join(ROOT, "public", decodeURIComponent(pathname));
  if (!file.startsWith(path.join(ROOT, "public"))) { res.writeHead(404); return res.end(); }
  try { if ((await fs.stat(file)).isDirectory()) file = path.join(file, "index.html"); } catch {}
  serveFile(res, file);
}).listen(PORT, () => console.log("El rincón de Elyana → http://localhost:" + PORT + "  (admin: /admin, contraseña: " + process.env.ADMIN_PASSWORD + ")"));
