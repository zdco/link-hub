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
    <section className="mb-8">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">{icon}</span>
        <h2 className="text-sm font-semibold text-gray-900">{name}</h2>
        <span className="text-xs text-gray-400">{links.length}</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {links.map((link) => (
          <LinkCard key={link.id} {...link} />
        ))}
      </div>
    </section>
  );
}
