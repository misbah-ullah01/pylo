import { NextResponse } from "next/server";
import { getFamilyStore } from "@/lib/server/familyStore";
import { clearSessionCookie, getServerSession } from "@/lib/server/session";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ authenticated: false });
  }
  const store = getFamilyStore();
  return NextResponse.json({
    authenticated: true,
    email: session.email,
    role: session.role,
    mfaVerified: Boolean(session.mfaVerified),
    hasConsent: store.hasActiveConsent(session.parentId),
    activeChildId: session.activeChildId ?? null,
  });
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}
