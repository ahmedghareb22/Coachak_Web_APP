import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { axe } from 'jest-axe';
import { Button } from '@/components/ui/button';

describe('accessibility', () => {
  it('Button has no axe violations', async () => {
    const { container } = render(<Button>Start</Button>);
    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });
});
