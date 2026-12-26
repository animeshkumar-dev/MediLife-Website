import React from 'react';
import { cn, getInitials } from '@/lib/utils';

export function MediLifeLogo({
  size = 'md',
  light = false,
  className,
}: {
  size?: 'sm' | 'md' | 'lg';
  light?: boolean;
  className?: string;
}) {
  const imgSize =
    size === 'sm' ? 'h-9 w-auto' : size === 'lg' ? 'h-12 w-auto' : 'h-10 w-auto';
  const text = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg';

  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <div
        className={cn(
          'flex items-center justify-center shrink-0',
          light ? 'rounded-xl bg-white/95 px-1.5 py-1 shadow-sm' : ''
        )}
      >
        <img
          src="/images/medilife-mark.png"
          alt="MediLife – Rural Health Bridge"
          className={cn(imgSize, 'object-contain')}
        />
      </div>
      <div className="leading-none">
        <span
          className={cn(
            'font-display font-extrabold tracking-tight block',
            text,
            light ? 'text-white' : 'text-[#0B3F2B]'
          )}
        >
          Medi<span className={light ? 'text-[#57E5DD]' : 'text-[#0E6A79]'}>Life</span>
        </span>
        <span
          className={cn(
            'block text-[10px] font-semibold tracking-wide uppercase mt-0.5',
            light ? 'text-[#BFE8E6]' : 'text-[#5C7274]'
          )}
        >
          Rural Health Bridge
        </span>
      </div>
    </div>
  );
}

export function MediLifeFullLogo({ className }: { className?: string }) {
  return (
    <img
      src="/images/medilife-logo.png"
      alt="MediLife – Rural Health Bridge"
      className={cn('h-auto w-auto object-contain select-none', className)}
    />
  );
}

export function UserAvatar({
  name,
  src,
  size = 'md',
  className,
}: {
  name: string;
  src?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  const sizes = {
    xs: 'h-7 w-7 text-[10px]',
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-12 w-12 text-base',
    xl: 'h-20 w-20 text-xl',
  };

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={cn(
          'rounded-full object-cover object-top border border-[#D8E4E6] shrink-0 bg-[#E7F0F1]',
          sizes[size],
          className
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        'rounded-full flex items-center justify-center font-semibold bg-[#E6F3F5] text-[#0B3F2B] border border-[#C1DFE4] shrink-0',
        sizes[size],
        className
      )}
      aria-label={name}
    >
      {getInitials(name || 'User')}
    </div>
  );
}
