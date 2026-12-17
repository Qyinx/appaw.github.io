'use client';

import React, { createContext, useContext } from 'react';
import type { GradingOpsUser } from '@/lib/grading/admin-api';

const OpsMeContext = createContext<GradingOpsUser | null>(null);

export function OpsMeProvider({
  me,
  children,
}: {
  me: GradingOpsUser | null;
  children: React.ReactNode;
}) {
  return <OpsMeContext.Provider value={me}>{children}</OpsMeContext.Provider>;
}

/** Shell already loads /auth/me — pages reuse it instead of a second fetch. */
export function useOpsMe(): GradingOpsUser | null {
  return useContext(OpsMeContext);
}
