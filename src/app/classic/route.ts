import { readFile } from "node:fs/promises";
import path from "node:path";

export async function GET() {
  try {
    const html = await readFile(path.join(process.cwd(), "index.html"));
    return new Response(html, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=60",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("The classic homepage file is missing.", { status: 404 });
  }
}
