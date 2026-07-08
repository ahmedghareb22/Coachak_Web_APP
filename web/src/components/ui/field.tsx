import * as React from 'react';
import * as LabelPrimitive from '@radix-ui/react-label';
import { cn } from '@/lib/utils/cn';
import { Input, type InputProps } from './input';

export interface FieldProps extends InputProps {
  label: string;
  errorMessage?: string;
  leftIcon?: React.ReactNode;
}

export function Field({
  label,
  errorMessage,
  error,
  leftIcon,
  id,
  className,
  ...props
}: FieldProps) {
  const generatedId = React.useId();
  const fieldId = id ?? generatedId;
  const hasError = error || !!errorMessage;

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <Label htmlFor={fieldId}>{label}</Label>
      <div className="relative">
        {leftIcon && (
          <span className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-text-muted">
            {leftIcon}
          </span>
        )}
        <Input
          id={fieldId}
          error={hasError}
          className={leftIcon ? 'ps-10' : undefined}
          {...props}
        />
      </div>
      {errorMessage && (
        <p className="text-sm text-danger" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
}

const Label = React.forwardRef<
  React.ComponentRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>
>(({ className, ...props }, ref) => (
  <LabelPrimitive.Root
    ref={ref}
    className={cn('text-sm font-medium text-text', className)}
    {...props}
  />
));
Label.displayName = 'Label';

export { Label };
