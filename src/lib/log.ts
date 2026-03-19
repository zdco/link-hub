import { prisma } from "@/lib/db";
import { NextRequest } from "next/server";

export async function logOperation({
  action,
  entity,
  entityId,
  oldData,
  newData,
  request,
}: {
  action: "CREATE" | "UPDATE" | "DELETE";
  entity: "link" | "category";
  entityId: number;
  oldData?: unknown;
  newData?: unknown;
  request: NextRequest;
}) {
  const forwarded = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  const ip = forwarded?.split(",")[0]?.trim() || realIp || "";

  await prisma.operationLog.create({
    data: {
      action,
      entity,
      entityId,
      oldData: oldData ? JSON.stringify(oldData) : null,
      newData: newData ? JSON.stringify(newData) : null,
      ip,
    },
  });
}
