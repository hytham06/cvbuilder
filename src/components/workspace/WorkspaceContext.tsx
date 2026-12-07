"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { ProfileRow } from "@/types/database";

export interface WorkspaceContextValue {
  profile: ProfileRow | null;
  userEmail: string | null;
  isPro: boolean;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({
  value,
  children,
}: {
  value: WorkspaceContextValue;
  children: ReactNode;
}) {
  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    return { profile: null, userEmail: null, isPro: false };
  }
  return ctx;
}
