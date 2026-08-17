import React from 'react';
import { cn } from '../../utils/cn';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'purple' | 'outline';
  size?: 'sm' | 'md';
  pulse?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  className,
  variant = 'default',
  size = 'md',
  pulse = false,
  ...props
}) => {
  const sizeStyles = {
    sm: 'px-2 py-0.5 text-[11px]',
    md: 'px-2.5 py-1 text-xs',
  };

  const variantStyles = {
    default: 'bg-slate-800 text-slate-300 border border-slate-700',
    primary: 'bg-blue-950/70 text-blue-400 border border-blue-800/80',
    success: 'bg-emerald-950/70 text-emerald-400 border border-emerald-800/80',
    warning: 'bg-amber-950/70 text-amber-400 border border-amber-800/80',
    danger: 'bg-rose-950/70 text-rose-400 border border-rose-800/80',
    info: 'bg-cyan-950/70 text-cyan-400 border border-cyan-800/80',
    purple: 'bg-purple-950/70 text-purple-300 border border-purple-800/80',
    outline: 'bg-transparent text-slate-300 border border-slate-700',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 font-medium rounded-full',
        sizeStyles[size],
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {pulse && (
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-current"></span>
        </span>
      )}
      {children}
    </span>
  );
};
