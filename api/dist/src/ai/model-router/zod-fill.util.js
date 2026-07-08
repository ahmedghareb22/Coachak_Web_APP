"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fillFromZodSchema = fillFromZodSchema;
exports.fillSchemaDeterministic = fillSchemaDeterministic;
const stub_util_1 = require("./stub.util");
function getNumberBounds(schema) {
    const withBounds = schema;
    if (typeof withBounds.minValue === 'number' ||
        typeof withBounds.maxValue === 'number') {
        return {
            min: withBounds.minValue,
            max: withBounds.maxValue,
        };
    }
    const checks = schema.def?.checks;
    let min;
    let max;
    if (checks) {
        for (const check of checks) {
            const minimum = check._zod?.def?.minimum?.value;
            if (typeof minimum === 'number')
                min = minimum;
            const maximum = check._zod?.def?.maximum?.value;
            if (typeof maximum === 'number')
                max = maximum;
        }
    }
    return { min, max };
}
function fillNumber(schema, seed) {
    const { min, max } = getNumberBounds(schema);
    let value = (seed % 100) + 1;
    if (max !== undefined && max <= 1) {
        value = (seed % 100) / 100;
    }
    if (min !== undefined && value < min)
        value = min;
    if (max !== undefined && value > max)
        value = max;
    return value;
}
function getArrayLength(schema) {
    const checks = schema.def?.checks;
    if (checks && checks.length > 0) {
        for (const check of checks) {
            const exact = check._zod?.def?.exactLength?.value;
            if (typeof exact === 'number')
                return exact;
            const min = check._zod?.def?.minimum?.value;
            if (typeof min === 'number')
                return min;
        }
    }
    return 1;
}
function fillFromZodSchema(schema, seedText) {
    const s = schema;
    const seed = (0, stub_util_1.hashString)(seedText);
    if (s.type === 'object' && s.shape) {
        const result = {};
        for (const [key, child] of Object.entries(s.shape)) {
            result[key] = fillFromZodSchema(child, `${seedText}.${key}`);
        }
        return result;
    }
    if (s.type === 'string') {
        const format = s.format;
        if (format === 'datetime' || format === 'date-time') {
            return new Date().toISOString();
        }
        return `stub-${seed % 10000}-${seedText.slice(0, 8)}`;
    }
    if (s.type === 'number' || s.type === 'int') {
        return fillNumber(s, seed);
    }
    if (s.type === 'boolean') {
        return seed % 2 === 0;
    }
    if (s.type === 'enum' && s.options && s.options.length > 0) {
        return s.options[0];
    }
    if (s.type === 'array' && s.element) {
        const len = getArrayLength(s);
        const items = [];
        for (let i = 0; i < len; i++) {
            items.push(fillFromZodSchema(s.element, `${seedText}[${i}]`));
        }
        return items;
    }
    if (s.type === 'nullable' && typeof s.unwrap === 'function') {
        return fillFromZodSchema(s.unwrap(), seedText);
    }
    if (s.type === 'optional' && typeof s.unwrap === 'function') {
        return fillFromZodSchema(s.unwrap(), seedText);
    }
    if (s.type === 'default' && typeof s.unwrap === 'function') {
        return fillFromZodSchema(s.unwrap(), seedText);
    }
    return null;
}
function fillSchemaDeterministic(schema, seedText) {
    return fillFromZodSchema(schema, seedText);
}
//# sourceMappingURL=zod-fill.util.js.map