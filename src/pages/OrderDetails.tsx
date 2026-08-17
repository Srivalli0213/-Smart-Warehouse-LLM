import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageHeader } from '../components/layout/PageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { PriorityBadge } from '../components/ui/PriorityBadge';
import { StatusBadge } from '../components/ui/StatusBadge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { mockOrders } from '../data/mockData';
import {
  ArrowLeft,
  Clock,
  Building,
  MapPin,
  User,
  ShieldAlert,
  Sparkles,
  CheckCircle2,
  CircleDot,
  Circle,
  Truck,
  Box,
  BrainCircuit,
  PackageCheck
} from 'lucide-react';
import { useToast } from '../components/ui/Toast';

export const OrderDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();

  // Find order or default to first order (1042)
  const order = mockOrders.find((o) => o.id === id) || mockOrders[0];

  const timelineSteps = [
    { label: 'Created', time: '14:20', status: 'completed' },
    { label: 'Priority Determined', time: '14:22', status: 'completed' },
    { label: 'Inventory Allocated', time: '14:25', status: order.status === 'Pending' ? 'current' : 'completed' },
    { label: 'Picking', time: '14:35', status: order.status === 'Picking' ? 'current' : order.status === 'Pending' ? 'upcoming' : 'completed' },
    { label: 'Packing', time: '14:55', status: order.status === 'Packing' ? 'current' : ['Ready for Dispatch', 'Dispatched', 'QC Check'].includes(order.status) ? 'completed' : 'upcoming' },
    { label: 'Quality Check', time: '15:10', status: order.status === 'QC Check' ? 'current' : ['Ready for Dispatch', 'Dispatched'].includes(order.status) ? 'completed' : 'upcoming' },
    { label: 'Dispatch', time: '15:30', status: order.status === 'Ready for Dispatch' ? 'current' : order.status === 'Dispatched' ? 'completed' : 'upcoming' },
  ];

  const handleSimulateExpedite = () => {
    toast.success('Order Expedited', `Prioritized Order #${order.id} in Zone ${order.zone} fast-lane picking queue.`);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Navigation Breadcrumb & Header */}
      <div>
        <button
          onClick={() => navigate('/orders')}
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white mb-3 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Orders</span>
        </button>

        <PageHeader
          title={
            <div className="flex items-center gap-3">
              <span>Order #{order.id}</span>
              <PriorityBadge priority={order.priority} size="md" />
              <StatusBadge status={order.status} size="md" />
            </div>
          }
          subtitle={`Customer: ${order.customer} • Destination: ${order.destination}`}
          actions={
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/allocation')}
                icon={<BrainCircuit className="w-4 h-4 text-cyan-400" />}
              >
                AI Allocation View
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleSimulateExpedite}
              >
                Expedite Order
              </Button>
            </>
          }
        />
      </div>

      {/* Fulfillment Timeline */}
      <Card className="p-5">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-4 flex items-center gap-2">
          <Truck className="w-4 h-4 text-blue-400" />
          Fulfillment Timeline Progression
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 relative">
          {timelineSteps.map((step, idx) => {
            const isCompleted = step.status === 'completed';
            const isCurrent = step.status === 'current';

            return (
              <div
                key={step.label}
                className={`p-3 rounded-xl border flex flex-col justify-between transition-all ${
                  isCurrent
                    ? 'border-blue-500 bg-blue-950/40 shadow-glow-sm'
                    : isCompleted
                    ? 'border-emerald-800/80 bg-emerald-950/20'
                    : 'border-slate-800 bg-slate-900/40 opacity-50'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono text-slate-400">Step {idx + 1}</span>
                  {isCompleted ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : isCurrent ? (
                    <CircleDot className="w-4 h-4 text-blue-400 animate-pulse" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-600" />
                  )}
                </div>

                <div>
                  <h4
                    className={`text-xs font-bold ${
                      isCurrent ? 'text-blue-300' : isCompleted ? 'text-emerald-200' : 'text-slate-400'
                    }`}
                  >
                    {step.label}
                  </h4>
                  <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
                    {step.time}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Order Items & Allocation Table */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-0 overflow-hidden border-slate-800">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
              <div>
                <h3 className="text-sm font-bold text-white font-display">
                  Order Line Items & Allocation Breakdown
                </h3>
                <p className="text-xs text-slate-400">
                  {order.items.length} SKUs requested • Total Value: ${order.totalValue.toLocaleString()}
                </p>
              </div>
              <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-800 text-slate-300 border border-slate-700">
                Zone {order.zone}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-900/90 text-slate-400 font-semibold border-b border-slate-800 uppercase text-[10px] tracking-wider">
                    <th className="py-3 px-4">SKU / Item</th>
                    <th className="py-3 px-4">Location</th>
                    <th className="py-3 px-4">Qty Ordered</th>
                    <th className="py-3 px-4">Allocated</th>
                    <th className="py-3 px-4">Unit Price</th>
                    <th className="py-3 px-4">Total</th>
                    <th className="py-3 px-4">Allocation Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {order.items.map((item) => (
                    <tr key={item.sku} className="hover:bg-slate-800/40">
                      <td className="py-3 px-4">
                        <span className="font-mono font-bold text-blue-400">{item.sku}</span>
                        <p className="text-xs font-medium text-slate-200">{item.productName}</p>
                      </td>
                      <td className="py-3 px-4 font-mono text-cyan-400">
                        {item.location}
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-slate-200">
                        {item.quantity} units
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold">
                        <span
                          className={
                            item.allocated < item.quantity ? 'text-rose-400 font-bold' : 'text-emerald-400'
                          }
                        >
                          {item.allocated} units
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-400">
                        ${item.unitPrice.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-slate-200">
                        ${(item.quantity * item.unitPrice).toFixed(2)}
                      </td>
                      <td className="py-3 px-4">
                        {item.status === 'Allocated' ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                            <CheckCircle2 className="w-3 h-3" /> Allocated (100%)
                          </span>
                        ) : item.status === 'Partial' ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-800 animate-pulse">
                            <CircleDot className="w-3 h-3" /> Partial ({item.allocated}/{item.quantity})
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-400 bg-rose-950/80 px-2 py-0.5 rounded border border-rose-800">
                            <ShieldAlert className="w-3 h-3" /> Blocked (0 units)
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* AI Decision Intelligence Notice */}
          <Card className="p-4 border-cyan-500/30 bg-gradient-to-r from-blue-950/30 to-indigo-950/30">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-cyan-950 text-cyan-300 border border-cyan-800/80">
                <BrainCircuit className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  AI Decision Intelligence Context
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  This order was evaluated by the multi-criteria allocation engine with priority weight of <strong>0.92</strong>.
                  Customer SLA agreement dictates priority dispatch for partial batches ≥ 70%.
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Right 1 Col: Metadata Cards */}
        <div className="space-y-6">
          {/* Customer & Order Metadata */}
          <Card className="p-5 space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-2">
              Order Attributes
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Order Number:</span>
                <span className="font-mono font-bold text-white">{order.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Customer Tier:</span>
                <span className="font-semibold text-cyan-400">{order.companyTier}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Total Order Value:</span>
                <span className="font-mono font-bold text-emerald-400">${order.totalValue.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">SLA Deadline:</span>
                <span className="font-semibold text-white">{order.slaDeadline}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">SLA Urgency:</span>
                <span className="font-mono font-bold text-rose-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {order.slaMinutesRemaining} mins remaining
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Assigned Picker:</span>
                <span className="font-medium text-slate-200 flex items-center gap-1">
                  <User className="w-3 h-3 text-blue-400" />
                  {order.assignedPicker || 'Queue Staging'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Primary Zone:</span>
                <span className="font-bold text-white">Zone {order.zone}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800">
              <ProgressBar
                value={order.progress}
                label="Overall Progress"
                showPercent
                size="sm"
              />
            </div>
          </Card>

          {/* AI Risk Score Analysis */}
          <Card
            className={`p-5 ${
              order.riskScore > 75
                ? 'border-rose-500/40 bg-gradient-to-b from-rose-950/20 to-warehouse-card'
                : 'border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                AI Risk Score
              </span>
              <span className="text-base font-bold font-mono text-rose-400">{order.riskScore} / 100</span>
            </div>

            <p className="text-xs text-slate-300 mb-3 leading-snug">
              {order.riskReason || 'Normal operational trajectory with low probability of SLA breach.'}
            </p>

            <Button
              variant="outline"
              size="sm"
              className="w-full text-xs"
              onClick={() => navigate('/allocation')}
            >
              Resolve Allocation Conflicts
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
};
