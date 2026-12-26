import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E6A79]/40 focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-[#0E6A79] text-white hover:bg-[#0A525E] shadow-sm',
        secondary: 'bg-[#0B3F2B] text-white hover:bg-[#082F20] shadow-sm',
        amber: 'bg-[#D97E1E] text-white hover:bg-[#BC6510] shadow-sm',
        outline: 'border border-[#C9D8DB] bg-white text-[#122628] hover:bg-[#ECF3F4] hover:border-[#AEC3C7]',
        ghost: 'text-[#122628] hover:bg-[#E7F0F1]',
        subtle: 'bg-[#E6F3F5] text-[#0B3F2B] hover:bg-[#CBE4E8]',
        danger: 'bg-[#DC3545] text-white hover:bg-[#B82534] shadow-sm',
        link: 'text-[#0E6A79] underline-offset-4 hover:underline p-0 h-auto',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-8 rounded-md px-3 text-xs',
        lg: 'h-11 rounded-lg px-6 text-sm',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
);
Button.displayName = 'Button';
