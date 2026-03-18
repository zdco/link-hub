import { prisma } from "@/lib/db";
import { siteConfig } from "@/lib/config";
import HomeClient from "./HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const categories = await prisma.category.findMany({
    include: { links: { orderBy: { sortOrder: "asc" } } },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <HomeClient
      categories={categories}
      title={siteConfig.title}
      subtitle={siteConfig.subtitle}
      footer={siteConfig.footer}
    />
  );
}
