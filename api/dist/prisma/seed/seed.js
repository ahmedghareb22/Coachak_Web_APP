"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const adapter_pg_1 = require("@prisma/adapter-pg");
const argon2 = __importStar(require("argon2"));
require("dotenv/config");
const prisma = new client_1.PrismaClient({
    adapter: new adapter_pg_1.PrismaPg({ connectionString: process.env.DATABASE_URL }),
});
const DEMO_PASSWORD = 'CoachakDemo123!';
const EXERCISE_CATALOG = [
    {
        name: 'Squat',
        nameAr: 'قرفصاء',
        category: 'strength',
        muscleGroup: 'legs',
        targetedMuscles: ['quads', 'glutes'],
        difficulty: 'intermediate',
        instructions: 'Stand with feet shoulder-width apart, break at hips and knees, keep chest up.',
        instructionsAr: 'قف بقدمين بعرض الكتفين، انزل بالورك والركبتين مع إبقاء الصدر مرفوعاً.',
        commonMistakes: 'Knees caving inward, heels lifting off the floor.',
        commonMistakesAr: 'انحراف الركبتين للداخل، رفع الكعب عن الأرض.',
        equipment: ['barbell'],
    },
    {
        name: 'Bench Press',
        nameAr: 'ضغط الصدر',
        category: 'strength',
        muscleGroup: 'chest',
        targetedMuscles: ['chest', 'triceps'],
        difficulty: 'intermediate',
        instructions: 'Lie on bench, lower bar to mid-chest, press up with control.',
        instructionsAr: 'استلق على المقعد، أنزل البار إلى منتصف الصدر، ادفع للأعلى بتحكم.',
        commonMistakes: 'Flaring elbows excessively, bouncing bar off chest.',
        commonMistakesAr: 'فتح المرفقين أكثر من اللازم، ارتداد البار عن الصدر.',
        equipment: ['barbell'],
    },
    {
        name: 'Deadlift',
        nameAr: 'رفعة ميتة',
        category: 'strength',
        muscleGroup: 'back',
        targetedMuscles: ['hamstrings', 'glutes', 'back'],
        difficulty: 'advanced',
        instructions: 'Hinge at hips, neutral spine, drive through the floor.',
        instructionsAr: 'انحنِ من الورك، حافظ على استقامة الظهر، ادفع الأرض.',
        equipment: ['barbell'],
    },
    {
        name: 'Overhead Press',
        nameAr: 'ضغط كتف',
        category: 'strength',
        muscleGroup: 'shoulders',
        targetedMuscles: ['shoulders', 'triceps'],
        difficulty: 'intermediate',
        equipment: ['barbell'],
    },
    {
        name: 'Pull-up',
        nameAr: 'عقلة',
        category: 'strength',
        muscleGroup: 'back',
        targetedMuscles: ['lats', 'biceps'],
        difficulty: 'intermediate',
        equipment: [],
    },
    {
        name: 'Push-up',
        nameAr: 'تمرين ضغط',
        category: 'strength',
        muscleGroup: 'chest',
        targetedMuscles: ['chest', 'core'],
        difficulty: 'beginner',
        equipment: [],
    },
    {
        name: 'Lunge',
        nameAr: 'اندفاع',
        category: 'strength',
        muscleGroup: 'legs',
        targetedMuscles: ['quads', 'glutes'],
        difficulty: 'beginner',
        equipment: ['dumbbells'],
    },
    {
        name: 'Romanian Deadlift',
        nameAr: 'رفعة ميتة رومانية',
        category: 'strength',
        muscleGroup: 'legs',
        targetedMuscles: ['hamstrings', 'glutes'],
        difficulty: 'intermediate',
        equipment: ['barbell', 'dumbbells'],
    },
    {
        name: 'Lat Pulldown',
        nameAr: 'سحب علوي',
        category: 'strength',
        muscleGroup: 'back',
        targetedMuscles: ['lats'],
        difficulty: 'beginner',
        equipment: ['dumbbells'],
    },
    {
        name: 'Dumbbell Row',
        nameAr: 'سحب دمبل',
        category: 'strength',
        muscleGroup: 'back',
        targetedMuscles: ['lats', 'rhomboids'],
        difficulty: 'beginner',
        equipment: ['dumbbells'],
    },
    {
        name: 'Leg Press',
        nameAr: 'ضغط رجل',
        category: 'strength',
        muscleGroup: 'legs',
        targetedMuscles: ['quads', 'glutes'],
        difficulty: 'beginner',
        equipment: ['dumbbells'],
    },
    {
        name: 'Plank',
        nameAr: 'بلانك',
        category: 'mobility',
        muscleGroup: 'core',
        targetedMuscles: ['core'],
        difficulty: 'beginner',
        equipment: [],
    },
    {
        name: 'Biceps Curl',
        nameAr: 'ثني ذراع',
        category: 'strength',
        muscleGroup: 'arms',
        targetedMuscles: ['biceps'],
        difficulty: 'beginner',
        equipment: ['dumbbells'],
    },
    {
        name: 'Tricep Extension',
        nameAr: 'تمديد трисeps',
        category: 'strength',
        muscleGroup: 'arms',
        targetedMuscles: ['triceps'],
        difficulty: 'beginner',
        equipment: ['dumbbells'],
    },
    {
        name: 'Shoulder Raise',
        nameAr: 'رفع جانبي',
        category: 'strength',
        muscleGroup: 'shoulders',
        targetedMuscles: ['shoulders'],
        difficulty: 'beginner',
        equipment: ['dumbbells'],
    },
    {
        name: 'Calf Raise',
        nameAr: 'رفع سمانة',
        category: 'strength',
        muscleGroup: 'legs',
        targetedMuscles: ['calves'],
        difficulty: 'beginner',
        equipment: ['dumbbells'],
    },
    {
        name: 'Hip Thrust',
        nameAr: 'دفع الورك',
        category: 'strength',
        muscleGroup: 'legs',
        targetedMuscles: ['glutes'],
        difficulty: 'intermediate',
        equipment: ['barbell'],
    },
    {
        name: 'Face Pull',
        nameAr: 'سحب وجه',
        category: 'strength',
        muscleGroup: 'shoulders',
        targetedMuscles: ['rear delts'],
        difficulty: 'beginner',
        equipment: ['dumbbells'],
    },
    {
        name: 'Jump Rope',
        nameAr: 'نط الحبل',
        category: 'cardio',
        muscleGroup: 'full body',
        targetedMuscles: ['calves', 'core'],
        difficulty: 'beginner',
        equipment: [],
    },
    {
        name: 'Burpee',
        nameAr: 'بربي',
        category: 'cardio',
        muscleGroup: 'full body',
        targetedMuscles: ['full body'],
        difficulty: 'intermediate',
        equipment: [],
    },
    {
        name: 'Mountain Climber',
        nameAr: 'تسلق جبل',
        category: 'cardio',
        muscleGroup: 'core',
        targetedMuscles: ['core', 'shoulders'],
        difficulty: 'beginner',
        equipment: [],
    },
    {
        name: 'Goblet Squat',
        nameAr: 'قرفصاء كوب',
        category: 'strength',
        muscleGroup: 'legs',
        targetedMuscles: ['quads', 'glutes'],
        difficulty: 'beginner',
        equipment: ['dumbbells'],
    },
    {
        name: 'Jumping Jacks',
        nameAr: 'قفزات جانبية',
        category: 'cardio',
        muscleGroup: 'full body',
        targetedMuscles: ['full body'],
        difficulty: 'beginner',
        equipment: [],
    },
];
async function main() {
    await prisma.aiRequestLog.deleteMany();
    await prisma.aiMemory.deleteMany();
    await prisma.aiConversation.deleteMany();
    await prisma.formAnalysisError.deleteMany();
    await prisma.formAnalysisSession.deleteMany();
    await prisma.personalRecord.deleteMany();
    await prisma.favoriteExercise.deleteMany();
    await prisma.weeklyScheduleEntry.deleteMany();
    await prisma.workoutTemplateItem.deleteMany();
    await prisma.workoutTemplate.deleteMany();
    await prisma.workoutSet.deleteMany();
    await prisma.workout.deleteMany();
    await prisma.nutritionLog.deleteMany();
    await prisma.recoveryScore.deleteMany();
    await prisma.habit.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.authToken.deleteMany();
    await prisma.session.deleteMany();
    await prisma.socialIdentity.deleteMany();
    await prisma.exercise.deleteMany();
    await prisma.user.deleteMany();
    const passwordHash = await argon2.hash(DEMO_PASSWORD, { type: argon2.argon2id });
    const richUser = await prisma.user.create({
        data: {
            email: 'rich@coachak.test',
            fullName: 'Ahmed Rich',
            age: 28,
            gender: 'male',
            heightCm: 180,
            weightKg: 85,
            goal: 'muscle_gain',
            activityLevel: 'moderate',
            passwordHash,
            role: 'admin',
            emailVerified: true,
            preferredLanguage: 'ar',
            fitnessLevel: 'intermediate',
            experienceLevel: 'intermediate',
            equipment: ['dumbbells', 'barbell'],
            workoutDays: ['sun', 'tue', 'thu'],
            dietaryPreferences: ['halal'],
            allergies: [],
            injuries: [],
            onboardingCompletedAt: new Date(),
        },
    });
    await prisma.user.create({
        data: {
            email: 'cold@coachak.test',
            fullName: 'Sara Cold',
            passwordHash,
            role: 'user',
            emailVerified: true,
        },
    });
    const exercises = await Promise.all(EXERCISE_CATALOG.map((exercise) => prisma.exercise.create({ data: exercise })));
    const squat = exercises[0];
    const bench = exercises[1];
    await prisma.favoriteExercise.create({
        data: { userId: richUser.id, exerciseId: squat.id },
    });
    const pushTemplate = await prisma.workoutTemplate.create({
        data: {
            userId: richUser.id,
            name: 'Push Day',
            items: {
                create: [
                    { exerciseId: bench.id, sortOrder: 0, defaultSets: 3, defaultReps: 10, defaultWeight: 60 },
                    { exerciseId: exercises[3].id, sortOrder: 1, defaultSets: 3, defaultReps: 8, defaultWeight: 40 },
                ],
            },
        },
    });
    await prisma.weeklyScheduleEntry.create({
        data: { userId: richUser.id, weekday: 'sun', templateId: pushTemplate.id },
    });
    for (let i = 0; i < 5; i++) {
        const startedAt = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
        const workout = await prisma.workout.create({
            data: {
                userId: richUser.id,
                workoutName: i % 2 === 0 ? 'Push Day' : 'Leg Day',
                status: client_1.WorkoutStatus.completed,
                startedAt,
                completedAt: startedAt,
                durationMinutes: 45 + i,
                caloriesBurned: 300 + i * 10,
                createdAt: startedAt,
                plannedExerciseIds: [bench.id, squat.id],
            },
        });
        await prisma.workoutSet.create({
            data: {
                workoutId: workout.id,
                exerciseId: i % 2 === 0 ? bench.id : squat.id,
                reps: 10,
                weight: 50 + i,
                setOrder: 1,
            },
        });
    }
    await prisma.personalRecord.createMany({
        data: [
            {
                userId: richUser.id,
                exerciseId: bench.id,
                metric: client_1.PersonalRecordMetric.max_weight,
                value: 80,
                achievedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
            },
            {
                userId: richUser.id,
                exerciseId: squat.id,
                metric: client_1.PersonalRecordMetric.max_weight,
                value: 100,
                achievedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
            },
        ],
    });
    const meals = ['breakfast', 'lunch', 'dinner', 'snack', 'lunch'];
    for (let i = 0; i < 5; i++) {
        await prisma.nutritionLog.create({
            data: {
                userId: richUser.id,
                foodName: `Meal ${i + 1}`,
                calories: 400 + i * 20,
                protein: 30,
                carbs: 40,
                fat: 10,
                mealType: meals[i] ?? 'lunch',
                createdAt: new Date(Date.now() - i * 12 * 60 * 60 * 1000),
            },
        });
    }
    for (let i = 0; i < 3; i++) {
        await prisma.recoveryScore.create({
            data: {
                userId: richUser.id,
                score: 80 - i * 5,
                reason: { note: 'seed' },
                createdAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000),
            },
        });
    }
    const visionSessionData = {
        userId: richUser.id,
        exerciseType: 'squat',
        exerciseId: squat.id,
        trackingMode: 'reps',
        score: 88,
        repCount: 20,
        durationSeconds: 145,
        aborted: false,
        lowConfidence: false,
        errors: {
            create: {
                errorCode: 'knees_inward',
                severity: 'moderate',
                occurrences: 4,
            },
        },
    };
    await prisma.formAnalysisSession.create({ data: visionSessionData });
    await prisma.habit.createMany({
        data: [
            { userId: richUser.id, habitType: 'sleep', targetValue: 8, currentValue: 7, date: new Date() },
            { userId: richUser.id, habitType: 'hydration', targetValue: 2500, currentValue: 2000, date: new Date() },
            { userId: richUser.id, habitType: 'steps', targetValue: 10000, currentValue: 8000, date: new Date() },
        ],
    });
    await prisma.notification.createMany({
        data: [
            {
                userId: richUser.id,
                type: 'achievement',
                title: '5-day streak!',
                body: "You've trained 5 days in a row. Keep it up.",
                readAt: null,
                createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
            },
            {
                userId: richUser.id,
                type: 'reminder',
                title: 'Time for your workout',
                body: 'Your push day is scheduled for today.',
                readAt: null,
                createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
            },
        ],
    });
    console.log('richUser.id=', richUser.id);
    console.log('Seed credentials:');
    console.log('  rich@coachak.test /', DEMO_PASSWORD, '(admin, onboarded)');
    console.log('  cold@coachak.test /', DEMO_PASSWORD, '(user, cold-start)');
    console.log(`  ${exercises.length} exercises seeded`);
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map