import "server-only";
import { neon } from "@neondatabase/serverless";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { connection } from "next/server";

const PASSWORD_HASH_LENGTH = 64;

function getSql() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("Falta configurar DATABASE_URL para conectar con Neon.");
  }
  return neon(databaseUrl);
}

async function ensureAdminTable() {
  const sql = getSql();
  await sql`
    CREATE TABLE IF NOT EXISTS admin_users (
      id SMALLINT PRIMARY KEY CHECK (id = 1),
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  return sql;
}

export async function getAdminByEmail(email: string) {
  const sql = await ensureAdminTable();
  const rows = await sql`
    SELECT id, email, password_hash
    FROM admin_users
    WHERE id = 1 AND email = ${email}
    LIMIT 1
  `;
  const row = rows[0];
  if (!row) return null;

  return {
    id: String(row.id),
    email: String(row.email),
    passwordHash: String(row.password_hash),
  };
}

export async function adminExists() {
  await connection();
  const sql = await ensureAdminTable();
  const rows = await sql`SELECT id FROM admin_users WHERE id = 1 LIMIT 1`;
  return rows.length > 0;
}

export function hashAdminPassword(password: string) {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, PASSWORD_HASH_LENGTH);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export function verifyAdminPassword(password: string, passwordHash: string) {
  const [algorithm, saltHex, hashHex] = passwordHash.split("$");
  if (
    algorithm !== "scrypt" ||
    !saltHex ||
    !/^[a-f\d]+$/i.test(saltHex) ||
    !hashHex ||
    !/^[a-f\d]+$/i.test(hashHex)
  ) {
    return false;
  }

  const salt = Buffer.from(saltHex, "hex");
  const expectedHash = Buffer.from(hashHex, "hex");
  if (expectedHash.length !== PASSWORD_HASH_LENGTH) return false;

  const actualHash = scryptSync(password, salt, PASSWORD_HASH_LENGTH);
  return timingSafeEqual(actualHash, expectedHash);
}

export async function createInitialAdmin(email: string, password: string) {
  const sql = await ensureAdminTable();
  const passwordHash = hashAdminPassword(password);
  const rows = await sql`
    INSERT INTO admin_users (id, email, password_hash)
    VALUES (1, ${email}, ${passwordHash})
    ON CONFLICT (id) DO NOTHING
    RETURNING id
  `;
  return rows.length > 0;
}
