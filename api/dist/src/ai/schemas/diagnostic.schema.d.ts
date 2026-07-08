import { z } from 'zod';
export declare const DiagnosticSchema: z.ZodObject<{
    echo: z.ZodString;
    receivedAt: z.ZodString;
}, z.core.$strip>;
export type Diagnostic = z.infer<typeof DiagnosticSchema>;
