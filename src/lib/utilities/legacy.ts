import "server-only";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { resolveInside } from "@/lib/security/safe-path";

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".map": "application/json",
  ".pdf": "application/pdf",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

export async function serveProjectFile(folder: string, parts: string[]) {
  const root = path.join(process.cwd(), folder);
  const target = resolveInside(root, parts);
  if (!target) return new Response("Not found", { status: 404 });
  const extension = path.extname(target).toLowerCase();
  const type = MIME[extension];
  if (!type) return new Response("Not found", { status: 404 });
  try {
    const bytes = await readFile(target);
    const cache = extension === ".html" ? "public, max-age=60" : "public, max-age=3600";
    return new Response(bytes, { headers: { "Content-Type": type, "Cache-Control": cache, "X-Content-Type-Options": "nosniff" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}

export async function listHtmlPages(folder: string) {
  const root = path.join(process.cwd(), "pages", folder);
  const entries = await readdir(root, { withFileTypes: true });
  const pages = await Promise.all(
    entries
      .filter((entry) => entry.isFile() && entry.name.endsWith(".html"))
      .map(async (entry) => {
        const absolute = path.join(root, entry.name);
        const html = await readFile(absolute, "utf8");
        const title = html.match(/<title>([^<]+)<\/title>/i)?.[1]?.split("|")[0]?.trim() || entry.name.replace(/\.html$/, "");
        return { href: `/pages/${folder}/${entry.name}`, title };
      }),
  );
  return pages.sort((a, b) => a.title.localeCompare(b.title));
}

function decodeHtml(value: string) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

export async function readHtmlMeta(relativePath: string) {
  const parts = relativePath.split("/").filter(Boolean);
  if (!parts.length || !parts[parts.length - 1].endsWith(".html")) return null;
  const target = resolveInside(process.cwd(), parts);
  if (!target) return null;
  try {
    const html = await readFile(target, "utf8");
    const title = decodeHtml(html.match(/<title>([^<]+)<\/title>/i)?.[1] ?? "").split("|")[0].trim();
    const description = decodeHtml(
      html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i)?.[1]
        ?? html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i)?.[1]
        ?? "",
    );
    return { title, description };
  } catch {
    return null;
  }
}
