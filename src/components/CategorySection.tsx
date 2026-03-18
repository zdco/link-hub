import LinkCard from "./LinkCard";

interface Link {
  id: number;
  name: string;
  url: string;
  description: string;
  screenshotPath?: string | null;
}

interface CategorySectionProps {
  name: string;
  icon: string;
  links: Link[];
}

export default function CategorySection({ name, icon, links }: CategorySectionProps) {
  if (links.length === 0) return null;

  return (
    <section className="mb-12">
      <div className="flex items-center gap-3 mb-5">
        <span className="text-2xl">{icon}</span>
        <div>
          <h2 className="text-lg font-bold text-slate-800 category-title">{name}</h2>
        </div>
        <span className="text-xs text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full ml-1">
          {links.length} 个链接
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {links.map((link) => (
          <LinkCard key={link.id} {...link} />
        ))}
      </div>
    </section>
  );
}
