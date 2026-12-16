import type { Product } from "@/types/product";

export async function fetchProducts(signal: AbortSignal, limit?: number) {
  const url = new URL("https://fakestoreapi.com/products");
  if (limit) url.searchParams.set("limit", String(limit));
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`Products request failed (${response.status})`);

  const products = await response.json();
  if (!Array.isArray(products)) throw new Error("Invalid product list");
  const unique = new Map<number, Product>();
  for (const product of products) {
    if (!unique.has(product.id)) unique.set(product.id, product);
  }
  return { items: [...unique.values()], hasMore: limit !== undefined && products.length >= limit };
}

export async function fetchCategories(signal: AbortSignal): Promise<string[]> {
  const response = await fetch("https://fakestoreapi.com/products/categories", { signal });
  if (!response.ok) throw new Error("Could not load categories");
  const categories = await response.json();
  if (!Array.isArray(categories) || !categories.every((item) => typeof item === "string")) {
    throw new Error("Invalid category list");
  }
  return categories;
}
