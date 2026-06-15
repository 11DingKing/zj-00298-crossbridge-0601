import { PLAN_STATUS_NAMES, PLAN_STATUS_COLORS } from '../../shared/types';
import type { PlanStatus } from '../../shared/types';

interface StatusBadgeProps {
  status: PlanStatus;
  size?: 'sm' | 'md';
}

export default function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-xs';
  
  const colorClasses: Record<PlanStatus, string> = {
    draft: 'bg-gray-100 text-gray-700',
    pending: 'bg-amber-100 text-amber-700',
    needs_revision: 'bg-red-100 text-red-700',
    approved: 'bg-emerald-100 text-emerald-700'
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ${sizeClasses} ${colorClasses[status]}`}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ backgroundColor: PLAN_STATUS_COLORS[status] }}
      />
      {PLAN_STATUS_NAMES[status]}
    </span>
  );
}
