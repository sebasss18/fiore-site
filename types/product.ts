export const PRODUCT_COLLECTIONS = [
  { id: "primavera", label: "Primavera" },
  { id: "verano", label: "Verano" },
  { id: "otono", label: "Otoño" },
  { id: "invierno", label: "Invierno" },
] as const;

export const HERO_PRODUCT_LIMIT = 7;

export type ProductCollection = (typeof PRODUCT_COLLECTIONS)[number]["id"];

export function isProductCollection(value: string): value is ProductCollection {
  return PRODUCT_COLLECTIONS.some((collection) => collection.id === value);
}

export type Product = {
  id: string;
  name: string;
  price: number;
  image: string | null;
  description: string;
  quantity: number;
  collection: ProductCollection | null;
  catalogSectionId: string | null;
  tone: string;
};
