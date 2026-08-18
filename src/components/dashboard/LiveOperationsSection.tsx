import React from 'react';
import { Card } from '../ui/Card';
import { StatusBadge } from '../ui/StatusBadge';
import { PriorityBadge } from '../ui/PriorityBadge';
import { ProgressBar } from '../ui/ProgressBar';
import { useWarehouse } from '../../context/WarehouseContext';
import { ArrowRight, Clock, UserCheck, Layers } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const LiveOperationsSection: React.FC = () => {
  const navigate = useNavigate();
  const { orders } = useWarehouse();
  // Display the top 4 live fulfillment orders
  const activeOrders = orders.slice(0, 4);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-blue-950 text-blue-400 border border-blue-800/80">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white font-display">
              Live Warehouse Operations
            </h2>
            <p className="text-xs text-slate-400">
              Real-time fulfillment tracking through picking, packing, and dispatch staging.
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate('/orders')}
          className="text-xs font-semibold text-blue-400 hover:text-blue-300 inline-flex items-center gap-1 hover:underline"
        >
          <span>View All Orders ({orders.length})</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {activeOrders.map((order) => {
          return (
            <Card
              key={order.id}
              onClick={() => navigate(`/orders/${order.id}`)}
              className="cursor-pointer glow-hover p-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2.5">
                  <div>
                    <span className="text-xs font-mono font-bold text-blue-400 hover:underline">
                      {order.orderNumber}
                    </span>
                    <h4 className="text-xs font-bold text-white truncate max-w-[130px] sm:max-w-[150px] mt-0.5">
                      {order.customer}
                    </h4>
                  </div>
                  <PriorityBadge priority={order.priority} size="sm" />
                </div>

                <div className="flex items-center justify-between my-2">
                  <StatusBadge status={order.status} size="sm" />
                  <span className="text-[11px] font-mono text-slate-300 font-medium">
                    ${order.totalValue.toLocaleString()}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="my-3">
                  <ProgressBar
                    value={order.progress}
                    label="Fulfillment Progress"
                    showPercent
                    size="sm"
                  />
                </div>
              </div>

              {/* Card Footer Metadata */}
              <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3 text-slate-500" />
                  <span className={order.slaMinutesRemaining < 30 ? 'text-rose-400 font-semibold' : ''}>
                    {order.slaMinutesRemaining}m left
                  </span>
                </span>
                {order.assignedPicker ? (
                  <span className="flex items-center gap-1 truncate max-w-[100px] text-slate-300">
                    <UserCheck className="w-3 h-3 text-blue-400" />
                    <span>{order.assignedPicker.split(' ')[0]}</span>
                  </span>
                ) : (
                  <span className="text-slate-500">Zone {order.zone}</span>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
