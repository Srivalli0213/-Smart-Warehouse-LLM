import React from 'react';
import { cn } from '../../utils/cn';
import { PackageOpen } from 'lucide-react';
import { Button } from './Button';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
}) => {
  return (
    <div className={cn('flex flex-col items-center justify-center p-8 sm:p-12 text-center rounded-xl border border-dashed border-slate-800 bg-slate-900/30', className)}>
      <div className="p-3.5 rounded-2xl bg-slate-800/80 text-slate-400 border border-slate-700/60 mb-4 shadow-inner">
        {icon || <PackageOpen className="w-8 h-8 text-blue-400" />}
      </div>
      <h3 className="text-base font-semibold text-slate-200 font-display">{title}</h3>
      <p className="text-xs text-slate-400 max-w-sm mt-1 mb-5">{description}</p>
      {actionLabel && onAction && (
        <Button size="sm" variant="secondary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
