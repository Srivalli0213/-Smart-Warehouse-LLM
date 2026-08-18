import React, { useState } from 'react';
import { PageHeader } from '../components/layout/PageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useWarehouse } from '../context/WarehouseContext';
import { Picker } from '../types';
import {
  Users,
  Navigation,
  MapPin,
  Clock,
  Zap,
  TrendingDown,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Package,
  Layers,
  Route
} from 'lucide-react';
import { useToast } from '../components/ui/Toast';

export const Picking: React.FC = () => {
  const toast = useToast();
  const { pickers, zones, orders } = useWarehouse();
  const [selectedZone, setSelectedZone] = useState<string>('All');
  const [isRouteOptimized, setIsRouteOptimized] = useState(false);

  const filteredPickers = pickers.filter(
    (p) => selectedZone === 'All' || p.zone === selectedZone
  );

  const activePickersCount = pickers.filter((p) => p.status === 'Active').length;
  const pickingOrdersCount = orders.filter((o) => o.status === 'Picking').length;
  const packingOrdersCount = orders.filter((o) => o.status === 'Packing').length;

  const handleOptimizeRoutes = () => {
    setIsRouteOptimized(true);
    toast.success('Picking Pathing Optimized', 'Pushed updated A* shortest-path sequence to all handheld scanner terminals.');
  };

  const waypoints = [
    { zone: 'A', aisle: 'A-01', item: 'SKU-102 (Tape)', distance: '45m' },
    { zone: 'B', aisle: 'B-02', item: 'SKU-305 (Scanner)', distance: '60m' },
    { zone: 'C', aisle: 'C-04', item: 'SKU-204 (Industrial Scanner)', distance: '80m' },
    { zone: 'D', aisle: 'D-02', item: 'SKU-118 (Bench Scale)', distance: '55m' },
    { zone: 'E', aisle: 'E-01', item: 'SKU-509 (Pallet Jack)', distance: '45m' },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <PageHeader
        title={
          <div className="flex items-center gap-3">
            <Users className="w-7 h-7 text-blue-400" />
            <span>Picking & Packing Operations</span>
          </div>
        }
        subtitle="Manage active workforce, live pick orders, and TSP route pathing."
        badge={
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800">
            {activePickersCount} Active Pickers On Floor
          </span>
        }
        actions={
          <Button
            variant="ai"
            size="sm"
            icon={<Sparkles className="w-4 h-4" />}
            onClick={handleOptimizeRoutes}
          >
            Optimize All Routes (TSP)
          </Button>
        }
      />

      {/* KPI Overview Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <Card className="p-4 border-slate-800">
          <p className="text-xs text-slate-400 uppercase font-semibold">Active Pickers</p>
          <p className="text-2xl font-bold text-white font-display mt-1">{activePickersCount}</p>
          <span className="text-[10px] text-emerald-400">92% utilization</span>
        </Card>

        <Card className="p-4 border-slate-800">
          <p className="text-xs text-slate-400 uppercase font-semibold">Orders Picking</p>
          <p className="text-2xl font-bold text-blue-400 font-display mt-1">{pickingOrdersCount}</p>
          <span className="text-[10px] text-slate-400">In-progress batches</span>
        </Card>

        <Card className="p-4 border-slate-800">
          <p className="text-xs text-slate-400 uppercase font-semibold">Orders Packing</p>
          <p className="text-2xl font-bold text-amber-400 font-display mt-1">{packingOrdersCount}</p>
          <span className="text-[10px] text-slate-400">At packing stations</span>
        </Card>

        <Card className="p-4 border-slate-800">
          <p className="text-xs text-slate-400 uppercase font-semibold">Avg Picking Time</p>
          <p className="text-2xl font-bold text-emerald-400 font-display mt-1">8.4 min</p>
          <span className="text-[10px] text-emerald-400">-11% vs last week</span>
        </Card>

        <Card className="p-4 border-rose-800/40 bg-rose-950/20">
          <p className="text-xs text-rose-400 uppercase font-semibold">Zone C Congestion</p>
          <p className="text-2xl font-bold text-rose-300 font-display mt-1">88%</p>
          <span className="text-[10px] text-rose-400 font-semibold">Alert: Reassignment needed</span>
        </Card>
      </div>

      {/* VISUAL: OPTIMIZED PICKING ROUTE SECTION */}
      <Card className="p-6 border-cyan-500/40 bg-gradient-to-r from-slate-900/90 via-blue-950/30 to-slate-900/90 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1 rounded bg-cyan-950 text-cyan-400 border border-cyan-800">
                <Route className="w-4 h-4" />
              </span>
              <h3 className="text-base font-bold text-white font-display">
                Optimized Picking Route Sequence
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Dynamic Traveling Salesperson (TSP) algorithm calculating shortest walking path across aisles.
            </p>
          </div>

          {/* Metrics comparison badge */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-center">
              <span className="text-[10px] text-slate-400 uppercase">Legacy Path</span>
              <p className="text-sm font-bold font-mono text-slate-300">420m</p>
            </div>
            <ArrowRight className="w-4 h-4 text-cyan-400" />
            <div className="p-2.5 rounded-xl bg-cyan-950/80 border border-cyan-700 text-center shadow-glow-sm">
              <span className="text-[10px] text-cyan-300 uppercase font-bold">AI Path</span>
              <p className="text-sm font-bold font-mono text-cyan-200">285m</p>
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-700 text-center">
              <span className="text-[10px] text-emerald-300 uppercase font-bold">Saving</span>
              <p className="text-sm font-bold font-mono text-emerald-400">32% Time</p>
            </div>
          </div>
        </div>

        {/* Pathing Waypoints Visualizer */}
        <div className="my-5">
          <div className="flex items-center justify-between overflow-x-auto pb-3 gap-2 no-scrollbar">
            {waypoints.map((wp, idx) => (
              <React.Fragment key={wp.zone}>
                <div className="flex-1 min-w-[140px] p-3 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500/50 transition-colors">
                  <div className="flex items-center justify-between mb-1">
                    <span className="h-6 w-6 rounded-full bg-blue-900/80 text-cyan-300 text-xs font-bold font-display flex items-center justify-center border border-blue-700">
                      {wp.zone}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">{wp.aisle}</span>
                  </div>
                  <p className="text-xs font-semibold text-white truncate mt-1">{wp.item}</p>
                  <span className="text-[10px] text-emerald-400 font-mono mt-0.5 block">+{wp.distance}</span>
                </div>
                {idx < waypoints.length - 1 && (
                  <div className="flex items-center text-cyan-500 px-1">
                    <ArrowRight className="w-4 h-4 animate-pulse" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
          <span className="text-slate-400">
            Route Status: <strong className="text-emerald-400">Synchronized (A → B → C → D → E)</strong>
          </span>
          <Button variant="secondary" size="sm" onClick={handleOptimizeRoutes}>
            Re-run Path Optimization
          </Button>
        </div>
      </Card>

      {/* ACTIVE PICKER FLEET CARDS */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-white font-display">
            Active Picker Fleet ({filteredPickers.length})
          </h3>

          {/* Zone filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {['All', 'A', 'B', 'C', 'D', 'E'].map((z) => (
              <button
                key={z}
                onClick={() => setSelectedZone(z)}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors ${
                  selectedZone === z
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {z === 'All' ? 'All Zones' : `Zone ${z}`}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPickers.map((picker) => (
            <Card key={picker.id} className="p-4 glow-hover border-slate-800 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-slate-800 text-cyan-400 font-bold font-display flex items-center justify-center text-sm border border-slate-700">
                      {picker.avatar}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">{picker.name}</h4>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[11px] font-mono text-cyan-400 font-semibold">
                          Zone {picker.zone}
                        </span>
                        <span className="text-slate-500">•</span>
                        <span className="text-[11px] text-slate-400">{picker.shiftHours}</span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      picker.status === 'Active'
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {picker.status}
                  </span>
                </div>

                {/* Progress & Speed */}
                <div className="space-y-2 my-3">
                  <ProgressBar
                    value={picker.progress}
                    label={picker.currentOrderId ? `Current Order: ${picker.currentOrderId}` : 'Batch Progress'}
                    showPercent
                    size="sm"
                  />
                </div>
              </div>

              {/* Picker telemetry metrics */}
              <div className="pt-3 border-t border-slate-800 grid grid-cols-3 gap-2 text-center text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase">Orders</span>
                  <p className="font-mono font-bold text-white">{picker.ordersCount}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase">Avg Pick</span>
                  <p className="font-mono font-bold text-blue-400">{picker.avgPickTimeMin}m</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase">Efficiency</span>
                  <p className="font-mono font-bold text-emerald-400">{picker.efficiencyPercent}%</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};
