import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { logOperation } from "@/lib/log";

export async function GET() {
  const links = await prisma.link.findMany({
    include: { category: true },
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json(links);
}

export async function POST(request: NextRequest) {
  const { name, url, description, screenshotPath, categoryId } = await request.json();
  const maxOrder = await prisma.link.aggregate({
    where: { categoryId },
    _max: { sortOrder: true },
  });
  const link = await prisma.link.create({
    data: {
      name,
      url,
      description: description || "",
      screenshotPath: screenshotPath || null,
      categoryId,
      sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
    },
  });
  await logOperation({ action: "CREATE", entity: "link", entityId: link.id, newData: link, request });
  return NextResponse.json(link, { status: 201 });
}
