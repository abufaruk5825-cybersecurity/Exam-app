import React from 'react';

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  compact?: boolean;
}

const DefaultIcon = () => (
  <svg className="w-14 h-14 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
  </svg>
);

export const EmptyState: React.FC<EmptyStateProps> = ({
  title, description, icon, action, compact = false,
}) => (
  <div className={`flex flex-col items-center justify-center text-center ${compact ? 'py-10' : 'py-16'}`}>
    <div className="mb-4">
      {icon || <DefaultIcon />}
    </div>
    <h3 className={`font-semibold text-slate-700 ${compact ? 'text-base' : 'text-lg'}`}>{title}</h3>
    {description && (
      <p className="text-sm text-slate-500 mt-1.5 max-w-sm">{description}</p>
    )}
    {action && (
      <div className="mt-5">{action}</div>
    )}
  </div>
);
