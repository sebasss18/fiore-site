import { Suspense } from "react";
import Hero from "@/components/layout/Hero";
import { getHeroProductIds, getProducts } from "@/lib/products";
import Colecciones from "@/components/layout/Colecciones";
import { HERO_PRODUCT_LIMIT } from "@/types/product";

export default function Home() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-cream" />}>
      <ProductHero />
      <Colecciones />
    </Suspense>
  );
}

async function ProductHero() {
  const [products, heroProductIds] = await Promise.all([
    getProducts(),
    getHeroProductIds(),
  ]);
  const heroProducts = heroProductIds
    ? products.filter((product) => heroProductIds.includes(product.id))
    : products.slice(0, HERO_PRODUCT_LIMIT);
  return <Hero products={heroProducts} />;
}
