"use client";

import { useEffect } from "react";
import { markMemberPageVisitedAction } from "@/lib/actions";

export function VisitTracker({ memberId }: { memberId: string }) {
  useEffect(() => {
    void markMemberPageVisitedAction(memberId);
  }, [memberId]);
  return null;
}
