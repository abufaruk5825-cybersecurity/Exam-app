import React, { useState } from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  showText?: boolean;
  variant?: 'light' | 'dark' | 'color';
  subtitle?: string;
  className?: string;
}

/**
 * Real-world OEMS Brand Logo
 * Displays OEMS-Exact-Logo.svg from frontend/public with automatic fallback protection.
 */
export const Logo: React.FC<LogoProps> = ({
  size = 'lg',
  showText = false,
  variant = 'color',
  subtitle,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  // Sized proportionally to render OEMS-Exact-Logo.svg with crisp clarity
  const dimensions = {
    sm: 'h-8 w-auto max-w-[130px]',
    md: 'h-10 w-auto max-w-[160px]',
    lg: 'h-12 sm:h-14 w-auto max-w-[200px]',
    xl: 'h-16 sm:h-20 w-auto max-w-[260px]',
    '2xl': 'h-20 sm:h-24 w-auto max-w-[320px]',
  }[size];

  const subColor = {
    color: 'text-slate-500',
    light: 'text-white/60',
    dark: 'text-slate-500',
  }[variant];

  return (
    <div className={`inline-flex items-center gap-2 select-none ${className}`}>
      {!imgError ? (
        <img
          src="/OEMS-Exact-Logo.svg"
          alt="OEMS"
          className={`${dimensions} object-contain transition-transform duration-200 group-hover:scale-105`}
          loading="eager"
          onError={() => setImgError(true)}
        />
      ) : (
        /* Resilient inline fallback if browser blocks asset */
        <div className="flex items-center gap-2 font-black text-2xl tracking-tight text-blue-600">
          <span className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center text-sm font-bold shadow">
            OE
          </span>
          <span>OEMS</span>
        </div>
      )}

      {/* Optional supplementary subtitle if explicitly requested */}
      {showText && subtitle && (
        <span className={`font-semibold tracking-wide text-xs ${subColor}`}>
          {subtitle}
        </span>
      )}
    </div>
  );
};

export default Logo;



