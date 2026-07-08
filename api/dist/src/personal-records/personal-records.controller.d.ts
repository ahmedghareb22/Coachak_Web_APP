import { type AuthenticatedUser } from '../auth/decorators/current-user.decorator';
import { PersonalRecordsService } from '../workouts/personal-records.service';
export declare class PersonalRecordsController {
    private readonly personalRecordsService;
    constructor(personalRecordsService: PersonalRecordsService);
    list(user: AuthenticatedUser, exerciseId?: string): Promise<{
        success: boolean;
        data: {
            items: {
                exerciseId: string;
                exerciseName: string;
                records: {
                    metric: string;
                    value: number;
                    unit: string;
                    achievedAt: string;
                }[];
            }[];
        };
    }>;
}
