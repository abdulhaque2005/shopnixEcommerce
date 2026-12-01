import { requireAdmin } from "@/lib/auth-helpers";
import { getAdminStats } from "@/lib/services/stats.service";

export async function GET() {
  const { response } = await requireAdmin();
  if (response) return response;
  return Response.json(await getAdminStats());
}
