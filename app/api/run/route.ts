import { NextResponse } from "next/server";

import { insertBatchSummary, insertRun } from "@/lib/db";
import { resolveActiveProvider } from "@/lib/providers";
import { runTrackedPrompts } from "@/lib/run-batch";
import demoConfig from "@/prompts/feishu.json";

export const dynamic = "force-dynamic";

export async function POST() {
  const provider = resolveActiveProvider(process.env);

  try {
    const summary = await runTrackedPrompts({
      provider: {
        ...provider,
        runPrompt: (prompt) => provider.runPrompt(prompt, { env: process.env })
      },
      config: demoConfig,
      persistRun: insertRun
    });

    insertBatchSummary({
      batchId: summary.batchId,
      providerId: provider.id,
      providerKind: provider.kind,
      savedRuns: summary.savedRuns,
      failedRuns: summary.failedRuns,
      totalRuns: demoConfig.prompts.length,
      failures: summary.failures
    });

    return NextResponse.json({
      ok: true,
      batchId: summary.batchId,
      providerId: provider.id,
      savedRuns: summary.savedRuns,
      failedRuns: summary.failedRuns,
      failures: summary.failures
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        providerId: provider.id,
        error: error instanceof Error ? error.message : "Unknown run error"
      },
      { status: 500 }
    );
  }
}
