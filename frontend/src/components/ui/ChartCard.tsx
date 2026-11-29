import React from 'react';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  headerActions?: React.ReactNode;
  className?: string;
  minHeight?: number;
}

export const ChartCard: React.FC<ChartCardProps> = ({
  title, subtitle, children, headerActions, className = '', minHeight = 280,
}) => (
  <div className={`card ${className}`}>
    <div className="card-header flex items-center justify-between">
      <div>
        <h3 className="text-base font-semibold text-slate-800">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      {headerActions && <div className="flex items-center gap-2">{headerActions}</div>}
    </div>
    <div className="card-body" style={{ minHeight }}>
      {children}
    </div>
  </div>
);
