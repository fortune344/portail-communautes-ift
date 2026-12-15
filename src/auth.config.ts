import type { NextAuthConfig } from "next-auth";
import { isAdminPath } from "@/lib/roles";

export const authConfig = {
  trustHost: true,
  secret: process.env.AUTH_SECRET,
  pages: { signIn: "/connexion", error: "/connexion" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 12 },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      if (!pathname.startsWith("/espace")) return true;
      if (!auth?.user) return false;
      const role = auth.user.role;
      if (isAdminPath(pathname) && role !== "ADMIN_INSTITUT") {
        return Response.redirect(new URL("/espace?erreur=acces", request.nextUrl));
      }
      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.communityId = user.communityId;
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.sub ?? "";
      session.user.role = token.role ?? "RESPONSABLE_COMMUNAUTE";
      session.user.communityId = token.communityId ?? null;
      return session;
    },
  },
} satisfies NextAuthConfig;
