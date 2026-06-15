/** Supported Ollama model names — pull with `ollama pull <name>`. */
export const SUPPORTED_MODELS = {
  'phi4-mini': 'phi4-mini',
  'GLM-OCR': 'GLM-OCR',
} as const;

export type SupportedModelKey = keyof typeof SUPPORTED_MODELS;

export const DEFAULT_MODEL_KEY: SupportedModelKey = 'phi4-mini';

export const OLLAMA_MODELS = Object.values(SUPPORTED_MODELS);

export function getActiveModelName(): string {
  const envModel = process.env.AI_MODEL?.trim();

  if (envModel && envModel in SUPPORTED_MODELS) {
    return SUPPORTED_MODELS[envModel as SupportedModelKey];
  }

  if (envModel) {
    console.warn(
      `[model-router] Unknown AI_MODEL "${envModel}", falling back to ${DEFAULT_MODEL_KEY}.`
    );
  }

  return SUPPORTED_MODELS[DEFAULT_MODEL_KEY];
}

export function getOllamaModelId(modelName?: string): string {
  return `ollama/${modelName ?? getActiveModelName()}`;
}

export function getOllamaServerAddress(): string {
  return process.env.OLLAMA_SERVER_URL ?? 'http://127.0.0.1:11434';
}
