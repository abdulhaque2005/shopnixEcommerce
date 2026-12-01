import { hash } from "bcryptjs";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";

const registrationSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email().transform((email) => email.toLowerCase()),
  password: z.string().min(8).max(128),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "Request body must be valid JSON." }, { status: 400 });
  }

  const parsed = registrationSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { message: "Check the registration details.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  await connectToDatabase();
  if (await User.exists({ email: parsed.data.email })) {
    return Response.json({ message: "An account with this email already exists." }, { status: 409 });
  }

  const password = await hash(parsed.data.password, 12);
  try {
    await User.create({ ...parsed.data, password, role: "USER" });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return Response.json({ message: "An account with this email already exists." }, { status: 409 });
    }
    throw error;
  }
  return Response.json({ message: "Account created. You can now sign in." }, { status: 201 });
}
