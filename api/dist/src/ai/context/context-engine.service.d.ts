import { PrismaService } from '../../database/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { ContextObject, LanguagePreference, MemoryItem } from '../schemas/context.schema';
export declare class ContextEngineService {
    private readonly prisma;
    private readonly redis;
    constructor(prisma: PrismaService, redis: RedisService);
    assembleContext(userId: string, languagePreference?: LanguagePreference, memory?: MemoryItem[]): Promise<ContextObject>;
    invalidate(userId: string): Promise<void>;
}
