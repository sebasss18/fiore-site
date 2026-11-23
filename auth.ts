import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { timingSafeEqual } from "node:crypto";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: "Correo", type: "email" },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(credentials) {
        const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const adminPassword = process.env.ADMIN_PASSWORD;
        const email = credentials.email;
        const password = credentials.password;

        if (
          !adminEmail ||
          !adminPassword ||
          typeof email !== "string" ||
          typeof password !== "string"
        ) {
          return null;
        }

        const passwordBuffer = Buffer.from(password);
        const expectedBuffer = Buffer.from(adminPassword);
        const passwordMatches =
          passwordBuffer.length === expectedBuffer.length &&
          timingSafeEqual(passwordBuffer, expectedBuffer);

        if (
          email.trim().toLowerCase() !== adminEmail ||
          !passwordMatches
        ) {
          return null;
        }

        return { id: "admin", name: "Administrador", email: adminEmail };
      },
    }),
  ],
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  callbacks: {
    session({ session, token }) {
      if (session.user) session.user.id = token.sub ?? "admin";
      return session;
    },
  },
  trustHost: true,
});
