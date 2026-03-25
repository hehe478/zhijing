import { tongyiApiProvider } from "./api/tongyi";
import { doubaoWebExperimentalProvider } from "./ui/doubao";
import type { Provider } from "./types";

const providersById: Record<string, Provider> = {
  [tongyiApiProvider.id]: tongyiApiProvider,
  [doubaoWebExperimentalProvider.id]: doubaoWebExperimentalProvider
};

export function resolveActiveProvider(env: NodeJS.ProcessEnv): Provider {
  const providerId = env.PRIMARY_PROVIDER || tongyiApiProvider.id;
  return providersById[providerId] ?? tongyiApiProvider;
}

export function listProviders(): Provider[] {
  return Object.values(providersById);
}
