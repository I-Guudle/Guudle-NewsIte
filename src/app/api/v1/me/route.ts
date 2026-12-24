import { apiJson, limitRequest, requireApiUser } from "@/lib/api/http";

export async function GET(request: Request) {
  const limited = limitRequest(request, "me");
  if (limited) return limited;
  const auth = await requireApiUser();
  if ("response" in auth) return auth.response;
  return apiJson({
    id: auth.user.id,
    email: auth.user.email,
    name: auth.user.name,
    role: auth.user.role,
    accessRole: auth.user.accessRole,
    organizationId: auth.user.organizationId,
  });
}
