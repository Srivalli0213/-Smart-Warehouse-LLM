import React, { useState } from 'react';
import { PageHeader } from '../components/layout/PageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { PriorityBadge } from '../components/ui/PriorityBadge';
import { Modal } from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';
import { useWarehouse } from '../context/WarehouseContext';
import {
  BrainCircuit,
  Sparkles,
  AlertOctagon,
  CheckCircle2,
  RefreshCw,
  Sliders,
  Scale,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  Clock,
  DollarSign
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Allocation: React.FC = () => {
  const toast = useToast();
  const navigate = useNavigate();
  const { applyAllocationDecision, skus, orders } = useWarehouse();

  const [isDecisionApplied, setIsDecisionApplied] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [isExplanationOpen, setIsExplanationOpen] = useState(false);
  const [allocationSliderVal, setAllocationSliderVal] = useState(7);

  const handleApplyDecision = () => {
    setIsCalculating(true);
    setTimeout(() => {
      setIsCalculating(false);
      setIsDecisionApplied(true);
      applyAllocationDecision('SKU-204', '1042', '1043', allocationSliderVal);
      toast.success(
        'AI Allocation Decision Executed',
        `${allocationSliderVal} units of SKU-204 allocated to Order #1042. Order #1043 queued for PO-8842 replenishment.`
      );
    }, 700);
  };

  const handleRecalculate = () => {
    setIsCalculating(true);
    setTimeout(() => {
      setIsCalculating(false);
      toast.info('Allocation Engine Re-computed', 'Re-evaluated priority weights with live SLA clock and customer tier.');
    }, 600);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <PageHeader
        title={
          <div className="flex items-center gap-3">
            <BrainCircuit className="w-7 h-7 text-cyan-400" />
            <span>AI Inventory Allocation</span>
          </div>
        }
        subtitle="Resolve inventory conflicts with intelligent allocation."
        badge={
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-950 text-rose-400 border border-rose-800">
            1 Active Critical Conflict
          </span>
        }
        actions={
          <Button
            variant="outline"
            size="sm"
            icon={<RefreshCw className="w-4 h-4" />}
            onClick={handleRecalculate}
            loading={isCalculating}
          >
            Recalculate Queues
          </Button>
        }
      />

      {/* Featured Large Conflict Card (SKU-204) */}
      <Card className="p-6 border-rose-500/40 bg-gradient-to-b from-rose-950/20 via-warehouse-card to-warehouse-card relative overflow-hidden">
        {/* Glow Header Accent */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-800">
          <div className="flex items-start gap-3.5">
            <div className="p-3 rounded-xl bg-rose-950/80 text-rose-400 border border-rose-800/80 shadow-glow-rose">
              <AlertOctagon className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold text-cyan-400">SKU-204</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-rose-900/60 text-rose-300 border border-rose-700">
                  Critical Deficit (8 Units Short)
                </span>
              </div>
              <h2 className="text-lg font-bold text-white font-display mt-0.5">
                Industrial Barcode Scanner X-200
              </h2>
              <p className="text-xs text-slate-400">
                Located in Zone C • Bin C-04-B2 • Unit Cost: $285.00
              </p>
            </div>
          </div>

          {/* Availability vs Demand Summary */}
          <div className="flex items-center gap-4 bg-slate-900/90 p-3.5 rounded-xl border border-slate-800">
            <div className="text-center px-3 border-r border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-400">Available</span>
              <p className="text-xl font-bold font-mono text-emerald-400">7 units</p>
            </div>
            <div className="text-center px-3">
              <span className="text-[10px] uppercase font-bold text-slate-400">Total Demand</span>
              <p className="text-xl font-bold font-mono text-rose-400">15 units</p>
            </div>
          </div>
        </div>

        {/* Competing Orders Grid */}
        <div className="my-6">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">
            Competing Fulfillment Orders:
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Order 1: #1042 (Critical) */}
            <div className="p-4 rounded-xl bg-slate-900/90 border border-rose-500/40 shadow-sm relative">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <span className="text-xs font-mono font-bold text-blue-400">Order #1042</span>
                  <h4 className="text-sm font-bold text-white">Apex Logistics Global Corp</h4>
                  <span className="text-[11px] text-cyan-400 font-semibold">Enterprise Tier ($4,850 value)</span>
                </div>
                <PriorityBadge priority="Critical" />
              </div>

              <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-800 text-xs">
                <div>
                  <span className="text-slate-400">Demand:</span>
                  <p className="font-mono font-bold text-white">Requires 10 units</p>
                </div>
                <div>
                  <span className="text-slate-400">SLA Urgency:</span>
                  <p className="font-mono font-bold text-rose-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> 14m remaining
                  </p>
                </div>
              </div>
            </div>

            {/* Order 2: #1043 (Standard) */}
            <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-700 relative">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <span className="text-xs font-mono font-bold text-blue-400">Order #1043</span>
                  <h4 className="text-sm font-bold text-white">OmniRetail Direct Solutions</h4>
                  <span className="text-[11px] text-slate-400 font-medium">Standard Tier ($1,220 value)</span>
                </div>
                <PriorityBadge priority="High" />
              </div>

              <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-800 text-xs">
                <div>
                  <span className="text-slate-400">Demand:</span>
                  <p className="font-mono font-bold text-white">Requires 5 units</p>
                </div>
                <div>
                  <span className="text-slate-400">SLA Urgency:</span>
                  <p className="font-mono font-bold text-amber-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> 42m remaining
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* AI RECOMMENDED DECISION BOX (VISUALLY PROMINENT) */}
        <div className="p-5 rounded-2xl bg-gradient-to-r from-blue-950/70 via-indigo-950/70 to-blue-950/70 border-2 border-cyan-500/60 shadow-glow-md relative">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-1.5 rounded-lg bg-cyan-900 text-cyan-300">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white font-display">
              AI Recommended Decision
            </h3>
            <span className="ml-auto text-xs font-mono font-bold text-cyan-300 bg-cyan-950 px-2.5 py-0.5 rounded-full border border-cyan-700">
              Score: 98.4% Confidence
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-3 bg-slate-900/80 p-4 rounded-xl border border-blue-900/60">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-emerald-950 border border-emerald-800 text-emerald-400 font-bold flex items-center justify-center text-xs flex-shrink-0">
                1
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase font-semibold">Priority Allocation</p>
                <p className="text-sm font-bold text-emerald-300">
                  Allocate 7 units → Order #1042
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-amber-950 border border-amber-800 text-amber-400 font-bold flex items-center justify-center text-xs flex-shrink-0">
                2
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase font-semibold">Secondary Action</p>
                <p className="text-sm font-bold text-amber-300">
                  Hold Order #1043 (Queue for PO-8842)
                </p>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-200 font-medium mb-4 flex items-start gap-2">
            <span className="text-cyan-400 font-bold">Mathematical Justification:</span>
            <span>
              "Order #1042 has higher SLA risk (14m remaining vs 42m) and Critical Enterprise priority ($4,850 value). Allocating 7 units fulfills the 70% partial shipment threshold, preventing a $1,250 SLA breach penalty."
            </span>
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-blue-800/60">
            {isDecisionApplied ? (
              <div className="w-full py-2 bg-emerald-950/80 text-emerald-300 font-bold text-xs rounded-lg border border-emerald-700 flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>Decision Successfully Applied — Live Dispatch Manifest Updated</span>
              </div>
            ) : (
              <>
                <Button
                  variant="ai"
                  size="md"
                  onClick={handleApplyDecision}
                  loading={isCalculating}
                  icon={<Sparkles className="w-4 h-4" />}
                >
                  Apply Decision
                </Button>
                <Button
                  variant="secondary"
                  size="md"
                  onClick={handleRecalculate}
                  icon={<RefreshCw className="w-4 h-4" />}
                >
                  Recalculate
                </Button>
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => setIsExplanationOpen(true)}
                  icon={<Scale className="w-4 h-4 text-cyan-400" />}
                >
                  View Explanation
                </Button>
              </>
            )}
          </div>
        </div>
      </Card>

      {/* Manual Allocation Override Simulation */}
      <Card className="p-5 border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-bold text-white font-display">
              Manual Simulation Sandbox (What-If Override)
            </h3>
          </div>
          <span className="text-xs text-slate-400">Total available to distribute: 7 units</span>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs mb-1.5 font-mono">
              <span className="text-slate-300">Order #1042 Allocation: <strong>{allocationSliderVal} units</strong></span>
              <span className="text-slate-300">Order #1043 Allocation: <strong>{7 - allocationSliderVal} units</strong></span>
            </div>
            <input
              type="range"
              min="0"
              max="7"
              value={allocationSliderVal}
              onChange={(e) => setAllocationSliderVal(parseInt(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>

          <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800 text-xs flex items-center justify-between">
            <span className="text-slate-400">
              Projected Revenue Protection with current slider:
            </span>
            <span className="font-mono font-bold text-emerald-400">
              ${(allocationSliderVal * 285 + 3400).toLocaleString()} ({(allocationSliderVal / 7 * 100).toFixed(0)}% SLA score)
            </span>
          </div>
        </div>
      </Card>

      {/* Detailed Mathematical Explanation Modal */}
      <Modal
        isOpen={isExplanationOpen}
        onClose={() => setIsExplanationOpen(false)}
        size="lg"
        title={
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-cyan-400" />
            <span>AI Decision Allocation Model Breakdown</span>
          </div>
        }
        subtitle="Linear Integer Programming Formulation (Pareto Optimal Multi-Criteria)"
        footer={
          <Button variant="secondary" size="sm" onClick={() => setIsExplanationOpen(false)}>
            Close
          </Button>
        }
      >
        <div className="space-y-4 text-xs">
          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 font-mono text-[11px] text-cyan-300 leading-relaxed">
            Maximize: Z = (w1 * SLA_Urgency) + (w2 * Customer_Tier) + (w3 * Order_Value) - (Penalty_Cost)
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-slate-200 uppercase tracking-wider">Evaluation Matrix:</h4>
            <table className="w-full text-left text-xs border border-slate-800 rounded-lg overflow-hidden">
              <thead className="bg-slate-900 text-slate-400">
                <tr>
                  <th className="p-2">Criteria</th>
                  <th className="p-2">Order #1042</th>
                  <th className="p-2">Order #1043</th>
                  <th className="p-2">Weight</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                <tr>
                  <td className="p-2 font-medium">SLA Time Remaining</td>
                  <td className="p-2 text-rose-400 font-bold">14 mins (Critical)</td>
                  <td className="p-2 text-slate-400">42 mins</td>
                  <td className="p-2 font-mono">0.45</td>
                </tr>
                <tr>
                  <td className="p-2 font-medium">Customer Tier</td>
                  <td className="p-2 text-cyan-400 font-bold">Enterprise</td>
                  <td className="p-2 text-slate-400">Standard</td>
                  <td className="p-2 font-mono">0.30</td>
                </tr>
                <tr>
                  <td className="p-2 font-medium">Order Value</td>
                  <td className="p-2 text-emerald-400 font-bold">$4,850.00</td>
                  <td className="p-2 text-slate-400">$1,220.00</td>
                  <td className="p-2 font-mono">0.25</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </Modal>
    </div>
  );
};
