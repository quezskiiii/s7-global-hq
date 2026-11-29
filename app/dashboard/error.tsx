"use client";

import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/states";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="grid gap-4">
      <ErrorState
        message={`The dashboard hit a problem: ${error.message || "unknown error"}`}
      />
      <Button onClick={reset} className="w-fit">
        Try again
      </Button>
    </div>
  );
}
