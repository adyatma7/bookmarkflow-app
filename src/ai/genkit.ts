import { genkit } from 'genkit';
import { ollama } from 'genkitx-ollama';
import {
  getActiveModelName,
  getOllamaModelId,
  getOllamaServerAddress,
  OLLAMA_MODELS,
} from './model-router';

export const ai = genkit({
  plugins: [
    ollama({
      models: OLLAMA_MODELS.map((name) => ({
        name,
        type: 'generate',
      })),
      serverAddress: getOllamaServerAddress(),
    }),
  ],
  model: getOllamaModelId(getActiveModelName()),
});
