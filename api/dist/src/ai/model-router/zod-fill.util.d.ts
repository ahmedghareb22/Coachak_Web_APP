import { ZodType } from 'zod';
export declare function fillFromZodSchema(schema: ZodType, seedText: string): unknown;
export declare function fillSchemaDeterministic(schema: ZodType, seedText: string): unknown;
