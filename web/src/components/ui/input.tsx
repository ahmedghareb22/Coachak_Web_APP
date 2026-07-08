import * as React from 'react';
import { cn } from '@/lib/utils/cn';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
  success?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, error, success, ...props }, ref) => (
    <input
      type={type}
      className={cn(
        'flex h-12 w-full rounded-md border border-border bg-surface px-4 text-text placeholder:text-text-muted transition-colors duration-[var(--duration-normal)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
        error && 'border-danger aria-invalid:border-danger',
        success && 'border-success',
        className,
      )}
      ref={ref}
      aria-invalid={error || undefined}
      {...props}
    />
  ),
);
Input.displayName = 'Input';

export { Input };
