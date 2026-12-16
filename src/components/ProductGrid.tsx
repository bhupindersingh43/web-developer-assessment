import { Fragment, useEffect, useRef, useState } from "react";
import { richContent } from "@/config/richContent";
import type { Product } from "@/types/product";
import ProductCard from "./ProductCard";
import RichContent from "./RichContent";

interface ProductGridProps {
  products: Product[];
}

export default function ProductGrid({ products }: ProductGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [columns, setColumns] = useState(0);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const observer = new ResizeObserver(() => {
      // CSS resolves the responsive repeat() into one track per column.
      const tracks = getComputedStyle(grid).gridTemplateColumns;
      setColumns(tracks === "none" ? 0 : tracks.split(" ").length);
    });
    observer.observe(grid);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={gridRef}
      className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4"
    >
      {products.map((product, index) => (
        <Fragment key={product.id}>
          <ProductCard product={product} />
          {richContent.map((item) =>
            index + 1 === item.afterRow * columns ? (
              <div key={item.id} className="col-span-full">
                <RichContent item={item} />
              </div>
            ) : null,
          )}
        </Fragment>
      ))}
    </div>
  );
}
