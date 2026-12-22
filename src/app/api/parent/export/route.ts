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
  const store = getFamilyStore();
  const payload = store.exportFamilyData(session.parentId);
  if (!payload) {
    return NextResponse.json({ error: "Family account not found." }, { status: 404 });
  }
  return NextResponse.json(payload);
}
