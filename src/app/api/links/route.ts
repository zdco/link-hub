import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/middleware";

export async function GET() {
  const links = await prisma.link.findMany({
    include: { category: true },
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json(links);
}

export async function POST(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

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
  return NextResponse.json(link, { status: 201 });
}
