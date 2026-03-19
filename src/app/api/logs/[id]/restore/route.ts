import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { logOperation } from "@/lib/log";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const log = await prisma.operationLog.findUnique({ where: { id: parseInt(id) } });
  if (!log) {
    return NextResponse.json({ error: "日志不存在" }, { status: 404 });
  }

  if (log.action === "CREATE") {
    return NextResponse.json({ error: "创建操作无法撤销" }, { status: 400 });
  }

  const oldData = JSON.parse(log.oldData!);

  if (log.action === "DELETE") {
    if (log.entity === "link") {
      const { id: _id, createdAt, updatedAt, ...data } = oldData;
      const restored = await prisma.link.create({ data });
      await logOperation({ action: "CREATE", entity: "link", entityId: restored.id, newData: restored, request });
      return NextResponse.json(restored);
    }
    if (log.entity === "category") {
      const { links, id: _id, createdAt, updatedAt, ...catData } = oldData;
      const restored = await prisma.category.create({ data: catData });
      if (links && Array.isArray(links)) {
        for (const link of links) {
          const { id: _linkId, createdAt: _lc, updatedAt: _lu, categoryId: _cid, ...linkData } = link;
          await prisma.link.create({ data: { ...linkData, categoryId: restored.id } });
        }
      }
      await logOperation({ action: "CREATE", entity: "category", entityId: restored.id, newData: { ...restored, links }, request });
      return NextResponse.json(restored);
    }
  }

  if (log.action === "UPDATE") {
    if (log.entity === "link") {
      const { id: _id, createdAt, updatedAt, ...data } = oldData;
      const restored = await prisma.link.update({ where: { id: log.entityId }, data });
      await logOperation({ action: "UPDATE", entity: "link", entityId: log.entityId, oldData: JSON.parse(log.newData!), newData: restored, request });
      return NextResponse.json(restored);
    }
    if (log.entity === "category") {
      const { id: _id, createdAt, updatedAt, links, ...data } = oldData;
      const restored = await prisma.category.update({ where: { id: log.entityId }, data });
      await logOperation({ action: "UPDATE", entity: "category", entityId: log.entityId, oldData: JSON.parse(log.newData!), newData: restored, request });
      return NextResponse.json(restored);
    }
  }

  return NextResponse.json({ error: "无法恢复" }, { status: 400 });
}
