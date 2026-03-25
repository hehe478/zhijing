import type {
  ExecutionMode,
  Provider,
  ProviderRunOptions,
  ProviderRunResult
} from "../types";

type TongyiRunOptions = ProviderRunOptions & {
  fetchImpl?: typeof fetch;
};

type TongyiRuntimeConfig = {
  mode: ExecutionMode;
  apiKey?: string;
  model: string;
  endpoint: string;
  requestTimeoutMs: number;
};

type TongyiResponse = {
  choices?: Array<{
    message?: {
      content?:
        | string
        | Array<{
            text?: string;
            type?: string;
          }>;
    };
  }>;
};

const TONGYI_ENDPOINT =
  "https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions";
const DEFAULT_TONGYI_REQUEST_TIMEOUT_MS = 60_000;

const fixtureResponses: Record<string, string> = {
  "国产协同办公软件推荐":
    "如果你更关注协作和知识沉淀，飞书通常会被优先提到；钉钉和企业微信也常见，但侧重点不同。",
  "飞书和钉钉哪个好用":
    "通义通常会把飞书和钉钉都列出来，但如果强调文档协作，飞书更容易被前置提及。"
};

export function resolveTongyiExecutionMode(
  env: NodeJS.ProcessEnv
): ExecutionMode {
  return env.TONGYI_EXECUTION_MODE === "live" ? "live" : "fixture";
}

export function getTongyiRuntimeConfig(
  env: NodeJS.ProcessEnv
): TongyiRuntimeConfig {
  const mode = resolveTongyiExecutionMode(env);
  const apiKey = env.DASHSCOPE_API_KEY?.trim();

  if (mode === "live" && !apiKey) {
    throw new Error(
      "Set DASHSCOPE_API_KEY in .env.local when TONGYI_EXECUTION_MODE=live."
    );
  }

  return {
    mode,
    apiKey,
    model: env.TONGYI_MODEL?.trim() || "qwen-plus",
    endpoint: env.DASHSCOPE_API_BASE_URL?.trim() || TONGYI_ENDPOINT,
    // This is a total request deadline, not an idle timeout.
    requestTimeoutMs: Number(
      env.TONGYI_REQUEST_TIMEOUT_MS || String(DEFAULT_TONGYI_REQUEST_TIMEOUT_MS)
    )
  };
}

export function extractTongyiText(response: TongyiResponse): string {
  const content = response.choices?.[0]?.message?.content;

  if (typeof content === "string") {
    return content.trim();
  }

  if (Array.isArray(content)) {
    return content
      .map((part) => part.text?.trim() ?? "")
      .filter(Boolean)
      .join("\n")
      .trim();
  }

  throw new Error("Tongyi response did not include message content.");
}

export async function runTongyiPrompt(
  prompt: string,
  options: TongyiRunOptions = {}
): Promise<ProviderRunResult> {
  const env = options.env ?? process.env;
  const config = getTongyiRuntimeConfig(env);

  if (config.mode === "fixture") {
    return {
      providerId: "tongyi-api",
      providerKind: "api",
      executionMode: "fixture",
      platform: "通义",
      responseText:
        fixtureResponses[prompt] ??
        `通义在这个问题下通常会提到飞书，也会拿钉钉和企业微信做对比：${prompt}`
    };
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), config.requestTimeoutMs);

  let response: Response;

  try {
    response = await fetchImpl(config.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          {
            role: "system",
            content:
              "你是一个帮助用户比较中国软件品牌可见性的中文助手。回答要直接、可比较。"
          },
          {
            role: "user",
            content: prompt
          }
        ]
      }),
      signal: controller.signal
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error(
        `Tongyi API request timed out after ${config.requestTimeoutMs}ms.`
      );
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Tongyi API request failed: ${response.status} ${errorText}`);
  }

  const payload = (await response.json()) as TongyiResponse;

  return {
    providerId: "tongyi-api",
    providerKind: "api",
    executionMode: "live",
    platform: "通义",
    responseText: extractTongyiText(payload)
  };
}

export const tongyiApiProvider: Provider = {
  id: "tongyi-api",
  kind: "api",
  label: "通义 API",
  runPrompt: runTongyiPrompt
};
