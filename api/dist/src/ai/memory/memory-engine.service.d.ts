import { PrismaService } from '../../database/prisma.service';
import { ContextEngineService } from '../context/context-engine.service';
import { ModelRouterService } from '../model-router/model-router.service';
import { MemoryItem } from '../schemas/context.schema';
export declare class MemoryEngineService {
    private readonly prisma;
    private readonly modelRouter;
    private readonly contextEngine;
    constructor(prisma: PrismaService, modelRouter: ModelRouterService, contextEngine: ContextEngineService);
    storeMemory(userId: string, summary: string): Promise<void>;
    retrieveRelevant(userId: string, situation: string, k?: number): Promise<MemoryItem[]>;
    deleteAllForUser(userId: string): Promise<number>;
}
