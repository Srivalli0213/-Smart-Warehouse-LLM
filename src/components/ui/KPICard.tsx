import React from 'react';
import { cn } from '../../utils/cn';
import { Card } from './Card';
import { TrendingUp, TrendingDown } from 'lucide-react';

export interface KPICardProps {
  title: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  badge?: string;
  badgeType?: 'success' | 'warning' | 'error' | 'info' | 'neutral';
  subtitle?: string;
  icon?: React.ReactNode;
  accentColor?: string;
  className?: string;
}

export const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  change,
  isPositive = true,
  badge,
  badgeType = 'neutral',
  subtitle,
  icon,
  className,
}) => {
  const getBadgeClass = () => {
    switch (badgeType) {
      case 'success':
        return 'text-emerald-400 bg-emerald-950/70 border border-emerald-800/80';
      case 'error':
        return 'text-rose-400 bg-rose-950/70 border border-rose-800/80';
      case 'warning':
        return 'text-amber-400 bg-amber-950/70 border border-amber-800/80';
      case 'info':
        return 'text-cyan-400 bg-cyan-950/70 border border-cyan-800/80';
      case 'neutral':
      default:
        return 'text-slate-300 bg-slate-800/80 border border-slate-700/80';
    }
  };

  return (
    <Card className={cn('p-4 sm:p-5 relative overflow-hidden group hover:border-slate-600 transition-all flex flex-col justify-between', className)}>
      <div>
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">{title}</p>
          {icon && (
            <div className="p-2 rounded-lg bg-slate-900/90 text-blue-400 border border-slate-800 group-hover:scale-105 transition-transform flex-shrink-0">
              {icon}
            </div>
          )}
        </div>

        <div className="mt-2 flex items-baseline gap-2.5 flex-wrap">
          <span className="text-2xl sm:text-3xl font-bold text-white font-display tracking-tight">{value}</span>
          
          {badge ? (
            <span className={cn('inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-full', getBadgeClass())}>
              {badge}
            </span>
          ) : change ? (
            <span
              className={cn(
                'inline-flex items-center text-xs font-semibold px-1.5 py-0.5 rounded',
                isPositive ? 'text-emerald-400 bg-emerald-950/60' : 'text-rose-400 bg-rose-950/60'
              )}
            >
              {isPositive ? <TrendingUp className="w-3 h-3 mr-0.5" /> : <TrendingDown className="w-3 h-3 mr-0.5" />}
              {change}
            </span>
          ) : null}
        </div>
      </div>

      {subtitle && <p className="text-[11px] text-slate-400 mt-2.5 pt-2 border-t border-slate-800/60 leading-tight">{subtitle}</p>}
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-blue-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
    </Card>
  );
};

