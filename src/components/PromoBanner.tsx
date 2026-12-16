export interface PromoBannerProps {
  title: string;
  description: string;
}

export default function PromoBanner({ title, description }: PromoBannerProps) {
  return (
    <aside className="rounded-2xl border-2 border-dashed border-indigo-400 bg-indigo-50 px-5 py-7 text-center">
      <h2 className="text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
      <p className="mt-2 text-sm text-slate-700 sm:text-base">{description}</p>
    </aside>
  );
}
