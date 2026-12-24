import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { readDocument } from "@/server/services/support";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  const { id } = await context.params;
  const result = await readDocument(user, id);
  if (!result) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return new NextResponse(result.bytes, {
    headers: {
      "Content-Type": result.document.mimeType,
      "Content-Disposition": `attachment; filename="${result.document.name.replace(/"/g, "")}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
