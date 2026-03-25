import { analyzeResponse } from "./analyze";
import type { Provider } from "./providers/types";

type DemoConfig = {
  trackedBrand: string;
  aliases: string[];
  competitors: string[];
  prompts: string[];
};

type PersistRunInput = {
  batchId: string;
  providerId: string;
  providerKind: "api" | "ui";
  executionMode: "fixture" | "live";
  platform: string;
  prompt: string;
  trackedBrandMentioned: boolean;
  firstMention: string | null;
  detectedBrands: string[];
  responseText: string;
};

type RunTrackedPromptsInput = {
  provider: Provider;
  config: DemoConfig;
  persistRun: (input: PersistRunInput) => void;
};

export async function runTrackedPrompts(input: RunTrackedPromptsInput) {
  const batchId = createBatchId();
  const failures: Array<{ prompt: string; message: string }> = [];
  let savedRuns = 0;
  const concurrency = 2;
  let nextIndex = 0;

  await Promise.all(
    Array.from({ length: Math.min(concurrency, input.config.prompts.length) }, () =>
      runNextPrompt()
    )
  );

  async function runNextPrompt(): Promise<void> {
    const prompt = input.config.prompts[nextIndex];
    nextIndex += 1;

    if (!prompt) {
      return;
    }

    try {
      const result = await input.provider.runPrompt(prompt);
      const analysis = analyzeResponse({
        text: result.responseText,
        trackedBrand: input.config.trackedBrand,
        aliases: input.config.aliases,
        competitors: input.config.competitors
      });

      input.persistRun({
        batchId,
        providerId: result.providerId,
        providerKind: result.providerKind,
        executionMode: result.executionMode,
        platform: result.platform,
        prompt,
        trackedBrandMentioned: analysis.trackedBrandMentioned,
        firstMention: analysis.firstMention,
        detectedBrands: analysis.detectedBrands,
        responseText: result.responseText
      });
      savedRuns += 1;
    } catch (error) {
      failures.push({
        prompt,
        message: error instanceof Error ? error.message : "Unknown run error"
      });
    }

    await runNextPrompt();
  }

  return {
    batchId,
    savedRuns,
    failedRuns: failures.length,
    failures
  };
}

function createBatchId(): string {
  return `batch_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
