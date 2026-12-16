"use client";

import { useEffect, useState } from "react";
import { fetchCategories, fetchProducts } from "@/services/products";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import type { Product } from "@/types/product";
import ProductGrid from "./ProductGrid";
import CategoryFilter from "./CategoryFilter";

const BATCH_SIZE = 8;

export default function ProductListing() {
  const [products, setProducts] = useState<Product[]>([]);
  const [phase, setPhase] = useState<"initial" | "partial" | "loadingMore" | "complete">("initial");
  const [limit, setLimit] = useState<number | undefined>(BATCH_SIZE);
  const [failed, setFailed] = useState(false);
  const [options, setOptions] = useState<string[]>([]);
  const [category, setCategory] = useState("");
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);

  useEffect(() => {
    const controller = new AbortController();
    fetchCategories(controller.signal)
      .then((names) => {
        if (!controller.signal.aborted) setOptions(names);
      })
      .catch(() => {
        // The product-derived categories remain usable if this request fails.
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (failed || (phase !== "initial" && phase !== "loadingMore")) return;
    const controller = new AbortController();
    const { signal } = controller;
    // Fake Store ignores offsets, so each larger limit includes earlier products.
    fetchProducts(signal, limit)
      .then(({ items, hasMore }) => {
        if (signal.aborted) return;
        setProducts(items);
        setPhase(hasMore ? "partial" : "complete");
      })
      .catch(() => {
        if (!signal.aborted) setFailed(true);
      });

    return () => controller.abort();
  }, [phase, failed, limit]);

  const names = products.map((product) => product.category);
  const categories = [...new Set(phase === "complete" ? names : [...options, ...names])].sort();
  const filteredProducts = category
    ? products.filter((product) => product.category === category)
    : products;
  const visible = filteredProducts.slice(0, visibleCount);
  const hasMore = phase === "partial" || visible.length < filteredProducts.length;
  function loadMore() {
    if (!hasMore) return;
    if (phase === "partial") {
      setLimit((previous) => (previous ?? 0) + BATCH_SIZE);
      setPhase("loadingMore");
    }
    setVisibleCount(visibleCount + BATCH_SIZE);
  }
  const sentinelRef = useInfiniteScroll(hasMore ? visibleCount : 0, loadMore);

  if (phase === "initial" && !failed) return <p role="status">Loading products…</p>;

  return (
    <>
      {phase !== "initial" && (
        <CategoryFilter
          categories={categories}
          value={category}
          onChange={(value) => {
            setVisibleCount(BATCH_SIZE);
            setCategory(value);
            if (value && phase !== "complete") {
              // A category may have matches beyond the current prefix.
              setLimit(undefined);
              setPhase("loadingMore");
            }
          }}
          visibleCount={visible.length}
          count={phase === "complete" ? filteredProducts.length : undefined}
        />
      )}
      {visible.length > 0 ? (
        <ProductGrid products={visible} />
      ) : phase === "complete" && (
        <p role="status" className="py-12 text-center text-slate-600">
          {category ? "No products match this category." : "No products available."}
        </p>
      )}
      {failed ? (
        <div role="alert" className="py-8 text-center">
          <p>We couldn’t load {products.length ? "more" : "the"} products.</p>
          <button
            className="mt-4 cursor-pointer rounded-lg bg-indigo-700 px-6 py-3 font-semibold text-white"
            onClick={() => setFailed(false)}
          >
            Retry
          </button>
        </div>
      ) : phase === "loadingMore" ? (
        <p role="status" className="pt-6 text-center">Loading more products…</p>
      ) : hasMore ? (
        <div ref={sentinelRef} className="pt-6 text-center">
          <button type="button" onClick={loadMore} className="cursor-pointer font-semibold text-indigo-700">
            Load more products
          </button>
        </div>
      ) : visible.length > 0 && (
        <p className="pt-6 text-center text-sm text-slate-600">All products shown</p>
      )}
    </>
  );
}
