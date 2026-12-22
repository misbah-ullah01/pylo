import { NextResponse } from "next/server";
import { getFamilyStore } from "@/lib/server/familyStore";
import { getServerSession } from "@/lib/server/session";

export async function GET() {
  const session = await getServerSession();
  if (!session || session.role !== "admin" || !session.mfaVerified) {
    return NextResponse.json(
      { error: "Admin MFA verification required." },
      { status: 403 },
    );
  }
  const store = getFamilyStore();
  const logs = store.getAuditLogsForAdmin(session.parentId);
  return NextResponse.json({ logs: logs ?? [] });
}
