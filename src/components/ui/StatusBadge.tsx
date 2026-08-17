import React from 'react';
import { Badge } from './Badge';
import { OrderStatus, ExceptionStatus, ExceptionSeverity } from '../../types';

export interface StatusBadgeProps {
  status: OrderStatus | ExceptionStatus | ExceptionSeverity | string;
  className?: string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className, size = 'sm' }) => {
  switch (status) {
    case 'Pending':
      return <Badge variant="outline" size={size} className={className}>⏳ Pending</Badge>;
    case 'Picking':
      return <Badge variant="primary" pulse size={size} className={className}>👷 Picking</Badge>;
    case 'Packing':
      return <Badge variant="warning" size={size} className={className}>📦 Packing</Badge>;
    case 'QC Check':
      return <Badge variant="purple" size={size} className={className}>🔍 QC Check</Badge>;
    case 'Ready for Dispatch':
      return <Badge variant="info" size={size} className={className}>🚚 Ready for Dispatch</Badge>;
    case 'Dispatched':
      return <Badge variant="success" size={size} className={className}>✅ Dispatched</Badge>;
    case 'Healthy':
      return <Badge variant="success" size={size} className={className}>🟢 Healthy</Badge>;
    case 'Low Stock':
      return <Badge variant="warning" size={size} className={className}>🟡 Low Stock</Badge>;
    case 'Critical Stock':
      return <Badge variant="danger" pulse size={size} className={className}>🔴 Critical Stock</Badge>;
    case 'Out of Stock':
      return <Badge variant="danger" size={size} className={className}>⛔ Out of Stock</Badge>;
    case 'Open':
      return <Badge variant="danger" pulse size={size} className={className}>🚨 Open</Badge>;
    case 'Investigating':
      return <Badge variant="warning" size={size} className={className}>🔍 Investigating</Badge>;
    case 'Resolved':
      return <Badge variant="success" size={size} className={className}>✓ Resolved</Badge>;
    default:
      return <Badge variant="default" size={size} className={className}>{status}</Badge>;
  }
};
