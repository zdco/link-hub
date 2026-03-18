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
    <section className="mb-10">
      <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <span>{icon}</span>
        <span>{name}</span>
        <span className="text-sm font-normal text-gray-400">({links.length})</span>
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {links.map((link) => (
          <LinkCard key={link.id} {...link} />
        ))}
      </div>
    </section>
  );
}
