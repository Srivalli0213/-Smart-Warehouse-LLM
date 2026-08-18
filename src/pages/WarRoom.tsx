import React, { useState, useMemo } from 'react';
import { PageHeader } from '../components/layout/PageHeader';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';
import { useWarehouse } from '../context/WarehouseContext';
import { PriorityBadge } from '../components/ui/PriorityBadge';
import { StatusBadge } from '../components/ui/StatusBadge';
import { ProgressBar } from '../components/ui/ProgressBar';
import {
  INITIAL_WAR_ROOM_INCIDENT,
  INITIAL_WAR_ROOM_ACTIONS,
  INITIAL_TIMELINE_EVENTS,
  calculateSimulationMetrics,
  getAffectedOrdersList
} from '../services/warRoomService';
import { WarRoomAction, WarRoomIncident, IncidentTimelineEvent } from '../types';
import {
  Zap,
  Sparkles,
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  ShieldAlert,
  ShieldCheck,
  Cpu,
  Layers,
  ArrowDown,
  UserCheck,
  Truck,
  RotateCcw,
  Sliders,
  XCircle,
  Check,
  Play,
  Flame,
  Activity,
  Boxes,
  Users,
  Eye,
  RefreshCw
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const WarRoom: React.FC = () => {
  const toast = useToast();
  const navigate = useNavigate();
  const { orders, skus, pickers, executeWarRoomResolution, resetWarRoomIncident, isWarRoomActive } = useWarehouse();

  // Local War Room State
  const [incident, setIncident] = useState<WarRoomIncident>(INITIAL_WAR_ROOM_INCIDENT);
  const [actions, setActions] = useState<WarRoomAction[]>(INITIAL_WAR_ROOM_ACTIONS);
  const [timeline, setTimeline] = useState<IncidentTimelineEvent[]>(INITIAL_TIMELINE_EVENTS);
  const [hasSimulated, setHasSimulated] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [isResolved, setIsResolved] = useState(!isWarRoomActive);
  const [selectedActionForEdit, setSelectedActionForEdit] = useState<WarRoomAction | null>(null);
  const [editParamValue, setEditParamValue] = useState<string | number>('');

  // Live affected orders calculation
  const affectedOrders = useMemo(() => getAffectedOrdersList(orders), [orders]);

  // Dynamic simulation metrics
  const simMetrics = useMemo(() => calculateSimulationMetrics(actions), [actions]);

  // Handle Simulate & Resolve CTA
  const handleSimulate = () => {
    setIsSimulating(true);
    setTimeout(() => {
      setIsSimulating(false);
      setHasSimulated(true);
      setTimeline((prev) =>
        prev.map((t) =>
          t.id === 'TL-5'
            ? { ...t, status: 'done', time: '12:06 PM' }
            : t.id === 'TL-6'
            ? { ...t, status: 'active', time: '12:07 PM' }
            : t
        )
      );
      toast.success(
        'War Room Simulation Complete',
        'Computed multi-action combinatorial outcome. Fulfillment improves from 81% to 93%.'
      );
    }, 900);
  };

  // Handle Approve All
  const handleApproveAll = () => {
    setIsExecuting(true);
    setTimeline((prev) =>
      prev.map((t) =>
        t.id === 'TL-6'
          ? { ...t, status: 'done', time: '12:07 PM' }
          : t.id === 'TL-7'
          ? { ...t, status: 'active', time: '12:08 PM' }
          : t
      )
    );

    setTimeout(() => {
      // Execute state changes in central WarehouseContext
      executeWarRoomResolution(actions);
      setIsExecuting(false);
      setIsResolved(true);
      setTimeline((prev) =>
        prev.map((t) => ({
          ...t,
          status: 'done',
          time: t.time === 'Pending' ? '12:09 PM' : t.time
        }))
      );
      toast.success(
        'Incident Successfully Resolved',
        'All 5 operational actions executed. SKU-204 reallocated, Zone C routes optimized, and PO-8842 staged.'
      );
    }, 1200);
  };

  // Handle Single Action Approve
  const handleToggleApprove = (actionId: string) => {
    setActions((prev) =>
      prev.map((a) => (a.id === actionId ? { ...a, status: 'approved' } : a))
    );
    toast.info('Action Approved', `Action ${actionId} included in response plan.`);
  };

  // Handle Single Action Reject
  const handleRejectAction = (actionId: string) => {
    setActions((prev) =>
      prev.map((a) => (a.id === actionId ? { ...a, status: 'rejected' } : a))
    );
    toast.warning('Action Excluded', `Action ${actionId} rejected. Simulation metrics dynamically updated.`);
  };

  // Open Edit Modal
  const handleOpenEdit = (action: WarRoomAction) => {
    setSelectedActionForEdit(action);
    setEditParamValue(action.editableParam?.value || '');
  };

  // Save Edit Param
  const handleSaveEdit = () => {
    if (!selectedActionForEdit) return;
    setActions((prev) =>
      prev.map((a) =>
        a.id === selectedActionForEdit.id
          ? {
              ...a,
              status: 'modified',
              editableParam: a.editableParam
                ? { ...a.editableParam, value: editParamValue }
                : undefined
            }
          : a
      )
    );
    setSelectedActionForEdit(null);
    toast.info('Action Parameter Modified', 'Simulation metrics dynamically recomputed.');
  };

  // Replay / Reset Demo
  const handleResetDemo = () => {
    resetWarRoomIncident();
    setActions(INITIAL_WAR_ROOM_ACTIONS);
    setTimeline(INITIAL_TIMELINE_EVENTS);
    setHasSimulated(false);
    setIsResolved(false);
    toast.info('Incident Re-Armed', 'Loaded active incident telemetry for SKU-204 & Zone C.');
  };

  return (
    <div className="space-y-7 pb-16">
      {/* 1. Header & Emergency Command Banner */}
      <PageHeader
        title={
          <div className="flex items-center gap-3 flex-wrap">
            <div className="p-2 rounded-xl bg-rose-950 text-rose-400 border border-rose-800 shadow-glow-rose">
              <Zap className="w-5 h-5 animate-pulse" />
            </div>
            <span className="text-xl sm:text-2xl font-bold font-display text-white">
              ⚡ AI War Room
            </span>
            <span
              className={`text-xs font-mono font-bold px-3 py-1 rounded-full flex items-center gap-1.5 ${
                isResolved
                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                  : 'bg-rose-950 text-rose-300 border border-rose-800 animate-pulse'
              }`}
            >
              {isResolved ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  INCIDENT RESOLVED
                </>
              ) : (
                <>
                  <Flame className="w-3.5 h-3.5 text-rose-400" />
                  1 CRITICAL INCIDENT ACTIVE
                </>
              )}
            </span>
          </div>
        }
        subtitle="Detect, simulate and resolve critical warehouse incidents."
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              icon={<RotateCcw className="w-3.5 h-3.5" />}
              onClick={handleResetDemo}
            >
              Replay Incident Demo
            </Button>
            {!isResolved && (
              <Button
                variant="ai"
                size="sm"
                icon={<Play className="w-4 h-4" />}
                loading={isSimulating}
                onClick={handleSimulate}
                className="font-bold shadow-glow-sm"
              >
                ⚡ Simulate & Resolve
              </Button>
            )}
          </div>
        }
      />

      {/* 2. Top 5 Command Center Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
          <span className="text-xs text-slate-400 block font-medium">Active Incidents</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className={`text-2xl font-bold font-mono ${isResolved ? 'text-emerald-400' : 'text-rose-400'}`}>
              {isResolved ? '0' : '3'}
            </span>
            <span className="text-[10px] text-slate-400 font-medium">
              {isResolved ? 'All clear' : '2 minor, 1 critical'}
            </span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
          <span className="text-xs text-slate-400 block font-medium">Critical Incidents</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className={`text-2xl font-bold font-mono ${isResolved ? 'text-slate-400' : 'text-rose-500'}`}>
              {isResolved ? '0' : '1'}
            </span>
            <span className="text-[10px] text-rose-400 font-medium">
              {isResolved ? 'None' : 'SKU-204 Shortage'}
            </span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
          <span className="text-xs text-slate-400 block font-medium">Orders At Risk</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className={`text-2xl font-bold font-mono ${isResolved ? 'text-emerald-400' : 'text-amber-400'}`}>
              {isResolved ? '0' : '8'}
            </span>
            <span className="text-[10px] text-slate-400 font-medium">
              {isResolved ? 'Stabilized' : '3 Critical Tier'}
            </span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
          <span className="text-xs text-slate-400 block font-medium">SLA Breach Risk</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className={`text-2xl font-bold font-mono ${isResolved ? 'text-emerald-400' : 'text-rose-400'}`}>
              {isResolved ? '19%' : '68%'}
            </span>
            <span className={`text-[10px] font-semibold ${isResolved ? 'text-emerald-400' : 'text-rose-400'}`}>
              {isResolved ? '↓ 49% reduced' : '↑ High risk'}
            </span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
          <span className="text-xs text-slate-400 block font-medium">AI Response Confidence</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold font-mono text-cyan-400">91%</span>
            <span className="text-[10px] text-cyan-300 font-medium">Deterministic Model</span>
          </div>
        </div>
      </div>

      {/* 3. Resolution Celebration Banner (when resolved) */}
      {isResolved && (
        <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-950/80 via-slate-900 to-cyan-950/80 border border-emerald-500/60 shadow-glow-emerald animate-fadeIn space-y-4">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3.5">
              <div className="p-3 rounded-xl bg-emerald-900/80 text-emerald-400 border border-emerald-700">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-white font-display">
                  ✅ Incident Resolved & Validated
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 mt-1">
                  SKU-204 inventory conflict and related SLA risks have been resolved.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/orders')}
              >
                View Updated Orders
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/inventory')}
              >
                View Inventory
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 border-t border-emerald-800/40 text-xs">
            <div className="p-2.5 rounded bg-slate-950/60 border border-emerald-900/60">
              <span className="text-slate-400 block text-[11px]">Affected Orders</span>
              <span className="text-sm font-mono font-bold text-emerald-400">8 → 0 Unresolved</span>
            </div>
            <div className="p-2.5 rounded bg-slate-950/60 border border-emerald-900/60">
              <span className="text-slate-400 block text-[11px]">SLA Risk</span>
              <span className="text-sm font-mono font-bold text-emerald-400">68% → 19%</span>
            </div>
            <div className="p-2.5 rounded bg-slate-950/60 border border-emerald-900/60">
              <span className="text-slate-400 block text-[11px]">Inventory Conflict</span>
              <span className="text-sm font-mono font-bold text-emerald-400">Resolved (Allocated)</span>
            </div>
            <div className="p-2.5 rounded bg-slate-950/60 border border-emerald-900/60">
              <span className="text-slate-400 block text-[11px]">Zone C Congestion</span>
              <span className="text-sm font-mono font-bold text-emerald-400">Delay ↓ 15% (Normalized)</span>
            </div>
            <div className="p-2.5 rounded bg-slate-950/60 border border-emerald-900/60">
              <span className="text-slate-400 block text-[11px]">Replenishment</span>
              <span className="text-sm font-mono font-bold text-cyan-400">PO-8842 Staged (250u)</span>
            </div>
          </div>
        </div>
      )}

      {/* 4. Critical Incident Overview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left: Incident Details */}
        <Card className="border-rose-500/50 bg-gradient-to-b from-rose-950/20 to-slate-900/90 shadow-glow-rose">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertOctagon className="w-5 h-5 text-rose-400" />
                <CardTitle className="text-rose-200">🚨 Critical Warehouse Incident</CardTitle>
              </div>
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-800">
                {incident.id}
              </span>
            </div>
          </CardHeader>

          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-bold text-white font-display">
                {incident.primarySKU} Inventory Shortage
              </h4>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Sudden order demand exceeds available stock in Zone C high-density racks.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Available</span>
                <span className="text-lg font-mono font-bold text-amber-400">{incident.availableUnits} units</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Demand</span>
                <span className="text-lg font-mono font-bold text-rose-400">{incident.demandedUnits} units</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950/80 border border-rose-900/60 bg-rose-950/20">
                <span className="text-[10px] uppercase font-bold text-rose-300 block">Shortage</span>
                <span className="text-lg font-mono font-bold text-rose-400">-{incident.shortageUnits} units</span>
              </div>
            </div>

            <div className="flex justify-between items-center text-xs pt-2 border-t border-slate-800 text-slate-300">
              <span>Affected Orders: <strong className="text-white font-mono">{incident.affectedOrdersCount}</strong></span>
              <span>Critical Orders: <strong className="text-rose-400 font-mono">{incident.criticalOrdersCount}</strong></span>
              <span>Current SLA Risk: <strong className="text-rose-400 font-mono">{incident.currentSlaRisk}%</strong></span>
            </div>
          </div>
        </Card>

        {/* Right: Zone C Congestion Telemetry */}
        <Card className="border-amber-500/50 bg-gradient-to-b from-amber-950/20 to-slate-900/90 shadow-glow-amber">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                <CardTitle className="text-amber-200">⚠️ Zone C Picking Bottleneck</CardTitle>
              </div>
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-800">
                Zone C (High-Density)
              </span>
            </div>
          </CardHeader>

          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-bold text-white font-display">
                Cascading Narrow-Aisle Congestion
              </h4>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                4 pickers are queued in Aisles C-02 to C-04 attempting simultaneous picks for SKU-204.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Active Pickers</span>
                <span className="text-lg font-mono font-bold text-cyan-400">{incident.zoneActivePickers}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Pending Orders</span>
                <span className="text-lg font-mono font-bold text-amber-400">{incident.zonePendingOrders}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950/80 border border-amber-900/60 bg-amber-950/20">
                <span className="text-[10px] uppercase font-bold text-amber-300 block">Picking Delay</span>
                <span className="text-lg font-mono font-bold text-amber-400">+{incident.pickingDelayPercent}%</span>
              </div>
            </div>

            <div className="flex justify-between items-center text-xs pt-2 border-t border-slate-800 text-slate-300">
              <span>Aisle Density: <strong className="text-amber-400 font-mono">88% (Critical)</strong></span>
              <span>Throughput: <strong className="text-slate-200 font-mono">14 picks/hr</strong></span>
              <span>Queue Status: <strong className="text-rose-400 font-mono">Stalled</strong></span>
            </div>
          </div>
        </Card>
      </div>

      {/* 5. Visual Incident Causal Chain Diagram */}
      <Card className="border-slate-800 bg-slate-900/80">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-cyan-400" />
            <CardTitle>AI Incident Analysis & Root Cause Propagation</CardTitle>
          </div>
        </CardHeader>

        <div className="space-y-4">
          {/* Causal Chain Visualization */}
          <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800/90 overflow-x-auto">
            <div className="flex items-center justify-between min-w-[700px] gap-2 text-center text-xs">
              <div className="flex-1 p-3 rounded-lg bg-rose-950/60 border border-rose-800/80">
                <Boxes className="w-5 h-5 text-rose-400 mx-auto mb-1" />
                <span className="font-bold text-rose-200 block">Inventory Shortage</span>
                <span className="text-[10px] text-slate-300">SKU-204 (7 of 15 units)</span>
              </div>

              <ArrowRight className="w-4 h-4 text-cyan-400 flex-shrink-0" />

              <div className="flex-1 p-3 rounded-lg bg-amber-950/60 border border-amber-800/80">
                <Layers className="w-5 h-5 text-amber-400 mx-auto mb-1" />
                <span className="font-bold text-amber-200 block">Allocation Conflict</span>
                <span className="text-[10px] text-slate-300">Orders #1042 vs #1043</span>
              </div>

              <ArrowRight className="w-4 h-4 text-cyan-400 flex-shrink-0" />

              <div className="flex-1 p-3 rounded-lg bg-rose-950/60 border border-rose-800/80">
                <Flame className="w-5 h-5 text-rose-400 mx-auto mb-1" />
                <span className="font-bold text-rose-200 block">Critical Orders At Risk</span>
                <span className="text-[10px] text-slate-300">3 Tier-1 Enterprise SLAs</span>
              </div>

              <ArrowRight className="w-4 h-4 text-cyan-400 flex-shrink-0" />

              <div className="flex-1 p-3 rounded-lg bg-amber-950/60 border border-amber-800/80">
                <Users className="w-5 h-5 text-amber-400 mx-auto mb-1" />
                <span className="font-bold text-amber-200 block">Picking Congestion</span>
                <span className="text-[10px] text-slate-300">Zone C (+27% Delay)</span>
              </div>

              <ArrowRight className="w-4 h-4 text-cyan-400 flex-shrink-0" />

              <div className="flex-1 p-3 rounded-lg bg-rose-950/80 border border-rose-700">
                <AlertOctagon className="w-5 h-5 text-rose-400 mx-auto mb-1" />
                <span className="font-bold text-rose-100 block">SLA Risk Spike</span>
                <span className="text-[10px] text-rose-300 font-mono">68% Breach Probability</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-1">
            <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 space-y-1">
              <span className="font-bold text-cyan-300 uppercase tracking-wider text-[10px] block">
                Primary Cause
              </span>
              <p className="text-slate-200 font-medium">
                SKU-204 inventory stockout triggered by simultaneous dispatch requests from Nexus Retail and Global Logistics.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 space-y-1">
              <span className="font-bold text-amber-300 uppercase tracking-wider text-[10px] block">
                Contributing Factors
              </span>
              <ul className="text-slate-300 space-y-0.5 list-disc list-inside">
                <li>Zone C high rack density bottleneck (88% picker utilization)</li>
                <li>Tight SLA expiration window (&lt; 14 mins on Order #1042)</li>
              </ul>
            </div>
          </div>
        </div>
      </Card>

      {/* 6. Live Affected Orders Table */}
      <Card className="border-slate-800">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-400" />
              <CardTitle>Affected Live Orders</CardTitle>
            </div>
            <span className="text-xs text-slate-400">
              {affectedOrders.length} orders impacted by SKU-204 shortage
            </span>
          </div>
        </CardHeader>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Order</th>
                <th className="px-4 py-2.5 font-semibold">Customer</th>
                <th className="px-4 py-2.5 font-semibold">Priority</th>
                <th className="px-4 py-2.5 font-semibold text-right">Required</th>
                <th className="px-4 py-2.5 font-semibold text-right">Available</th>
                <th className="px-4 py-2.5 font-semibold">SLA Window</th>
                <th className="px-4 py-2.5 font-semibold text-right">Risk Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {affectedOrders.map((ord) => (
                <tr key={ord.orderId} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-4 py-2.5 font-mono font-bold text-cyan-300">
                    {ord.orderNumber}
                  </td>
                  <td className="px-4 py-2.5 text-slate-200 font-medium">
                    {ord.customer}
                  </td>
                  <td className="px-4 py-2.5">
                    <PriorityBadge priority={ord.priority} size="sm" />
                  </td>
                  <td className="px-4 py-2.5 font-mono font-bold text-right text-slate-200">
                    {ord.required} units
                  </td>
                  <td className="px-4 py-2.5 font-mono font-bold text-right text-amber-400">
                    {ord.available} units
                  </td>
                  <td className="px-4 py-2.5 font-semibold text-slate-300">
                    {ord.sla}
                  </td>
                  <td className="px-4 py-2.5 font-mono font-bold text-right text-rose-400">
                    {ord.riskScore}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* 7. 🤖 AI Response Plan (5 Multi-Action Recommendation Cards) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/90 p-4 rounded-xl border border-cyan-500/40 shadow-glow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-950 text-cyan-400 border border-cyan-800">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white font-display flex items-center gap-2">
                🤖 AI Multi-Action Response Plan
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800">
                  {actions.filter((a) => a.status === 'approved' || a.status === 'modified').length} of {actions.length} Active
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Combinatorial execution plan formulated to protect SLAs and normalize Zone C throughput.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isResolved && (
              <Button
                variant="ai"
                size="sm"
                icon={<Play className="w-4 h-4" />}
                loading={isSimulating}
                onClick={handleSimulate}
                className="shadow-glow-sm font-semibold"
              >
                {hasSimulated ? 'Re-Run Simulation' : '⚡ Simulate & Resolve'}
              </Button>
            )}
          </div>
        </div>

        {/* 5 Action Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {actions.map((act) => {
            const isApproved = act.status === 'approved';
            const isModified = act.status === 'modified';
            const isRejected = act.status === 'rejected';

            return (
              <div
                key={act.id}
                className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
                  isRejected
                    ? 'opacity-50 border-slate-800 bg-slate-950/60'
                    : isModified
                    ? 'border-cyan-500/60 bg-cyan-950/10 shadow-glow-sm'
                    : 'border-slate-800 bg-slate-900/90 hover:border-slate-700'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="h-6 w-6 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800 text-xs font-mono font-bold flex items-center justify-center">
                        {act.actionNumber}
                      </span>
                      <h4 className="text-xs font-bold text-white font-display">
                        {act.title}
                      </h4>
                    </div>
                    <span
                      className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        isRejected
                          ? 'bg-rose-950 text-rose-400 border border-rose-800'
                          : isModified
                          ? 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                          : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      }`}
                    >
                      {act.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 font-medium leading-relaxed">
                    <strong className="text-slate-400 uppercase text-[10px] block mb-0.5">Reason:</strong>
                    {act.reason}
                  </p>

                  <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] text-slate-400 uppercase font-bold">Confidence:</span>
                      <span className="font-mono font-bold text-cyan-400">{act.confidence}%</span>
                    </div>
                    <ProgressBar value={act.confidence} size="sm" color="blue" />
                    <p className="text-[11px] text-emerald-400 font-semibold pt-1 border-t border-slate-800">
                      ⚡ Expected Impact: {act.expectedImpact}
                    </p>
                  </div>

                  <div className="text-[10px] text-slate-400 space-y-0.5">
                    <div><span className="text-slate-500">Current:</span> {act.currentState}</div>
                    <div><span className="text-cyan-400">Target:</span> {act.expectedState}</div>
                  </div>
                </div>

                {/* Card Action Buttons (Approve, Modify, Reject) */}
                <div className="pt-3 mt-3 border-t border-slate-800 flex items-center gap-1.5">
                  {!isRejected ? (
                    <>
                      <Button
                        size="sm"
                        variant={isApproved ? 'outline' : 'primary'}
                        className="flex-1 text-xs"
                        onClick={() => handleToggleApprove(act.id)}
                      >
                        {isApproved ? 'Approved ✓' : 'Approve'}
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        className="text-xs"
                        icon={<Sliders className="w-3 h-3" />}
                        onClick={() => handleOpenEdit(act)}
                      >
                        Modify
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-xs text-rose-400 hover:text-rose-300"
                        onClick={() => handleRejectAction(act.id)}
                      >
                        Reject
                      </Button>
                    </>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full text-xs text-cyan-400"
                      onClick={() => handleToggleApprove(act.id)}
                    >
                      Re-Include Action
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 8. ⚡ Before vs After Simulation Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base sm:text-lg font-bold text-white font-display">
              Before vs After AI Incident Response Simulation
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            {hasSimulated ? 'Simulation Computed ✓' : 'Live Digital Twin Ready'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Current Warehouse State (Before) */}
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-rose-900/60 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-rose-950">
              <h4 className="text-sm font-bold text-rose-300 font-display flex items-center gap-2">
                <AlertOctagon className="w-4 h-4 text-rose-400" />
                Current Warehouse State (Before)
              </h4>
              <span className="text-xs font-mono font-bold text-rose-400 bg-rose-950/80 px-2 py-0.5 rounded border border-rose-800">
                CRITICAL RISK
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300 font-medium">Order Fulfillment Rate</span>
                  <span className="font-mono font-bold text-white">{simMetrics.fulfillmentRate.before}%</span>
                </div>
                <ProgressBar value={simMetrics.fulfillmentRate.before} color="amber" />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300 font-medium">SLA Breach Risk</span>
                  <span className="font-mono font-bold text-rose-400">{simMetrics.slaRisk.before}%</span>
                </div>
                <ProgressBar value={simMetrics.slaRisk.before} color="rose" />
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 text-center text-xs">
                <div className="p-2 rounded bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">At-Risk Orders</span>
                  <span className="font-mono font-bold text-rose-400 text-sm">{simMetrics.atRiskOrders.before}</span>
                </div>
                <div className="p-2 rounded bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Picking Delay</span>
                  <span className="font-mono font-bold text-amber-400 text-sm">+{simMetrics.pickingDelay.before}%</span>
                </div>
                <div className="p-2 rounded bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Stock Conflicts</span>
                  <span className="font-mono font-bold text-rose-400 text-sm">{simMetrics.inventoryConflicts.before}</span>
                </div>
              </div>
            </div>
          </div>

          {/* After AI Response Plan */}
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-emerald-500/60 shadow-glow-emerald space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-emerald-950">
              <h4 className="text-sm font-bold text-emerald-300 font-display flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                After AI Autonomous Response
              </h4>
              <span className="text-xs font-mono font-bold text-emerald-300 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                OPTIMIZED STATE
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300 font-medium">Order Fulfillment Rate</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-emerald-400">{simMetrics.fulfillmentRate.after}%</span>
                    <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950 px-1.5 py-0.2 rounded border border-emerald-800">
                      {simMetrics.fulfillmentRate.delta}
                    </span>
                  </div>
                </div>
                <ProgressBar value={simMetrics.fulfillmentRate.after} color="emerald" />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300 font-medium">SLA Breach Risk</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-emerald-400">{simMetrics.slaRisk.after}%</span>
                    <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950 px-1.5 py-0.2 rounded border border-emerald-800">
                      {simMetrics.slaRisk.delta}
                    </span>
                  </div>
                </div>
                <ProgressBar value={simMetrics.slaRisk.after} color="emerald" />
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 text-center text-xs">
                <div className="p-2 rounded bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">At-Risk Orders</span>
                  <span className="font-mono font-bold text-emerald-400 text-sm">
                    {simMetrics.atRiskOrders.after} ({simMetrics.atRiskOrders.delta})
                  </span>
                </div>
                <div className="p-2 rounded bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Picking Delay</span>
                  <span className="font-mono font-bold text-emerald-400 text-sm">
                    +{simMetrics.pickingDelay.after}% ({simMetrics.pickingDelay.delta})
                  </span>
                </div>
                <div className="p-2 rounded bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Stock Conflicts</span>
                  <span className="font-mono font-bold text-emerald-400 text-sm">
                    {simMetrics.inventoryConflicts.after} ({simMetrics.inventoryConflicts.delta})
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* AI Recommendation Callout */}
        <div className="p-4 rounded-xl bg-gradient-to-r from-blue-950/60 via-slate-900 to-cyan-950/60 border border-cyan-700/60 text-xs text-slate-200 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-cyan-400 flex-shrink-0" />
            <p>
              <strong>AI Recommendation Summary:</strong> "Executing these 5 actions improves fulfillment from{' '}
              <strong className="text-white font-mono">{simMetrics.fulfillmentRate.before}%</strong> to{' '}
              <strong className="text-emerald-400 font-mono">{simMetrics.fulfillmentRate.after}%</strong> and reduces SLA risk from{' '}
              <strong className="text-rose-400 font-mono">{simMetrics.slaRisk.before}%</strong> to{' '}
              <strong className="text-emerald-400 font-mono">{simMetrics.slaRisk.after}%</strong>."
            </p>
          </div>
          <span className="font-mono font-bold text-cyan-300">
            Net SLA Protection: +$6,100
          </span>
        </div>
      </div>

      {/* 9. Manager Approval Bar (Human-in-the-Loop) */}
      {!isResolved && (
        <div className="p-5 rounded-2xl bg-slate-900 border border-cyan-500/50 shadow-glow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h4 className="text-sm font-bold text-white font-display flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              Manager Approval Required (Human-in-the-Loop)
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Review and authorize execution. State changes will be synchronously committed to warehouse inventory, orders, and routing.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => toast.info('Response Plan Rejected', 'Cleared current plan for manual operator override.')}
            >
              Reject Plan
            </Button>
            <Button
              variant="ai"
              size="sm"
              icon={<Zap className="w-4 h-4" />}
              loading={isExecuting}
              onClick={handleApproveAll}
              className="font-bold shadow-glow-sm px-4"
            >
              ⚡ Approve & Execute All Actions (5)
            </Button>
          </div>
        </div>
      )}

      {/* 10. Live Incident Timeline */}
      <Card className="border-slate-800">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-cyan-400" />
            <CardTitle>Incident Response Audit Timeline</CardTitle>
          </div>
        </CardHeader>

        <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
          {timeline.map((evt) => (
            <div key={evt.id} className="relative flex items-start gap-3">
              <span
                className={`absolute -left-[22px] top-1.5 h-3.5 w-3.5 rounded-full border-2 ${
                  evt.status === 'done'
                    ? 'bg-emerald-500 border-emerald-950'
                    : evt.status === 'active'
                    ? 'bg-cyan-400 border-slate-900 animate-ping'
                    : 'bg-slate-800 border-slate-950'
                }`}
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white font-display">
                    {evt.title}
                  </span>
                  <span className="text-[10px] font-mono text-cyan-400 bg-slate-900 px-1.5 py-0.2 rounded border border-slate-800">
                    {evt.time}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  {evt.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Modal: Modify Action Parameters */}
      {selectedActionForEdit && (
        <Modal
          isOpen={!!selectedActionForEdit}
          onClose={() => setSelectedActionForEdit(null)}
          title={`Modify Action Parameter: ${selectedActionForEdit.title}`}
          footer={
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setSelectedActionForEdit(null)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={handleSaveEdit}>
                Save & Recalculate Simulation
              </Button>
            </div>
          }
        >
          <div className="space-y-4 text-xs">
            <p className="text-slate-300">
              Adjust the operational parameter for <strong>{selectedActionForEdit.title}</strong>. The Digital Twin will dynamically recompute expected fulfillment and SLA risk.
            </p>

            {selectedActionForEdit.editableParam && (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-200">
                  {selectedActionForEdit.editableParam.label}:
                </label>
                {selectedActionForEdit.editableParam.options ? (
                  <select
                    value={editParamValue}
                    onChange={(e) => setEditParamValue(Number(e.target.value) || e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500"
                  >
                    {selectedActionForEdit.editableParam.options.map((opt) => (
                      <option key={opt.label} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="number"
                    value={editParamValue}
                    onChange={(e) => setEditParamValue(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 text-slate-200 rounded px-3 py-2 text-xs"
                  />
                )}
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};
