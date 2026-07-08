import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

export interface AiRequestLogEntry {
  userId?: string;
  requestType: string;
  modelProvider: string;
  modelName: string;
  promptVersion: string;
  latencyMs: number;
  outcome: 'success' | 'repaired' | 'error';
  errorCode?: string;
  inputTokens?: number;
  outputTokens?: number;
  estimatedCost?: number;
}

@Injectable()
export class AiRequestLogService {
  constructor(private readonly prisma: PrismaService) {}

  async logAiRequest(entry: AiRequestLogEntry): Promise<void> {
    await this.prisma.aiRequestLog.create({
      data: {
        userId: entry.userId ?? null,
        requestType: entry.requestType,
        modelProvider: entry.modelProvider,
        modelName: entry.modelName,
        promptVersion: entry.promptVersion,
        latencyMs: entry.latencyMs,
        outcome: entry.outcome,
        errorCode: entry.errorCode ?? null,
        inputTokens: entry.inputTokens ?? null,
        outputTokens: entry.outputTokens ?? null,
        estimatedCost: entry.estimatedCost ?? null,
      },
    });
  }
}
