import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { ContextEngineService } from '../context/context-engine.service';
import { ModelRouterService } from '../model-router/model-router.service';
import { vectorToPgLiteral } from '../model-router/stub.util';
import { MemoryItem, MemoryItemSchema } from '../schemas/context.schema';

@Injectable()
export class MemoryEngineService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly modelRouter: ModelRouterService,
    private readonly contextEngine: ContextEngineService,
  ) {}

  async storeMemory(userId: string, summary: string): Promise<void> {
    const embedding = await this.modelRouter.embed(summary);
    const vectorLiteral = vectorToPgLiteral(embedding);

    await this.prisma.$executeRaw(
      Prisma.sql`INSERT INTO ai_memory (id, user_id, summary, embedding, created_at)
        VALUES (gen_random_uuid(), ${userId}::uuid, ${summary}, ${Prisma.raw(`${vectorLiteral}::vector`)}, now())`,
    );

    await this.contextEngine.invalidate(userId);
  }

  async retrieveRelevant(
    userId: string,
    situation: string,
    k = 5,
  ): Promise<MemoryItem[]> {
    const embedding = await this.modelRouter.embed(situation);
    const vectorLiteral = vectorToPgLiteral(embedding);

    const rows = await this.prisma.$queryRaw<
      Array<{
        id: string;
        summary: string;
        created_at: Date;
        relevance_score: number;
      }>
    >(
      Prisma.sql`SELECT id, summary, created_at,
        1 - (embedding <=> ${Prisma.raw(`${vectorLiteral}::vector`)}) AS relevance_score
        FROM ai_memory
        WHERE user_id = ${userId}::uuid
        ORDER BY embedding <=> ${Prisma.raw(`${vectorLiteral}::vector`)}
        LIMIT ${k}`,
    );

    return rows.map((row) =>
      MemoryItemSchema.parse({
        id: row.id,
        summary: row.summary,
        relevanceScore: Math.min(1, Math.max(0, Number(row.relevance_score))),
        createdAt: row.created_at.toISOString(),
      }),
    );
  }

  async deleteAllForUser(userId: string): Promise<number> {
    const result = await this.prisma.aiMemory.deleteMany({ where: { userId } });
    await this.contextEngine.invalidate(userId);
    return result.count;
  }
}
