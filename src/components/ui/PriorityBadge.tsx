import React from 'react';
import { Badge } from './Badge';
import { PriorityLevel } from '../../types';

export interface PriorityBadgeProps {
  priority: PriorityLevel | string;
  className?: string;
  size?: 'sm' | 'md';
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority, className, size = 'sm' }) => {
  switch (priority) {
    case 'Critical':
      return (
        <Badge variant="danger" pulse size={size} className={className}>
          <span className="font-semibold tracking-wide">CRITICAL</span>
        </Badge>
      );
    case 'High':
      return (
        <Badge variant="warning" size={size} className={className}>
          <span className="font-semibold">HIGH</span>
        </Badge>
      );
    case 'Medium':
      return (
        <Badge variant="info" size={size} className={className}>
          <span>MEDIUM</span>
        </Badge>
      );
    case 'Low':
      return (
        <Badge variant="success" size={size} className={className}>
          <span>LOW</span>
        </Badge>
      );
    default:
      return (
        <Badge variant="default" size={size} className={className}>
          <span>{priority}</span>
        </Badge>
      );
  }
};
