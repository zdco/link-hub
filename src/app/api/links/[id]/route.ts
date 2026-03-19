import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/middleware";
import { logOperation } from "@/lib/log";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const { id } = await params;
  const linkId = parseInt(id);
  const oldData = await prisma.link.findUnique({ where: { id: linkId } });
  const { name, url, description, screenshotPath, categoryId } = await request.json();
  const link = await prisma.link.update({
    where: { id: linkId },
    data: { name, url, description, screenshotPath, categoryId },
  });
  await logOperation({ action: "UPDATE", entity: "link", entityId: linkId, oldData, newData: link, request });
  return NextResponse.json(link);
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const { id } = await params;
  const linkId = parseInt(id);
  const oldData = await prisma.link.findUnique({ where: { id: linkId } });
  await prisma.link.delete({ where: { id: linkId } });
  await logOperation({ action: "DELETE", entity: "link", entityId: linkId, oldData, request });
  return NextResponse.json({ success: true });
}
