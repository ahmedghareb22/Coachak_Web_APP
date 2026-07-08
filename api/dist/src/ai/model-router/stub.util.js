"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hashString = hashString;
exports.deterministicEmbed = deterministicEmbed;
exports.vectorToPgLiteral = vectorToPgLiteral;
function hashString(input) {
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
        hash = (hash << 5) - hash + input.charCodeAt(i);
        hash |= 0;
    }
    return Math.abs(hash);
}
function deterministicEmbed(text, dims = 768) {
    const seed = hashString(text);
    const vector = [];
    for (let i = 0; i < dims; i++) {
        const val = Math.sin(seed * (i + 1) * 0.001) * 0.5;
        vector.push(Number(val.toFixed(6)));
    }
    return vector;
}
function vectorToPgLiteral(vector) {
    return `[${vector.join(',')}]`;
}
//# sourceMappingURL=stub.util.js.map