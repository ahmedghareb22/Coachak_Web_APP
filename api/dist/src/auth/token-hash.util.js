"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateOpaqueToken = generateOpaqueToken;
exports.hashToken = hashToken;
const node_crypto_1 = require("node:crypto");
function generateOpaqueToken(bytes = 32) {
    return (0, node_crypto_1.randomBytes)(bytes).toString('hex');
}
function hashToken(raw) {
    return (0, node_crypto_1.createHash)('sha256').update(raw).digest('hex');
}
//# sourceMappingURL=token-hash.util.js.map