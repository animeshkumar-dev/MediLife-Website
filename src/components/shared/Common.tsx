import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, type LucideIcon } from 'lucide-react';
import { Badge } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const STATUS_MAP: Record<string, { label: string; variant: 'neutral' | 'success' | 'teal' | 'warning' | 'danger' | 'info' }> = {
  pending: { label: 'Pending', variant: 'warning' },
  under_review: { label: 'Under Review', variant: 'info' },
  accepted: { label: 'Accepted', variant: 'success' },
  confirmed: { label: 'Confirmed', variant: 'success' },
  approved: { label: 'Approved', variant: 'success' },
  verified: { label: 'Verified', variant: 'success' },
  completed: { label: 'Completed', variant: 'teal' },
  active: { label: 'Active', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'danger' },
  cancelled: { label: 'Cancelled', variant: 'neutral' },
  suspended: { label: 'Suspended', variant: 'danger' },
  on_leave: { label: 'On Leave', variant: 'warning' },
  inactive: { label: 'Inactive', variant: 'neutral' },
  closed: { label: 'Closed', variant: 'neutral' },
  open: { label: 'Open', variant: 'warning' },
  reviewed: { label: 'Reviewed', variant: 'info' },
  resolved: { label: 'Resolved', variant: 'success' },
  dismissed: { label: 'Dismissed', variant: 'neutral' },
  Stable: { label: 'Stable', variant: 'success' },
  'Needs Follow-up': { label: 'Needs Follow-up', variant: 'warning' },
  'Under Active Care': { label: 'Under Active Care', variant: 'teal' },
  Priority: { label: 'Priority', variant: 'danger' },
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const meta = STATUS_MAP[status] ?? { label: status.replace(/_/g, ' '), variant: 'neutral' as const };
  return (
    <Badge variant={meta.variant} className={cn('capitalize', className)}>
      {meta.label}
    </Badge>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-xl border border-dashed border-[#C2D3D6] bg-[#F6FAFB] px-6 py-12 text-center',
        className
      )}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#E6F3F5] text-[#0E6A79]">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="font-display text-base font-semibold text-[#122628]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-[#597073]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  breadcrumbs,
  actions,
}: {
  title: string;
  description?: string;
  breadcrumbs?: { label: string; href?: string }[];
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6">
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="mb-2 flex items-center gap-1.5 text-xs text-[#597073]">
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-[#8EA2A5]" />}
              {crumb.href ? (
                <Link to={crumb.href} className="hover:text-[#0E6A79] transition-colors">
                  {crumb.label}
                </Link>
              ) : (
                <span className="font-medium text-[#122628]">{crumb.label}</span>
              )}
            </React.Fragment>
          ))}
        </nav>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#122628] tracking-tight">
            {title}
          </h1>
          {description && <p className="mt-1 text-sm text-[#597073]">{description}</p>}
        </div>
        {actions && <div className="flex items-center gap-2 shrink-0 flex-wrap">{actions}</div>}
      </div>
    </div>
  );
}

export function StatCard({
  label,
  value,
  sublabel,
  icon: Icon,
  tone = 'green',
}: {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: LucideIcon;
  tone?: 'green' | 'teal' | 'amber' | 'red';
}) {
  const toneStyles = {
    green: 'bg-[#E6F3F5] text-[#0E6A79]',
    teal: 'bg-[#E4F7F8] text-[#148E99]',
    amber: 'bg-[#FDF4E7] text-[#A4540A]',
    red: 'bg-[#FDECEC] text-[#DC3545]',
  };
  return (
    <div className="rounded-xl border border-[#D8E4E6] bg-white p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#597073] uppercase tracking-wider">{label}</p>
          <p className="mt-2 font-display text-2xl font-bold text-[#122628] tabular-nums">{value}</p>
          {sublabel && <p className="mt-1 text-xs text-[#667D80]">{sublabel}</p>}
        </div>
        <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg shrink-0', toneStyles[tone])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
