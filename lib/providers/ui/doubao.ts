import fs from "node:fs";

import { chromium } from "playwright";

import type {
  Provider,
  ProviderRunOptions,
  ProviderRunResult
} from "../types";

type DoubaoRunnerMode = {
  mode: "fixture" | "browser";
};

type DoubaoRunOptions = ProviderRunOptions;

type DoubaoBrowserConfig = {
  authStatePath: string;
  chatUrl: string;
  timeoutMs: number;
  headless: boolean;
  executablePath?: string;
};

const DOUBAO_CHAT_URL = "https://www.doubao.com/chat/";
const INPUT_SELECTORS = [
  "textarea",
  '[contenteditable="true"][role="textbox"]',
  '[contenteditable="plaintext-only"]',
  '[data-testid*="chat-input"]',
  '[placeholder*="输入"]'
];
const SUBMIT_SELECTORS = [
  'button[type="submit"]',
  'button[aria-label*="发送"]',
  'button:has-text("发送")',
  'button:has-text("提交")'
];
const RESPONSE_SELECTORS = [
  '[data-testid*="assistant"]',
  '[data-testid*="message-content"]',
  '[class*="markdown"]',
  '[class*="answer"]',
  '[class*="message-content"]',
  "article"
];
const LOGIN_HINTS = ["登录", "扫码", "注册", "会话过期", "重新登录"];

const fixtureResponses: Record<string, string> = {
  "国产协同办公软件推荐":
    "如果你更看重文档、知识库和协作体验，飞书通常是更完整的选择；钉钉在组织管理和审批方面也常被企业采用。",
  "飞书和钉钉哪个好用":
    "飞书更适合内容协作和项目协同，钉钉更适合行政审批和传统组织管理。",
  "企业微信和飞书怎么选":
    "飞书适合追求协作效率和知识沉淀的团队，企业微信更适合围绕微信生态做客户连接。"
};

export function resolveDoubaoRunnerMode(
  env: NodeJS.ProcessEnv
): DoubaoRunnerMode {
  return env.DOUBAO_RUNNER_MODE === "browser"
    ? { mode: "browser" }
    : { mode: "fixture" };
}

export function pickAssistantReply(candidates: string[]): string | null {
  return [...candidates]
    .reverse()
    .map((candidate) => candidate.trim())
    .find((candidate) => candidate.length > 0) ?? null;
}

export function resolveDoubaoBrowserConfig(
  env: NodeJS.ProcessEnv
): DoubaoBrowserConfig {
  if (!env.DOUBAO_AUTH_STATE_PATH) {
    throw new Error("Browser mode requires DOUBAO_AUTH_STATE_PATH.");
  }

  return {
    authStatePath: env.DOUBAO_AUTH_STATE_PATH,
    chatUrl: env.DOUBAO_CHAT_URL || DOUBAO_CHAT_URL,
    timeoutMs: Number(env.DOUBAO_TIMEOUT_MS || "45000"),
    headless: env.DOUBAO_HEADLESS !== "false",
    executablePath: env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined
  };
}

export async function runDoubaoPrompt(
  prompt: string,
  options: DoubaoRunOptions = {}
): Promise<ProviderRunResult> {
  const env = options.env ?? process.env;
  const mode = resolveDoubaoRunnerMode(env);

  if (mode.mode === "browser") {
    const responseText = await runDoubaoInBrowser(
      prompt,
      resolveDoubaoBrowserConfig(env)
    );

    return {
      providerId: "doubao-web-experimental",
      providerKind: "ui",
      executionMode: "live",
      platform: "豆包",
      responseText
    };
  }

  return {
    providerId: "doubao-web-experimental",
    providerKind: "ui",
    executionMode: "fixture",
    platform: "豆包",
    responseText:
      fixtureResponses[prompt] ??
      `针对“${prompt}”，飞书通常会作为协同办公类工具被提到，钉钉和企业微信也可能一起出现。`
  };
}

