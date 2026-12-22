import { NextResponse } from "next/server";
import { getFamilyStore } from "@/lib/server/familyStore";
import { clearSessionCookie, getServerSession } from "@/lib/server/session";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({
      authenticated: false,
      parentGateUnlocked: false,
      activeChild: null,
    });
  }
  const store = getFamilyStore();
  const activeChildState = session.activeChildId
    ? store.getChildLearningState(session.parentId, session.activeChildId)
    : null;

  return NextResponse.json({
    authenticated: true,
    email: session.email,
    role: session.role,
    mfaVerified: Boolean(session.mfaVerified),
    parentGateUnlocked: Boolean(session.parentGateUnlocked),
    hasParentPin: store.hasParentPin(session.parentId),
    hasConsent: store.hasActiveConsent(session.parentId),
    activeChildId: session.activeChildId ?? null,
    activeChild: activeChildState
      ? {
          id: session.activeChildId,
          nickname: activeChildState.nickname,
          avatar: activeChildState.avatar,
          grade: activeChildState.grade,
        }
      : null,
  });
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}
