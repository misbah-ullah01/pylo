import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireParent } from "@/lib/server/parentGuard";
import { parentResetChildPassword } from "@/lib/server/userRepository";

const resetSchema = z.object({
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters.")
    .max(128, "New password must be 128 characters or fewer."),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const guard = await requireParent(req);
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  if (!id || id.length > 64) {
    return NextResponse.json({ error: "Invalid child ID." }, { status: 400 });
  }

  const body = await req.json().catch(() => null);
  const parsed = resetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid password." },
      { status: 400 },
    );
  }

  const result = await parentResetChildPassword(
    guard.parentUser.id,
    id,
    parsed.data.newPassword,
  );
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status },
    );
  }

  return NextResponse.json({ ok: true });
}
