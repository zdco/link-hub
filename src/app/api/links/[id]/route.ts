import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/middleware";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const { id } = await params;
  const { name, url, description, screenshotPath, categoryId } = await request.json();
  const link = await prisma.link.update({
    where: { id: parseInt(id) },
    data: { name, url, description, screenshotPath, categoryId },
  });
  return NextResponse.json(link);
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const { id } = await params;
  await prisma.link.delete({ where: { id: parseInt(id) } });
  return NextResponse.json({ success: true });
}
