import { NextResponse } from "next/server";
import { getFamilyStore } from "@/lib/server/familyStore";
import { getServerSession } from "@/lib/server/session";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { error: "Parent sign-in required." },
      { status: 401 },
    );
  }
  if (!session.parentGateUnlocked) {
    return NextResponse.json(
      {
        code: "PARENT_REAUTH_REQUIRED",
        error: "Parent re-authentication is required to export family data.",
      },
      { status: 403 },
    );
  }

  const store = getFamilyStore();
  const payload = store.exportFamilyData(session.parentId);
  if (!payload) {
    return NextResponse.json(
      { error: "Family account not found." },
      { status: 404 },
    );
  }
  return NextResponse.json(payload);
}
