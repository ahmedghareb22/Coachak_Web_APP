"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.z = void 0;
exports.toJsonSchema = toJsonSchema;
exports.parseStructured = parseStructured;
const zod_1 = require("zod");
Object.defineProperty(exports, "z", { enumerable: true, get: function () { return zod_1.z; } });
function toJsonSchema(schema) {
    const withJson = schema;
    if (typeof withJson.toJSONSchema === 'function') {
        return withJson.toJSONSchema();
    }
    return { type: 'object' };
}
function parseStructured(schema, raw) {
    const result = schema.safeParse(raw);
    if (result.success) {
        return { success: true, data: result.data };
    }
    const error = result.error.issues
        .map((i) => `${i.path.join('.')}: ${i.message}`)
        .join('; ');
    return { success: false, error };
}
//# sourceMappingURL=structured-output.util.js.map