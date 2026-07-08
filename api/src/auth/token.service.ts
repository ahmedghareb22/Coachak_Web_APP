import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { env } from '../config/env';

export type AccessTokenPayload = {
  sub: string;
  role: string;
  sid: string;
  type: 'access';
};

@Injectable()
export class TokenService {
  constructor(private readonly jwtService: JwtService) {}

  signAccessToken(payload: { sub: string; role: string; sid: string }): string {
    return this.jwtService.sign(
      { ...payload, type: 'access' },
      {
        secret: env.JWT_ACCESS_SECRET,
        expiresIn: env.JWT_ACCESS_TTL,
      },
    );
  }

  verifyAccessToken(token: string): AccessTokenPayload {
    const payload = this.jwtService.verify<AccessTokenPayload>(token, {
      secret: env.JWT_ACCESS_SECRET,
    });
    return payload;
  }
}
