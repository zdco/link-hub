import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "./auth";

export async function requireAdmin(request: NextRequest): Promise<NextResponse | null> {
  const token = request.cookies.get("token")?.value;
  if (!token || !(await verifyToken(token))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}
