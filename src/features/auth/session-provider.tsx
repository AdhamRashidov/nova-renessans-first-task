"use client";

import { createContext, use, type ReactNode } from "react";
import type { SessionUser } from "./types";

const SessionContext = createContext<SessionUser | null>(null);

export function SessionProvider({ user, children }: { user: SessionUser; children: ReactNode }) {
  return <SessionContext value={user}>{children}</SessionContext>;
}

export function useSession(): SessionUser {
  const user = use(SessionContext);
  if (!user) throw new Error("useSession must be used within <SessionProvider>");
  return user;
}
