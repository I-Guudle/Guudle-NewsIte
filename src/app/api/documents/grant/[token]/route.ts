import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { resolveInside } from "@/lib/security/safe-path";

export async function GET(_request: Request, context: { params: Promise<{ token: string }> }) {
  const { token } = await context.params;
  const grant = await db.documentGrant.findUnique({ where: { tokenHash: createHash("sha256").update(token).digest("hex") } });
  if (!grant || grant.expiresAt.getTime() < Date.now()) return NextResponse.json({ error: "This download link has expired" }, { status: 404 });
  const document = await db.document.findUnique({ where: { id: grant.documentId } });
  if (!document) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const absolute = resolveInside(path.join(process.cwd(), "storage", "private"), document.storageKey.split(/[\\/]/));
  if (!absolute) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const bytes = await readFile(absolute);
  return new NextResponse(bytes, {
    headers: {
      "Content-Type": document.mimeType,
      "Content-Disposition": `attachment; filename="${document.name.replace(/"/g, "")}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
