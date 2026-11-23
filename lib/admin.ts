import "server-only";
import { auth } from "@/auth";

export async function requireAdmin() {
  const session = await auth();

  if (session?.user?.id !== "admin") {
    throw new Error("No tienes permiso para realizar esta acción.");
  }
}
