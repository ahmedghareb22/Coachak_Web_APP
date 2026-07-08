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
export declare class AiRequestLogService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    logAiRequest(entry: AiRequestLogEntry): Promise<void>;
}
