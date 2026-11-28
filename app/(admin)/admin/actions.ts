"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import {
  deleteProduct as deleteProductRecord,
  getProducts,
  saveHeroProductIds as saveHeroProductIdsRecord,
  saveProduct as saveProductRecord,
} from "@/lib/products";
import {
  deleteCatalogSection as deleteCatalogSectionRecord,
  getCatalogSections,
  saveCatalogSection as saveCatalogSectionRecord,
} from "@/lib/catalog";
import { HERO_PRODUCT_LIMIT, isProductCollection } from "@/types/product";

export type ProductActionState = {
  message: string;
  success: boolean;
};

export type CatalogSectionActionState = {
  message: string;
  success: boolean;
};

function readText(formData: FormData, key: string, maximumLength: number) {
  const value = formData.get(key);
  if (typeof value !== "string")
    throw new Error(`El campo ${key} no es válido.`);
  const text = value.trim();
  if (text.length > maximumLength) {
    throw new Error(`El campo ${key} es demasiado largo.`);
  }
  return text;
}

export async function saveProduct(
  _previousState: ProductActionState,
  formData: FormData,
): Promise<ProductActionState> {
  await requireAdmin();

  const id = readText(formData, "id", 100);
  const name = readText(formData, "name", 100);
  const description = readText(formData, "description", 500);
  const image = readText(formData, "image", 2_000);
  const priceValue = readText(formData, "price", 20);
  const quantityValue = readText(formData, "quantity", 10);
  const collectionValue = readText(formData, "collection", 20);
  const catalogSectionValue = readText(formData, "catalogSection", 100);
  const price = Number(priceValue);
  const quantity = Number(quantityValue);

  if (!name)
    return { message: "Escribe el nombre del producto.", success: false };
  if (!Number.isFinite(price) || price < 0 || price > 999_999_999) {
    return { message: "Escribe un precio válido.", success: false };
  }
  if (!Number.isInteger(quantity) || quantity < 0 || quantity > 1_000_000) {
    return { message: "Escribe una cantidad válida.", success: false };
  }
  if (collectionValue && !isProductCollection(collectionValue)) {
    return { message: "Selecciona una colección válida.", success: false };
  }
  let catalogSectionId: string | null = null;
  if (catalogSectionValue) {
    const sections = await getCatalogSections();
    if (!sections.some((section) => section.id === catalogSectionValue)) {
      return { message: "Selecciona una sección válida.", success: false };
    }
    catalogSectionId = catalogSectionValue;
  }

  let imageUrl: string | null = null;
  if (image) {
    try {
      const parsed = new URL(image);
      if (
        parsed.protocol !== "https:" ||
        !parsed.hostname.endsWith(".public.blob.vercel-storage.com")
      ) {
        return { message: "Selecciona una imagen válida.", success: false };
      }
      imageUrl = parsed.toString();
    } catch {
      return { message: "Selecciona una imagen válida.", success: false };
    }
  }

  await saveProductRecord({
    id: id || null,
    name,
    price: Math.round(price * 100) / 100,
    image: imageUrl,
    description,
    quantity,
    collection: isProductCollection(collectionValue) ? collectionValue : null,
    catalogSectionId,
  });
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/colecciones");

  return { message: "Producto guardado.", success: true };
}

export async function deleteProduct(id: string) {
  await requireAdmin();
  if (!id || id.length > 100) throw new Error("El producto no es válido.");
  await deleteProductRecord(id);
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/colecciones");
}

export async function saveHeroProductSelection(ids: string[]) {
  await requireAdmin();

  if (
    !Array.isArray(ids) ||
    ids.length !== HERO_PRODUCT_LIMIT ||
    ids.some((id) => typeof id !== "string" || !id || id.length > 100) ||
    new Set(ids).size !== ids.length
  ) {
    throw new Error(`Selecciona exactamente ${HERO_PRODUCT_LIMIT} productos.`);
  }

  const products = await getProducts();
  if (!ids.every((id) => products.some((product) => product.id === id))) {
    throw new Error("La selección contiene productos que ya no existen.");
  }

  await saveHeroProductIdsRecord(ids);
  revalidatePath("/");
  revalidatePath("/admin");
}

export async function saveCatalogSection(
  _previousState: CatalogSectionActionState,
  formData: FormData,
): Promise<CatalogSectionActionState> {
  await requireAdmin();

  const id = readText(formData, "id", 100);
  const name = readText(formData, "name", 100);
  if (!name) {
    return { message: "Escribe el nombre de la sección.", success: false };
  }

  await saveCatalogSectionRecord({ id: id || null, name });
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/colecciones");
  return { message: "Sección guardada.", success: true };
}

export async function deleteCatalogSection(id: string) {
  await requireAdmin();
  if (!id || id.length > 100) {
    throw new Error("La sección no es válida.");
  }
  await deleteCatalogSectionRecord(id);
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/colecciones");
}
