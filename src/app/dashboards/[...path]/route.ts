import { serveProjectFile } from "@/lib/utilities/legacy";

export async function GET(_request: Request, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  return serveProjectFile("dashboards", path);
}
