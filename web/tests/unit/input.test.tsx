import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Field } from '@/components/ui/field';

describe('Field', () => {
  it('renders label above input', () => {
    render(<Field label="Email" id="email" />);
    const label = screen.getByText('Email');
    const input = screen.getByRole('textbox');
    expect(label).toBeInTheDocument();
    expect(input).toHaveAttribute('id', 'email');
  });

  it('sets aria-invalid on error', () => {
    render(<Field label="Email" error errorMessage="Invalid" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
  });
});
