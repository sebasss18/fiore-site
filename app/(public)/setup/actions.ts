"use server";

import { timingSafeEqual } from "node:crypto";
import { createInitialAdmin } from "@/lib/admin-users";
import type { AdminSetupState } from "@/types/admin-setup";

export async function createAdminAccount(
  _previousState: AdminSetupState,
  formData: FormData,
): Promise<AdminSetupState> {
  const emailValue = formData.get("email");
  const passwordValue = formData.get("password");
  const confirmationValue = formData.get("confirmation");
  const setupKeyValue = formData.get("setupKey");

  if (
    typeof emailValue !== "string" ||
    typeof passwordValue !== "string" ||
    typeof confirmationValue !== "string" ||
    typeof setupKeyValue !== "string"
  ) {
    return { message: "Completa todos los campos.", success: false };
  }

  const configuredKey = process.env.ADMIN_SETUP_KEY;
  const suppliedKey = Buffer.from(setupKeyValue);
  const expectedKey = Buffer.from(configuredKey ?? "");
  const setupKeyMatches =
    Boolean(configuredKey) &&
    suppliedKey.length === expectedKey.length &&
    timingSafeEqual(suppliedKey, expectedKey);

  if (!setupKeyMatches) {
    return { message: "La clave de configuración no es válida.", success: false };
  }

  const email = emailValue.trim().toLowerCase();
  const password = passwordValue;
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { message: "Escribe un correo electrónico válido.", success: false };
  }
  if (password.length < 12 || password.length > 128) {
    return {
      message: "La contraseña debe tener entre 12 y 128 caracteres.",
      success: false,
    };
  }
  if (password !== confirmationValue) {
    return { message: "Las contraseñas no coinciden.", success: false };
  }

  const created = await createInitialAdmin(email, password);
  if (!created) {
    return {
      message: "La cuenta ya fue creada. Inicia sesión para continuar.",
      success: false,
    };
  }

  return { message: "Cuenta creada. Ya puedes iniciar sesión.", success: true };
}
