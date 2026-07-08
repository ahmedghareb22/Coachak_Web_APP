export interface EmailProvider {
    sendVerificationEmail(to: string, link: string, locale: 'ar' | 'en'): Promise<void>;
    sendPasswordResetEmail(to: string, link: string, locale: 'ar' | 'en'): Promise<void>;
}
export declare class StubEmailProvider implements EmailProvider {
    private readonly logger;
    sendVerificationEmail(to: string, link: string, locale: 'ar' | 'en'): Promise<void>;
    sendPasswordResetEmail(to: string, link: string, locale: 'ar' | 'en'): Promise<void>;
}
export declare class SmtpEmailProvider implements EmailProvider {
    private readonly transporter;
    sendVerificationEmail(to: string, link: string, locale: 'ar' | 'en'): Promise<void>;
    sendPasswordResetEmail(to: string, link: string, locale: 'ar' | 'en'): Promise<void>;
}
export declare class EmailService {
    private readonly stubProvider;
    private readonly smtpProvider;
    private readonly active;
    constructor(stubProvider: StubEmailProvider, smtpProvider: SmtpEmailProvider);
    sendVerificationEmail(to: string, link: string, locale?: 'ar' | 'en'): Promise<void>;
    sendPasswordResetEmail(to: string, link: string, locale?: 'ar' | 'en'): Promise<void>;
}
