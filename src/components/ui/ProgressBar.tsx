import React from 'react';
import { cn } from '../../utils/cn';

export interface ProgressBarProps {
  value: number; // 0 to 100
  max?: number;
  label?: string;
  showPercent?: boolean;
  color?: 'blue' | 'emerald' | 'amber' | 'rose' | 'auto';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  label,
  showPercent = false,
  color = 'auto',
  size = 'md',
  className,
}) => {
  const percentage = Math.min(Math.max(Math.round((value / max) * 100), 0), 100);

  const getAutoColor = (pct: number) => {
    if (pct >= 80) return 'bg-emerald-500 shadow-glow-emerald';
    if (pct >= 50) return 'bg-blue-500 shadow-glow-sm';
    if (pct >= 25) return 'bg-amber-500 shadow-glow-amber';
    return 'bg-rose-500 shadow-glow-rose';
  };

  const colorStyles = {
    blue: 'bg-blue-500',
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-500',
    rose: 'bg-rose-500',
    auto: getAutoColor(percentage),
  };

  const sizeStyles = {
    xs: 'h-1.5',
    sm: 'h-2',
    md: 'h-2.5',
    lg: 'h-3.5',
  };

  return (
    <div className={cn('w-full', className)}>
      {(label || showPercent) && (
        <div className="flex justify-between items-center mb-1 text-xs text-slate-400 font-medium">
          {label && <span>{label}</span>}
          {showPercent && <span className="font-mono text-slate-300">{percentage}%</span>}
        </div>
      )}
      <div className={cn('w-full bg-slate-800 rounded-full overflow-hidden border border-slate-700/50', sizeStyles[size])}>
        <div
          className={cn('h-full rounded-full transition-all duration-500 ease-out', colorStyles[color])}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};
