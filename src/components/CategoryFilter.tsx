interface CategoryFilterProps {
  categories: string[];
  value: string;
  onChange: (category: string) => void;
  count?: number;
  visibleCount: number;
}

export default function CategoryFilter({
  categories,
  value,
  onChange,
  count,
  visibleCount,
}: CategoryFilterProps) {
  return (
    <div className="mb-6 flex flex-wrap items-center gap-4 text-sm">
      <select
        aria-label="Product category"
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 font-medium capitalize sm:w-64"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">All Categories</option>
        {categories.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </select>
      <button
        type="button"
        disabled={!value}
        onClick={() => onChange("")}
        className="cursor-pointer py-2 font-semibold text-indigo-700 enabled:hover:underline disabled:cursor-default disabled:text-slate-500"
      >
        Clear Filters
      </button>
      <p role="status" className="ml-auto text-slate-600">
        {count === undefined
          ? `${visibleCount} products loaded`
          : `${visibleCount < count ? "Showing " + visibleCount + " of " : ""}${count} ${count === 1 ? "product" : "products"}`}
      </p>
    </div>
  );
}
