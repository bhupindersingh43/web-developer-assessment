import Image from "next/image";
import type { Product } from "@/types/product";

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { image, title, rating, price } = product;

  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5">
      <Image
        src={image}
        alt={title}
        width={320}
        height={320}
        unoptimized
        className="mb-4 h-36 w-full object-contain p-3 sm:h-52"
      />
      <h2 className="line-clamp-2 min-h-10 sm:min-h-12 text-sm leading-5 font-semibold sm:text-base sm:leading-6" title={title}>
        {title}
      </h2>
      <div className="mt-auto pt-3">
        <p className="text-xs text-slate-600 sm:text-sm">
          <span aria-hidden="true" className="text-amber-500">★ </span>
          <span className="sr-only">Rated </span>
          <strong className="text-slate-900">{rating.rate}</strong>
          <span className="sr-only"> out of 5</span> ({rating.count} reviews)
        </p>
        <p className="my-3 text-lg font-bold sm:text-xl">{usd.format(price)}</p>
        <button
          type="button"
          disabled
          title="Cart coming soon"
          className="w-full cursor-not-allowed rounded-lg bg-indigo-700 py-2.5 text-sm font-semibold text-white"
        >
          Add to Cart
        </button>
      </div>
    </article>
  );
}
