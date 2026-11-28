import "server-only";
import { neon } from "@neondatabase/serverless";
import { randomUUID } from "node:crypto";
import { connection } from "next/server";
import {
  isProductCollection,
  type Product,
  type ProductCollection,
} from "@/types/product";

function getSql() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("Falta configurar DATABASE_URL para conectar con Neon.");
  }

  return neon(databaseUrl);
}

async function ensureProductTable() {
  const sql = getSql();

  await sql`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
      image TEXT,
      description TEXT NOT NULL DEFAULT '',
      quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
      collection TEXT,
      tone TEXT NOT NULL DEFAULT 'bg-gold/20',
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`ALTER TABLE products ADD COLUMN IF NOT EXISTS collection TEXT`;
  await sql`
    ALTER TABLE products
    ADD COLUMN IF NOT EXISTS catalog_section_id TEXT
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `;
  await sql`
    INSERT INTO site_settings (key, value)
    VALUES ('initial_products_seeded', 'false')
    ON CONFLICT (key) DO NOTHING
  `;

  await sql`
    WITH seed_claim AS (
      UPDATE site_settings
      SET value = 'true'
      WHERE key = 'initial_products_seeded' AND value = 'false'
      RETURNING key
    )
    INSERT INTO products (id, name, price, tone, display_order)
    SELECT seeded.id, seeded.name, seeded.price, seeded.tone, seeded.display_order
    FROM seed_claim
    CROSS JOIN (VALUES
      ('seed-anillo-aura', 'Anillo Aura', 890, 'bg-caramel/20', 0),
      ('seed-collar-lumen', 'Collar Lúmen', 1250, 'bg-gold/30', 1),
      ('seed-aretes-nacar', 'Aretes Nácar', 640, 'bg-ink/10', 2),
      ('seed-pulsera-brisa', 'Pulsera Brisa', 720, 'bg-caramel/30', 3),
      ('seed-dije-eclipse', 'Dije Eclipse', 980, 'bg-gold/20', 4)
    ) AS seeded(id, name, price, tone, display_order)
    ON CONFLICT (id) DO NOTHING
  `;

  return sql;
}

export async function getProducts(): Promise<Product[]> {
  await connection();
  const sql = await ensureProductTable();
  const rows = await sql`
    SELECT id, name, price, image, description, quantity, collection,
      catalog_section_id, tone
    FROM products
    ORDER BY display_order ASC, created_at ASC
  `;

  return rows.map((row) => ({
    id: String(row.id),
    name: String(row.name),
    price: Number(row.price),
    image: typeof row.image === "string" ? row.image : null,
    description: String(row.description),
    quantity: Number(row.quantity),
    collection:
      typeof row.collection === "string" && isProductCollection(row.collection)
        ? row.collection
        : null,
    catalogSectionId:
      typeof row.catalog_section_id === "string"
        ? row.catalog_section_id
        : null,
    tone: String(row.tone),
  }));
}

export async function getHeroProductIds(): Promise<string[] | null> {
  await connection();
  const sql = await ensureProductTable();
  const rows = await sql`
    SELECT value FROM site_settings WHERE key = 'hero_product_ids'
  `;
  if (!rows.length) return null;

  const value: unknown = JSON.parse(String(rows[0].value));
  if (!Array.isArray(value) || value.some((id) => typeof id !== "string")) {
    throw new Error("La selección de productos del Hero no es válida.");
  }
  return value;
}

export async function saveHeroProductIds(ids: string[]) {
  const sql = await ensureProductTable();
  await sql`
    INSERT INTO site_settings (key, value)
    VALUES ('hero_product_ids', ${JSON.stringify(ids)})
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value
  `;
}

export async function saveProduct(input: {
  id: string | null;
  name: string;
  price: number;
  image: string | null;
  description: string;
  quantity: number;
  collection: ProductCollection | null;
  catalogSectionId: string | null;
}) {
  const sql = await ensureProductTable();

  if (input.id) {
    await sql`
      UPDATE products
      SET name = ${input.name},
          price = ${input.price},
          image = ${input.image},
          description = ${input.description},
          quantity = ${input.quantity},
          collection = ${input.collection},
          catalog_section_id = ${input.catalogSectionId}
      WHERE id = ${input.id}
    `;
    return;
  }

  const id = randomUUID();
  const tones = ["bg-caramel/20", "bg-gold/30", "bg-ink/10", "bg-caramel/30", "bg-gold/20"];
  const tone = tones[Math.floor(Math.random() * tones.length)];

  await sql`
    INSERT INTO products (
      id, name, price, image, description, quantity, collection,
      catalog_section_id, tone, display_order
    )
    SELECT
      ${id},
      ${input.name},
      ${input.price},
      ${input.image},
      ${input.description},
      ${input.quantity},
      ${input.collection},
      ${input.catalogSectionId},
      ${tone},
      COALESCE((SELECT MAX(display_order) + 1 FROM products), 0)
  `;
}

export async function deleteProduct(id: string) {
  const sql = await ensureProductTable();
  await sql`DELETE FROM products WHERE id = ${id}`;
}
