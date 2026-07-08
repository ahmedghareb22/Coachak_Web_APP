import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { env } from '../config/env';

export interface EmailProvider {
  sendVerificationEmail(
    to: string,
    link: string,
    locale: 'ar' | 'en',
  ): Promise<void>;
  sendPasswordResetEmail(
    to: string,
    link: string,
    locale: 'ar' | 'en',
  ): Promise<void>;
}

@Injectable()
export class StubEmailProvider implements EmailProvider {
  private readonly logger = new Logger(StubEmailProvider.name);

  sendVerificationEmail(
    to: string,
    link: string,
    locale: 'ar' | 'en',
  ): Promise<void> {
    this.logger.log(`[stub-email] verification (${locale}) for ${to}: ${link}`);
    return Promise.resolve();
  }

  sendPasswordResetEmail(
    to: string,
    link: string,
    locale: 'ar' | 'en',
  ): Promise<void> {
    this.logger.log(
      `[stub-email] password reset (${locale}) for ${to}: ${link}`,
    );
    return Promise.resolve();
  }
}

@Injectable()
export class SmtpEmailProvider implements EmailProvider {
  private readonly transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth:
      env.SMTP_USER && env.SMTP_PASS
        ? { user: env.SMTP_USER, pass: env.SMTP_PASS }
        : undefined,
  });

  async sendVerificationEmail(
    to: string,
    link: string,
    locale: 'ar' | 'en',
  ): Promise<void> {
    const subject =
      locale === 'ar'
        ? 'تأكيد بريدك الإلكتروني — Coachak'
        : 'Verify your email — Coachak';
    await this.transporter.sendMail({
      from: env.EMAIL_FROM,
      to,
      subject,
      html: `<p>${locale === 'ar' ? 'اضغط لتأكيد بريدك:' : 'Click to verify your email:'}</p><p><a href="${link}">${link}</a></p>`,
    });
  }

  async sendPasswordResetEmail(
    to: string,
    link: string,
    locale: 'ar' | 'en',
  ): Promise<void> {
    const subject =
      locale === 'ar'
        ? 'إعادة تعيين كلمة المرور — Coachak'
        : 'Reset your password — Coachak';
    await this.transporter.sendMail({
      from: env.EMAIL_FROM,
      to,
      subject,
      html: `<p>${locale === 'ar' ? 'اضغط لإعادة تعيين كلمة المرور:' : 'Click to reset your password:'}</p><p><a href="${link}">${link}</a></p>`,
    });
  }
}

@Injectable()
export class EmailService {
  private readonly active: EmailProvider;

  constructor(
    private readonly stubProvider: StubEmailProvider,
    private readonly smtpProvider: SmtpEmailProvider,
  ) {
    this.active =
      env.EMAIL_PROVIDER === 'smtp' ? this.smtpProvider : this.stubProvider;
  }

  sendVerificationEmail(
    to: string,
    link: string,
    locale: 'ar' | 'en' = 'ar',
  ): Promise<void> {
    return this.active.sendVerificationEmail(to, link, locale);
  }

  sendPasswordResetEmail(
    to: string,
    link: string,
    locale: 'ar' | 'en' = 'ar',
  ): Promise<void> {
    return this.active.sendPasswordResetEmail(to, link, locale);
  }
}
