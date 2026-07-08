import { generateOpaqueToken, hashToken } from '../../src/auth/token-hash.util';

describe('token-hash.util', () => {
  it('hashes deterministically', () => {
    expect(hashToken('abc')).toBe(hashToken('abc'));
    expect(hashToken('abc')).not.toBe(hashToken('def'));
  });

  it('generates unique opaque tokens', () => {
    expect(generateOpaqueToken()).not.toBe(generateOpaqueToken());
  });
});
