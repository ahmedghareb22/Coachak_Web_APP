"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const diagnostic_schema_1 = require("../../schemas/diagnostic.schema");
const registry_1 = require("./registry");
(0, registry_1.registerTemplate)({
    requestType: 'diagnostic.ping',
    version: 'v1',
    schema: diagnostic_schema_1.DiagnosticSchema,
    build(context) {
        return {
            systemPrompt: 'You are Coachak AI, a friendly, motivating, professional fitness coach. Respond in the user language preference.',
            userPrompt: `Ping diagnostic for user ${context.userId} assembled at ${context.assembledAt}. Language: ${context.languagePreference}.`,
        };
    },
});
//# sourceMappingURL=diagnostic.template.js.map