import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/middleware";
import { logOperation } from "@/lib/log";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const { id } = await params;
  const categoryId = parseInt(id);
  const oldData = await prisma.category.findUnique({ where: { id: categoryId } });
  const { name, icon } = await request.json();
  const category = await prisma.category.update({
    where: { id: categoryId },
    data: { name, icon },
  });
  await logOperation({ action: "UPDATE", entity: "category", entityId: categoryId, oldData, newData: category, request });
  return NextResponse.json(category);
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const { id } = await params;
  const categoryId = parseInt(id);
  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  const links = await prisma.link.findMany({ where: { categoryId } });
  const oldData = { ...category, links };

  await prisma.link.deleteMany({ where: { categoryId } });
  await prisma.category.delete({ where: { id: categoryId } });
  await logOperation({ action: "DELETE", entity: "category", entityId: categoryId, oldData, request });
  return NextResponse.json({ success: true });
}
