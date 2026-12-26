import * as React from 'react';
import { cn } from '@/lib/utils';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        'flex h-10 w-full rounded-lg border border-[#C9D8DB] bg-white px-3 py-2 text-sm text-[#122628] placeholder:text-[#7B9194] transition-colors focus:border-[#0E6A79] focus:outline-none focus:ring-2 focus:ring-[#0E6A79]/15 disabled:cursor-not-allowed disabled:bg-[#EEF4F5] disabled:opacity-70',
        className
      )}
      {...props}
    />
  )
);
Input.displayName = 'Input';

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'flex min-h-[96px] w-full rounded-lg border border-[#C9D8DB] bg-white px-3 py-2 text-sm text-[#122628] placeholder:text-[#7B9194] transition-colors focus:border-[#0E6A79] focus:outline-none focus:ring-2 focus:ring-[#0E6A79]/15 disabled:cursor-not-allowed disabled:bg-[#EEF4F5] disabled:opacity-70',
      className
    )}
    {...props}
  />
));
Textarea.displayName = 'Textarea';

export const Label = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn('text-sm font-medium text-[#122628] leading-none', className)}
    {...props}
  />
));
Label.displayName = 'Label';

export const NativeSelect = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      'flex h-10 w-full rounded-lg border border-[#C9D8DB] bg-white px-3 py-2 text-sm text-[#122628] transition-colors focus:border-[#0E6A79] focus:outline-none focus:ring-2 focus:ring-[#0E6A79]/15 disabled:cursor-not-allowed disabled:bg-[#EEF4F5]',
      className
    )}
    {...props}
  >
    {children}
  </select>
));
NativeSelect.displayName = 'NativeSelect';
