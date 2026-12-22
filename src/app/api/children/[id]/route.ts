import { NextRequest, NextResponse } from "next/server";
import { getFamilyStore } from "@/lib/server/familyStore";
import { attachSessionCookie, getServerSession } from "@/lib/server/session";

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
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
        error: "Parent re-authentication is required to delete a child profile.",
      },
      { status: 403 },
    );
  }

  const { id } = await context.params;
  const store = getFamilyStore();
  const result = store.deleteChild(session.parentId, id);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status },
    );
  }

  const res = NextResponse.json({ ok: true, deletedChildId: id });
  if (session.activeChildId === id) {
    attachSessionCookie(res, { ...session, activeChildId: null });
  }
  return res;
}
