"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveExerciseLocale = resolveExerciseLocale;
function resolveExerciseLocale(userPreferredLanguage, acceptLanguage) {
    const preferred = userPreferredLanguage?.toLowerCase();
    if (preferred === 'ar' || preferred === 'en') {
        return preferred;
    }
    if (acceptLanguage?.toLowerCase().includes('ar')) {
        return 'ar';
    }
    return 'en';
}
//# sourceMappingURL=exercise-locale.util.js.map