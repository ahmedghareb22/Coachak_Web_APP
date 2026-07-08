"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProfile = getProfile;
async function getProfile(prisma, userId) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
        throw new Error(`User not found: ${userId}`);
    }
    return {
        fullName: user.fullName,
        age: user.age,
        gender: user.gender,
        heightCm: user.heightCm,
        weightKg: user.weightKg ? Number(user.weightKg) : null,
        goal: user.goal,
        activityLevel: user.activityLevel,
        fitnessLevel: user.fitnessLevel,
        experienceLevel: user.experienceLevel,
        equipment: user.equipment,
        workoutDays: user.workoutDays,
        dietaryPreferences: user.dietaryPreferences,
        allergies: user.allergies,
        injuries: user.injuries,
        preferredLanguage: user.preferredLanguage,
    };
}
//# sourceMappingURL=profile.source.js.map