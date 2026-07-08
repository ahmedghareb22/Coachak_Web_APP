import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { env } from '../../config/env';
import { AuthError } from '../../common/errors/auth-error';

@Injectable()
export class GoogleAuthGuard extends AuthGuard('google') {
  override canActivate(context: ExecutionContext) {
    if (!env.GOOGLE_CLIENT_ID) {
      throw new AuthError('OAUTH_FAILED', 'Google sign-in is not configured');
    }
    return super.canActivate(context);
  }
}
