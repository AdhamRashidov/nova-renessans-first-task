import { NextResponse } from "next/server";
import { createLoginSchema } from "@/features/auth/schema.auth";
import { createSession } from "@/features/auth/session";
import { findByCredentials } from "@/features/auth/users.repository";

const loginSchema = createLoginSchema();

export async function POST(request: Request) {
  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ code: "VALIDATION" }, { status: 400 });

  const user = await findByCredentials(parsed.data);
  if (!user) return NextResponse.json({ code: "INVALID_CREDENTIALS" }, { status: 401 });

  await createSession(user);
  return NextResponse.json({ user });
}
