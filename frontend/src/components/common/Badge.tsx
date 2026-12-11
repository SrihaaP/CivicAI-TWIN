import React from 'react';
import { ComplaintStatus, ComplaintPriority } from '../../types';

interface BadgeProps {
  status?: ComplaintStatus | string;
  priority?: ComplaintPriority | string;
  children?: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  status,
  priority,
  children,
  variant,
  className = '',
}) => {
  let badgeStyle = 'bg-slate-800 text-slate-300 border-slate-700';

  if (variant === 'success' || status === 'resolved' || status === 'verified') {
    badgeStyle = 'bg-emerald-950/80 text-emerald-400 border-emerald-700/50';
  } else if (variant === 'warning' || status === 'in_progress' || priority === 'medium') {
    badgeStyle = 'bg-amber-950/80 text-amber-300 border-amber-700/50';
  } else if (variant === 'danger' || status === 'rejected' || priority === 'critical' || priority === 'high') {
    badgeStyle = 'bg-rose-950/80 text-rose-300 border-rose-700/50';
  } else if (variant === 'info' || status === 'assigned' || status === 'pending_ai') {
    badgeStyle = 'bg-cyan-950/80 text-cyan-300 border-cyan-700/50';
  } else if (status === 'duplicate') {
    badgeStyle = 'bg-purple-950/80 text-purple-300 border-purple-700/50';
  }

  const label = children || status || priority || 'Badge';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border uppercase tracking-wider ${badgeStyle} ${className}`}
    >
      {label}
    </span>
  );
};
