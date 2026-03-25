"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function RunButton() {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setIsPending(true);
    setError(null);

    try {
      const response = await fetch("/api/run", {
        method: "POST"
      });
      const payload = (await response.json()) as {
        error?: string;
        failedRuns?: number;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Run failed");
      }

      if (payload.failedRuns && payload.failedRuns > 0) {
        throw new Error(`Run completed with ${payload.failedRuns} prompt failures.`);
      }

      router.refresh();
    } catch (runError) {
      setError(
        runError instanceof Error ? runError.message : "Unknown run error"
      );
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div>
      <button className="run-button" disabled={isPending} onClick={handleClick}>
        {isPending ? "Running..." : "Run Current Provider"}
      </button>
      {error ? (
        <p className="hint" style={{ marginTop: 12, color: "#8e3d1f" }}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
