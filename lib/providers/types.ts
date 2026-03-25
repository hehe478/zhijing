export type ProviderKind = "api" | "ui";
export type ExecutionMode = "fixture" | "live";

export type ProviderRunResult = {
  providerId: string;
  providerKind: ProviderKind;
  executionMode: ExecutionMode;
  platform: string;
  responseText: string;
};

export type ProviderRunOptions = {
  env?: NodeJS.ProcessEnv;
};

export type Provider = {
  id: string;
  kind: ProviderKind;
  label: string;
  experimental?: boolean;
  runPrompt: (
    prompt: string,
    options?: ProviderRunOptions
  ) => Promise<ProviderRunResult>;
};
