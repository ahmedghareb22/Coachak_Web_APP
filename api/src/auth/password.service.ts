import { Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';
import { env } from '../config/env';

const DENYLIST = ['password', '12345678', 'qwertyui', '11111111'];

@Injectable()
export class PasswordService {
  async hash(plain: string): Promise<string> {
    return argon2.hash(plain, {
      type: argon2.argon2id,
      memoryCost: env.ARGON2_MEMORY_COST,
      timeCost: env.ARGON2_TIME_COST,
    });
  }

  async verify(hash: string, plain: string): Promise<boolean> {
    if (!hash) return false;
    try {
      return await argon2.verify(hash, plain);
    } catch {
      return false;
    }
  }

  isStrongEnough(password: string): boolean {
    if (password.length < 8) return false;
    return !DENYLIST.includes(password.toLowerCase());
  }
}
