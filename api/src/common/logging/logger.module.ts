import { Module } from '@nestjs/common';
import { LoggerModule } from 'nestjs-pino';
import { env } from '../../config/env';

@Module({
  imports: [
    LoggerModule.forRoot({
      forRoutes: ['*path'],
      pinoHttp: {
        level: env.NODE_ENV === 'production' ? 'info' : 'debug',
        redact: {
          paths: [
            'req.headers.authorization',
            'req.headers.cookie',
            'res.headers.set-cookie',
            '*.geminiApiKey',
            '*.summary',
            '*.systemPrompt',
            '*.userPrompt',
            '*.password',
            '*.passwordHash',
            '*.rawRefreshToken',
            '*.refreshTokenHash',
            '*.tokenHash',
          ],
          censor: '[Redacted]',
        },
        transport:
          env.NODE_ENV !== 'production'
            ? { target: 'pino-pretty', options: { singleLine: true } }
            : undefined,
      },
    }),
  ],
})
export class AppLoggerModule {}
