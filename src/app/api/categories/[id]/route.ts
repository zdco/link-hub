import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/middleware";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const { id } = await params;
  const { name, icon } = await request.json();
  const category = await prisma.category.update({
    where: { id: parseInt(id) },
    data: { name, icon },
  });
  return NextResponse.json(category);
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const { id } = await params;
  const categoryId = parseInt(id);

  await prisma.link.deleteMany({ where: { categoryId } });
  await prisma.category.delete({ where: { id: categoryId } });
  return NextResponse.json({ success: true });
}
