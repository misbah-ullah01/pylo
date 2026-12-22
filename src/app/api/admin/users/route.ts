import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server/adminGuard";
import { adminListAllUsers } from "@/lib/server/userRepository";

export async function GET(req: NextRequest) {
  const guard = await requireAdmin(req);
  if (!guard.ok) return guard.response;

  const users = await adminListAllUsers();
  return NextResponse.json({ users });
}
