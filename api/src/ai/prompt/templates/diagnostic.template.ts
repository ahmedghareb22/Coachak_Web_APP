import { DiagnosticSchema } from '../../schemas/diagnostic.schema';
import { registerTemplate } from './registry';

registerTemplate({
  requestType: 'diagnostic.ping',
  version: 'v1',
  schema: DiagnosticSchema,
  build(context) {
    return {
      systemPrompt:
        'You are Coachak AI, a friendly, motivating, professional fitness coach. Respond in the user language preference.',
      userPrompt: `Ping diagnostic for user ${context.userId} assembled at ${context.assembledAt}. Language: ${context.languagePreference}.`,
    };
  },
});
