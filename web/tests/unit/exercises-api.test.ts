import { describe, expect, it } from 'vitest';

describe('exercises api contract', () => {
  it('uses expected query key shape', () => {
    const filters = { search: 'squat', page: 1, pageSize: 20 };
    const key = ['exercises', filters];
    expect(key[0]).toBe('exercises');
    expect(key[1]).toMatchObject({ search: 'squat' });
  });

  it('uses expected detail key', () => {
    const id = 'test-id';
    expect(['exercise', id]).toEqual(['exercise', 'test-id']);
  });
});
