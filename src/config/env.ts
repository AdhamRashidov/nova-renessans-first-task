import "server-only";
import { z } from "zod";

const envSchema = z.object({
  AUTH_SECRET: z.string().min(32, "AUTH_SECRET must be at least 32 characters long"),
});

/** Validated on first use, so a missing variable fails loudly at runtime, not during the build. */
export const getEnv = () => envSchema.parse(process.env);
