import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { getAdminByEmail, verifyAdminPassword } from "@/lib/admin-users";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: "Correo", type: "email" },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials.email;
        const password = credentials.password;

        if (
          typeof email !== "string" ||
          typeof password !== "string" ||
          password.length > 128
        ) {
          return null;
        }

        const adminEmail = email.trim().toLowerCase();
        const admin = await getAdminByEmail(adminEmail);
        if (!admin || !verifyAdminPassword(password, admin.passwordHash)) {
          return null;
        }

        return { id: admin.id, name: "Administradora", email: admin.email };
      },
    }),
  ],
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  callbacks: {
    session({ session, token }) {
      if (session.user) session.user.id = token.sub ?? "";
      return session;
    },
  },
  trustHost: true,
});
