import { z } from "zod";

type Translate = (key: "emailInvalid" | "passwordRequired") => string;

/** Shared by the form (translated messages) and the API route (keys are enough). */
export const createLoginSchema = (t: Translate = (key) => key) =>
  z.object({
    email: z.email(t("emailInvalid")),
    password: z.string().min(1, t("passwordRequired")).max(128),
  });

export type LoginValues = z.infer<ReturnType<typeof createLoginSchema>>;