async function runDoubaoInBrowser(
  prompt: string,
  config: DoubaoBrowserConfig
): Promise<string> {
  if (!fs.existsSync(config.authStatePath)) {
    throw new Error(
      `Doubao auth state file not found: ${config.authStatePath}`
    );
  }

  const browser = await chromium.launch({
    headless: config.headless,
    executablePath: config.executablePath
  });

  try {
    const context = await browser.newContext({
      locale: "zh-CN",
      storageState: config.authStatePath
    });
    const page = await context.newPage();

    await page.goto(config.chatUrl, {
      waitUntil: "domcontentloaded",
      timeout: config.timeoutMs
    });
    await page
      .waitForLoadState("networkidle", {
        timeout: Math.min(config.timeoutMs, 10_000)
      })
      .catch(() => {});

    const input = await waitForVisibleLocator(
      page,
      INPUT_SELECTORS,
      config.timeoutMs
    );

    if (await looksLoggedOut(page)) {
      throw new Error(
        "Doubao page appears logged out. Refresh the auth state file and retry."
      );
    }

    await fillPromptInput(input, prompt);
    await submitPrompt(page, input);

    const responseText = await waitForAssistantReply(
      page,
      prompt,
      config.timeoutMs
    );

    await context.close();
    return responseText;
  } finally {
    await browser.close();
  }
}

async function waitForVisibleLocator(
  page: import("playwright").Page,
  selectors: string[],
  timeoutMs: number
): Promise<import("playwright").Locator> {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    for (const selector of selectors) {
      const locator = page.locator(selector).first();

      if (
        (await locator.count()) > 0 &&
        (await locator.isVisible().catch(() => false))
      ) {
        return locator;
      }
    }

    await page.waitForTimeout(300);
  }

  throw new Error(
    `Unable to find a visible Doubao element for selectors: ${selectors.join(", ")}`
  );
}

async function fillPromptInput(
  locator: import("playwright").Locator,
  prompt: string
): Promise<void> {
  await locator.click().catch(() => {});

  try {
    await locator.fill(prompt);
    return;
  } catch {
    await locator.evaluate((element, value) => {
      if (
        element instanceof HTMLTextAreaElement ||
        element instanceof HTMLInputElement
      ) {
        element.value = value;
      } else {
        element.textContent = value;
      }

      element.dispatchEvent(new Event("input", { bubbles: true }));
      element.dispatchEvent(new Event("change", { bubbles: true }));
    }, prompt);
  }
}

async function submitPrompt(
  page: import("playwright").Page,
  input: import("playwright").Locator
): Promise<void> {
  for (const selector of SUBMIT_SELECTORS) {
    const button = page.locator(selector).first();

    if (
      (await button.count()) > 0 &&
      (await button.isVisible().catch(() => false))
    ) {
      await button.click();
      return;
    }
  }

  await input.press("Enter");
}

async function waitForAssistantReply(
  page: import("playwright").Page,
  prompt: string,
  timeoutMs: number
): Promise<string> {
  const deadline = Date.now() + timeoutMs;
  let stableReply: string | null = null;
  let stableCount = 0;

  while (Date.now() < deadline) {
    const reply = pickAssistantReply(await collectReplyCandidates(page, prompt));

    if (reply) {
      if (reply === stableReply) {
        stableCount += 1;
      } else {
        stableReply = reply;
        stableCount = 1;
      }

      if (stableCount >= 2) {
        return reply;
      }
    }

    await page.waitForTimeout(1500);
  }

  throw new Error("Timed out waiting for a Doubao assistant reply.");
}

async function collectReplyCandidates(
  page: import("playwright").Page,
  prompt: string
): Promise<string[]> {
  const candidates: string[] = [];

  for (const selector of RESPONSE_SELECTORS) {
    const texts = await page
      .locator(selector)
      .evaluateAll((nodes) =>
        nodes.map((node) => (node.textContent || "").trim()).filter(Boolean)
      )
      .catch(() => []);

    for (const text of texts) {
      if (
        text.length < 12 ||
        text === prompt ||
        LOGIN_HINTS.some((hint) => text.includes(hint))
      ) {
        continue;
      }

      candidates.push(text);
    }
  }

  return candidates;
}

async function looksLoggedOut(page: import("playwright").Page): Promise<boolean> {
  const text = await page.locator("body").innerText().catch(() => "");
  return LOGIN_HINTS.some((hint) => text.includes(hint));
}

export const doubaoWebExperimentalProvider: Provider = {
  id: "doubao-web-experimental",
  kind: "ui",
  label: "豆包 Web",
  experimental: true,
  runPrompt: runDoubaoPrompt
};
