import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  iconBg?: string;
  trend?: string;
  trendUp?: boolean;
  color?: 'blue' | 'green' | 'orange' | 'purple' | 'teal' | 'red' | 'indigo';
  onClick?: () => void;
}

const COLOR_MAP: Record<string, { bg: string; border: string; text: string; iconBg: string; trendBg: string }> = {
  blue:   { bg: 'bg-blue-50',   border: 'border-blue-100',   text: 'text-blue-600',   iconBg: 'bg-blue-100',   trendBg: 'bg-blue-50/80' },
  green:  { bg: 'bg-emerald-50', border: 'border-emerald-100', text: 'text-emerald-600', iconBg: 'bg-emerald-100', trendBg: 'bg-emerald-50/80' },
  orange: { bg: 'bg-orange-50', border: 'border-orange-100', text: 'text-orange-600', iconBg: 'bg-orange-100', trendBg: 'bg-orange-50/80' },
  purple: { bg: 'bg-purple-50', border: 'border-purple-100', text: 'text-purple-600', iconBg: 'bg-purple-100', trendBg: 'bg-purple-50/80' },
  teal:   { bg: 'bg-teal-50',   border: 'border-teal-100',   text: 'text-teal-600',   iconBg: 'bg-teal-100',   trendBg: 'bg-teal-50/80' },
  red:    { bg: 'bg-red-50',    border: 'border-red-100',    text: 'text-red-600',    iconBg: 'bg-red-100',    trendBg: 'bg-red-50/80' },
  indigo: { bg: 'bg-indigo-50', border: 'border-indigo-100', text: 'text-indigo-600', iconBg: 'bg-indigo-100', trendBg: 'bg-indigo-50/80' },
};

export const StatCard: React.FC<StatCardProps> = ({
  label, value, icon, iconBg, trend, trendUp, color = 'blue', onClick,
}) => {
  const c = COLOR_MAP[color];

  return (
    <div
      className={`stat-card flex flex-col gap-2.5 sm:gap-3 ${onClick ? 'cursor-pointer' : ''} group min-w-0`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {/* Top row: icon + optional trend */}
      <div className="flex items-start justify-between min-w-0">
        <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl ${iconBg || c.iconBg} flex items-center justify-center ${c.text} transition-transform duration-200 group-hover:scale-105 flex-shrink-0`}>
          {icon}
        </div>
        {trend && (
          <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-lg flex-shrink-0
            ${trendUp !== false ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
            {trendUp !== false ? (
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
            ) : (
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            )}
            {trend}
          </span>
        )}
      </div>

      {/* Value + label */}
      <div className="min-w-0">
        <p className="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1 truncate" title={label}>{label}</p>
        <p className="text-2xl sm:text-3xl font-bold text-slate-900 leading-none truncate">{value}</p>
      </div>
    </div>
  );
};
