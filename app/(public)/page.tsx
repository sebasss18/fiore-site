import { Suspense } from "react";
import Hero from "@/components/layout/Hero";
import { getProducts } from "@/lib/products";
import Colecciones from "@/components/layout/Colecciones";

export default function Home() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-cream" />}>
      <ProductHero />
      <Colecciones />
    </Suspense>
  );
}

async function ProductHero() {
  const products = await getProducts();
  return <Hero products={products.slice(0, 7)} />;
}
