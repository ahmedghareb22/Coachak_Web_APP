"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiagnosticSchema = void 0;
const zod_1 = require("zod");
exports.DiagnosticSchema = zod_1.z.object({
    echo: zod_1.z.string(),
    receivedAt: zod_1.z.string(),
});
//# sourceMappingURL=diagnostic.schema.js.map