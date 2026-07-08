import { PrismaService } from '../database/prisma.service';
import { type DashboardSummary } from './schemas/dashboard-summary.schema';
export declare class DashboardService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getSummary(userId: string): Promise<DashboardSummary>;
}
