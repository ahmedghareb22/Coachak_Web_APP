import { z } from 'zod';

export const DiagnosticSchema = z.object({
  echo: z.string(),
  receivedAt: z.string(),
});
export type Diagnostic = z.infer<typeof DiagnosticSchema>;
