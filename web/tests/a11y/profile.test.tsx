import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { Modal } from '@/components/ui/modal';
import { renderWithIntl } from '../helpers/render-with-intl';

describe('profile accessibility', () => {
  it.each(['en', 'ar'] as const)(
    'delete-account confirmation modal has no axe violations in %s',
    async (locale) => {
      const { container } = renderWithIntl(
        <Modal
          open
          onOpenChange={vi.fn()}
          title="Delete account"
          description="This action cannot be undone."
          confirmLabel="Delete my account"
          variant="danger"
        />,
        locale,
      );
      const results = await axe(container);
      expect(results.violations).toHaveLength(0);
    },
  );
});
