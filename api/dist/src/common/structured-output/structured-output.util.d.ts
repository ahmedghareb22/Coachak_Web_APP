import { z, ZodType } from 'zod';
export declare function toJsonSchema(schema: ZodType): object;
export declare function parseStructured<T>(schema: ZodType<T>, raw: unknown): {
    success: true;
    data: T;
} | {
    success: false;
    error: string;
};
export { z };
