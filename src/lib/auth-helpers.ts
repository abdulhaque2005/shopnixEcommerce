import { auth } from "@/auth";

export async function getCurrentUser() {
  const session = await auth();
  return session?.user?.id
    ? { id: session.user.id, email: session.user.email || "", role: session.user.role }
    : null;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    return { user: null, response: Response.json({ message: "Authentication required." }, { status: 401 }) };
  }
  return { user, response: null };
}

export async function requireAdmin() {
  const result = await requireUser();
  if (result.response) return result;
  if (result.user?.role !== "ADMIN") {
    return { user: null, response: Response.json({ message: "Administrator access required." }, { status: 403 }) };
  }
  return result;
}
