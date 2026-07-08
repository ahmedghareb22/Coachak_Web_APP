import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Profile, Strategy, VerifyCallback } from 'passport-google-oauth20';
import { env } from '../../config/env';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor() {
    super({
      clientID: env.GOOGLE_CLIENT_ID || 'disabled',
      clientSecret: env.GOOGLE_CLIENT_SECRET || 'disabled',
      callbackURL: env.GOOGLE_CALLBACK_URL,
      scope: ['email', 'profile'],
    });
  }

  validate(
    _accessToken: string,
    _refreshToken: string,
    profile: Profile,
    done: VerifyCallback,
  ): void {
    const email = profile.emails?.[0];
    done(null, {
      providerAccountId: profile.id,
      email: email?.value ?? null,
      emailVerified: email?.verified ?? false,
      fullName: profile.displayName ?? 'Google User',
    });
  }
}
