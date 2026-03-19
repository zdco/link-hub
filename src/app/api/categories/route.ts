import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/middleware";
import { logOperation } from "@/lib/log";

export async function GET() {
  const categories = await prisma.category.findMany({
    include: { links: { orderBy: { sortOrder: "asc" } } },
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json(categories);
}

export async function POST(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const { name, icon } = await request.json();
  const maxOrder = await prisma.category.aggregate({ _max: { sortOrder: true } });
  const category = await prisma.category.create({
    data: { name, icon: icon || "📁", sortOrder: (maxOrder._max.sortOrder ?? -1) + 1 },
  });
  await logOperation({ action: "CREATE", entity: "category", entityId: category.id, newData: category, request });
  return NextResponse.json(category, { status: 201 });
}
