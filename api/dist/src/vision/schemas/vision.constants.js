"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SEVERITY_RANK = exports.EXERCISE_KEY_TO_CATALOG_NAME = exports.MAX_TOP_ERRORS = exports.SEVERITIES = exports.TRACKING_MODES = exports.SUPPORTED_EXERCISE_KEYS = void 0;
exports.SUPPORTED_EXERCISE_KEYS = [
    'squat',
    'biceps_curl',
    'push_up',
    'deadlift',
    'lunge',
    'plank',
    'jumping_jacks',
];
exports.TRACKING_MODES = ['reps', 'hold'];
exports.SEVERITIES = ['minor', 'moderate', 'major'];
exports.MAX_TOP_ERRORS = 5;
exports.EXERCISE_KEY_TO_CATALOG_NAME = {
    squat: 'Squat',
    biceps_curl: 'Biceps Curl',
    push_up: 'Push-up',
    deadlift: 'Deadlift',
    lunge: 'Lunge',
    plank: 'Plank',
    jumping_jacks: 'Jumping Jacks',
};
exports.SEVERITY_RANK = {
    minor: 1,
    moderate: 2,
    major: 3,
};
//# sourceMappingURL=vision.constants.js.map