import "server-only";
import { scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import users from "@/data/users.json";
import type { LoginValues } from "./schema.auth";
import type { SessionUser } from "./types";

const hash = promisify(scrypt) as (password: string, salt: string, size: number) => Promise<Buffer>;

export async function findByCredentials({ email, password }: LoginValues): Promise<SessionUser | null> {
  const user = users.find((item) => item.email === email.toLowerCase());
  // Hash even for an unknown email, so the response time does not reveal which emails exist.
  const [salt, stored] = (user ?? users[0]).passwordHash.split(":");
  const matches = timingSafeEqual(await hash(password, salt, 64), Buffer.from(stored, "hex"));
  if (!user || !matches) return null;

  return { id: user.id, name: user.name, email: user.email, role: "admin" };
}
