import { Inject, Injectable } from '@nestjs/common';
import { GoogleGenerativeAI, Schema } from '@google/generative-ai';
import type { AiConfig } from '../../../config/ai.config';
import { AI_CONFIG_KEY } from '../../../config/ai.config';
import {
  ModelProvider,
  StructuredRequest,
  StructuredResponse,
} from '../model-provider.interface';

@Injectable()
export class GeminiProvider implements ModelProvider {
  readonly name = 'gemini';
  private readonly client: GoogleGenerativeAI;

  constructor(@Inject(AI_CONFIG_KEY) private readonly config: AiConfig) {
    this.client = new GoogleGenerativeAI(config.geminiApiKey);
  }

  async generateStructured(
    req: StructuredRequest<unknown>,
  ): Promise<StructuredResponse> {
    try {
      const model = this.client.getGenerativeModel({
        model: this.config.modelName,
        generationConfig: {
          temperature:
            req.generation?.temperature ?? this.config.generation.temperature,
          maxOutputTokens:
            req.generation?.maxOutputTokens ??
            this.config.generation.maxOutputTokens,
          responseMimeType: 'application/json',
          responseSchema: req.jsonSchema as Schema,
        },
      });

      const result = await model.generateContent({
        contents: [
          {
            role: 'user',
            parts: [{ text: `${req.systemPrompt}\n\n${req.userPrompt}` }],
          },
        ],
      });

      const text = result.response.text();
      const raw = JSON.parse(text) as unknown;
      const usage = result.response.usageMetadata;

      return {
        raw,
        usage: {
          inputTokens: usage?.promptTokenCount,
          outputTokens: usage?.candidatesTokenCount,
        },
        model: this.config.modelName,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (message.includes('429') || message.toLowerCase().includes('rate')) {
        throw new Error('MODEL_RATE_LIMITED');
      }
      if (message.toLowerCase().includes('timeout')) {
        throw new Error('MODEL_TIMEOUT');
      }
      throw new Error('MODEL_UNAVAILABLE');
    }
  }

  async embed(text: string): Promise<number[]> {
    try {
      const model = this.client.getGenerativeModel({
        model: this.config.embeddingModel,
      });
      const result = await model.embedContent(text);
      const values = result.embedding.values;
      if (values.length !== 768) {
        throw new Error('MODEL_UNAVAILABLE');
      }
      return values;
    } catch {
      throw new Error('MODEL_UNAVAILABLE');
    }
  }
}
