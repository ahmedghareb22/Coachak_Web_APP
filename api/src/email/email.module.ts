import { Global, Module } from '@nestjs/common';
import {
  EmailService,
  SmtpEmailProvider,
  StubEmailProvider,
} from './email.service';

@Global()
@Module({
  providers: [StubEmailProvider, SmtpEmailProvider, EmailService],
  exports: [EmailService],
})
export class EmailModule {}
