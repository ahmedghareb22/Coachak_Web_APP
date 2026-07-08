import { PasswordService } from '../../src/auth/password.service';

describe('PasswordService', () => {
  const service = new PasswordService();

  it('hashes and verifies passwords', async () => {
    const hash = await service.hash('CoachakDemo123!');
    expect(await service.verify(hash, 'CoachakDemo123!')).toBe(true);
    expect(await service.verify(hash, 'wrong')).toBe(false);
  });

  it('enforces strength policy', () => {
    expect(service.isStrongEnough('short')).toBe(false);
    expect(service.isStrongEnough('password')).toBe(false);
    expect(service.isStrongEnough('CoachakDemo123!')).toBe(true);
  });
});
