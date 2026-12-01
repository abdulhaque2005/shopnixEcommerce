import NextAuth, { type NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { compare } from "bcryptjs";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";

const credentialsSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
});

const providers: NextAuthConfig["providers"] = [
  Credentials({
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      const parsed = credentialsSchema.safeParse(credentials);
      if (!parsed.success) return null;

      await connectToDatabase();
      const user = await User.findOne({ email: parsed.data.email.toLowerCase() })
        .select("+password")
        .lean();
      if (!user?.password || !(await compare(parsed.data.password, user.password))) {
        return null;
      }

      return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
      };
    },
  }),
];

if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
  providers.push(
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers,
  trustHost: true,
  session: { strategy: "jwt" },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== "google") return true;
      if (!user.email) return false;
      await connectToDatabase();
      await User.findOneAndUpdate(
        { email: user.email.toLowerCase() },
        {
          $set: { name: user.name || user.email, image: user.image },
          $setOnInsert: { email: user.email.toLowerCase(), role: "USER" },
        },
        { upsert: true, new: true, runValidators: true },
      );
      return true;
    },
    async jwt({ token, user }) {
      if (user?.id) token.sub = user.id;
      if (token.email) {
        await connectToDatabase();
        const account = await User.findOne({ email: token.email.toLowerCase() })
          .select("_id role")
          .lean();
        if (account) {
          token.sub = account._id.toString();
          token.role = account.role;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub || "";
        session.user.role = token.role === "ADMIN" ? "ADMIN" : "USER";
      }
      return session;
    },
  },
});
