"server-only";

import { randomUUID } from "node:crypto";
import { connection } from "next/server";
import { neon } from "@neondatabase/serverless";

export type CatalogSection = {
  id: string;
  name: string;
};

function getSql() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("Falta configurar DATABASE_URL para conectar con Neon.");
  }
  return neon(databaseUrl);
}

async function ensureCatalogTable() {
  const sql = getSql();
  await sql`
    CREATE TABLE IF NOT EXISTS catalog_sections (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    ALTER TABLE catalog_sections
    ADD COLUMN IF NOT EXISTS display_order INTEGER NOT NULL DEFAULT 0
  `;
  return sql;
}

export async function getCatalogSections(): Promise<CatalogSection[]> {
  await connection();
  const sql = await ensureCatalogTable();
  const rows = await sql`
    SELECT id, name
    FROM catalog_sections
    ORDER BY display_order ASC, created_at ASC
  `;
  return rows.map((row) => ({
    id: String(row.id),
    name: String(row.name),
  }));
}

export async function saveCatalogSection(input: {
  id: string | null;
  name: string;
}) {
  const sql = await ensureCatalogTable();
  if (input.id) {
    await sql`
      UPDATE catalog_sections
      SET name = ${input.name}
      WHERE id = ${input.id}
    `;
    return;
  }

  await sql`
    INSERT INTO catalog_sections (id, name, display_order)
    VALUES (
      ${randomUUID()},
      ${input.name},
      COALESCE((SELECT MAX(display_order) + 1 FROM catalog_sections), 0)
    )
  `;
}

export async function deleteCatalogSection(id: string) {
  const sql = await ensureCatalogTable();
  await sql`UPDATE products SET catalog_section_id = NULL WHERE catalog_section_id = ${id}`;
  await sql`DELETE FROM catalog_sections WHERE id = ${id}`;
}
