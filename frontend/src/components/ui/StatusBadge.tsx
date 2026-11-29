import React from 'react';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

const STATUS_MAP: Record<string, string> = {
  // User status
  ACTIVE:    'badge-green',
  INACTIVE:  'badge-red',
  // Exam status
  DRAFT:     'badge-gray',
  PUBLISHED: 'badge-blue',
  SCHEDULED: 'badge-yellow',
  ACTIVE_EXAM: 'badge-green',
  COMPLETED: 'badge-purple',
  CANCELLED: 'badge-red',
  ARCHIVED:  'badge-gray',
  // Result status
  PASSED:    'badge-green',
  FAILED:    'badge-red',
  PENDING:   'badge-yellow',
  GRADED:    'badge-indigo',
  // General
  TRUE:      'badge-green',
  FALSE:     'badge-red',
  ENABLED:   'badge-green',
  DISABLED:  'badge-red',
};

const STATUS_DOT: Record<string, string> = {
  ACTIVE: 'bg-emerald-500',
  ACTIVE_EXAM: 'bg-emerald-500',
  PUBLISHED: 'bg-blue-500',
  DRAFT: 'bg-slate-400',
  SCHEDULED: 'bg-amber-500',
  COMPLETED: 'bg-purple-500',
  CANCELLED: 'bg-red-500',
  INACTIVE: 'bg-red-500',
  PASSED: 'bg-emerald-500',
  FAILED: 'bg-red-500',
  PENDING: 'bg-amber-500',
  GRADED: 'bg-indigo-500',
};

const LABEL_MAP: Record<string, string> = {
  ACTIVE_EXAM: 'Active',
  TRUE: 'True',
  FALSE: 'False',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const upper = status?.toUpperCase() ?? '';
  const className = STATUS_MAP[upper] ?? 'badge-gray';
  const dot = STATUS_DOT[upper];
  const label = LABEL_MAP[upper] ?? status?.charAt(0).toUpperCase() + (status?.slice(1).toLowerCase() ?? '');

  return (
    <span className={`badge ${className} ${size === 'sm' ? 'text-[10px] px-2 py-0.5' : ''}`}>
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />}
      {label}
    </span>
  );
};
