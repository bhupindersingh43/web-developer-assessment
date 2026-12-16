import ProductListing from "@/components/ProductListing";

export default function Home() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12">
      <h1 className="mb-7 text-3xl font-bold tracking-tight sm:text-4xl">
        All products
      </h1>
      <ProductListing />
    </main>
  );
}
