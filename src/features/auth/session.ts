import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { z } from "zod";
import { getEnv } from "@/config/env";
import type { SessionUser } from "./types";

export const SESSION_COOKIE = "session";
const MAX_AGE = 60 * 60 * 24 * 7;

const claimsSchema = z.object({
  sub: z.string(),
  name: z.string(),
  email: z.string(),
  role: z.literal("admin"),
});

const getKey = () => new TextEncoder().encode(getEnv().AUTH_SECRET);

/** Returns the user only if the signature, the expiry and the claims are all valid. */
export async function verifyToken(token: string | undefined): Promise<SessionUser | null> {
  if (!token) return null;
  const key = getKey();
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    const { sub, ...claims } = claimsSchema.parse(payload);
    return { id: sub, ...claims };
  } catch {
    return null;
  }
}

export async function createSession({ id, ...claims }: SessionUser) {
  const token = await new SignJWT({ ...claims })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(id)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(getKey());

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export const getSession = async () => verifyToken((await cookies()).get(SESSION_COOKIE)?.value);

export const deleteSession = async () => (await cookies()).delete(SESSION_COOKIE);
