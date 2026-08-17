import React from 'react';
import { cn } from '../../utils/cn';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glowHover?: boolean;
  borderAccent?: 'none' | 'blue' | 'rose' | 'amber' | 'emerald';
}

export const Card: React.FC<CardProps> = ({
  children,
  className,
  glowHover = false,
  borderAccent = 'none',
  ...props
}) => {
  const borderAccents = {
    none: 'border-warehouse-border',
    blue: 'border-blue-500/40 shadow-glow-sm',
    rose: 'border-rose-500/40 shadow-glow-rose',
    amber: 'border-amber-500/40 shadow-glow-amber',
    emerald: 'border-emerald-500/40 shadow-glow-emerald',
  };

  return (
    <div
      className={cn(
        'bg-warehouse-card rounded-xl border p-5 transition-all duration-200',
        borderAccents[borderAccent],
        glowHover && 'glow-hover',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className,
  ...props
}) => (
  <div className={cn('flex items-center justify-between pb-4 border-b border-warehouse-border/60 mb-4', className)} {...props}>
    {children}
  </div>
);

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({
  children,
  className,
  ...props
}) => (
  <h3 className={cn('text-base font-semibold text-white font-display flex items-center gap-2', className)} {...props}>
    {children}
  </h3>
);

export const CardDescription: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({
  children,
  className,
  ...props
}) => (
  <p className={cn('text-xs text-slate-400 mt-0.5', className)} {...props}>
    {children}
  </p>
);

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className,
  ...props
}) => (
  <div className={cn('', className)} {...props}>
    {children}
  </div>
);

export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className,
  ...props
}) => (
  <div className={cn('pt-4 mt-4 border-t border-warehouse-border/60 flex items-center justify-end gap-3', className)} {...props}>
    {children}
  </div>
);
