import React from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  breadcrumb?: { label: string; onClick?: () => void }[];
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title, subtitle, actions, breadcrumb, className = '',
}) => (
  <div className={`page-header ${className}`}>
    <div className="min-w-0 flex-1">
      {breadcrumb && breadcrumb.length > 0 && (
        <nav className="flex items-center gap-1.5 mb-1.5" aria-label="Breadcrumb">
          {breadcrumb.map((crumb, i) => (
            <React.Fragment key={i}>
              {i > 0 && (
                <svg className="w-3 h-3 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              )}
              {crumb.onClick ? (
                <button
                  onClick={crumb.onClick}
                  className="text-xs text-primary-600 hover:text-primary-700 font-medium transition"
                >
                  {crumb.label}
                </button>
              ) : (
                <span className="text-xs text-slate-400 font-medium">{crumb.label}</span>
              )}
            </React.Fragment>
          ))}
        </nav>
      )}
      <h1 className="page-title">{title}</h1>
      {subtitle && <p className="page-subtitle">{subtitle}</p>}
    </div>
    {actions && (
      <div className="flex items-center gap-3 flex-shrink-0">
        {actions}
      </div>
    )}
  </div>
);
