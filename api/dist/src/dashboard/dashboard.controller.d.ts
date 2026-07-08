import { type AuthenticatedUser } from '../auth/decorators/current-user.decorator';
import { DashboardService } from './dashboard.service';
export declare class DashboardController {
    private readonly dashboardService;
    constructor(dashboardService: DashboardService);
    getSummary(user: AuthenticatedUser): Promise<{
        success: boolean;
        data: {
            greeting: {
                name: string | null;
                partOfDay: "morning" | "afternoon" | "evening";
            };
            calories: {
                current: number;
                target: number | null;
                unit: string;
                known: boolean;
            };
            protein: {
                current: number;
                target: number | null;
                unit: string;
                known: boolean;
            };
            workouts: {
                completedToday: number;
                completedThisWeek: number;
                weeklyTarget: number;
                known: boolean;
            };
            recovery: {
                latestScore: number | null;
                trend: "flat" | "up" | "down" | null;
                known: boolean;
            };
            weeklyGoal: {
                current: number;
                target: number | null;
                unit: string;
                known: boolean;
            };
            streak: {
                currentDays: number;
                known: boolean;
            };
            generatedAt: string;
        };
    }>;
}
