import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { useToast } from '../ui/Toast';
import { mockAIRecommendations } from '../../data/mockData';
import { AIRecommendation } from '../../types';
import { useWarehouse } from '../../context/WarehouseContext';
import {
  Sparkles,
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Zap,
  ArrowRight,
  RefreshCw,
  X,
  HelpCircle,
  TrendingUp,
  ShieldAlert
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface AIRecommendationsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AIRecommendationsModal: React.FC<AIRecommendationsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const toast = useToast();
  const navigate = useNavigate();
  const [appliedRecs, setAppliedRecs] = useState<string[]>([]);
  const [isApplyingAll, setIsApplyingAll] = useState(false);
  const [applyingRecId, setApplyingRecId] = useState<string | null>(null);
  const [selectedExplanationRec, setSelectedExplanationRec] = useState<AIRecommendation | null>(null);

  const pendingRecs = mockAIRecommendations.filter((r) => !appliedRecs.includes(r.id));
  const pendingCount = pendingRecs.length;

  const handleApply = (rec: AIRecommendation) => {
    setApplyingRecId(rec.id);
    setTimeout(() => {
      setAppliedRecs((prev) => [...prev, rec.id]);
      setApplyingRecId(null);
      toast.success(
        `AI Recommendation Applied: ${rec.title}`,
        `Executed optimal operational resolution for ${rec.targetId}.`
      );
    }, 600);
  };

  const handleApplyAll = () => {
    setIsApplyingAll(true);
    setTimeout(() => {
      setAppliedRecs(mockAIRecommendations.map((r) => r.id));
      setIsApplyingAll(false);
      toast.success(
        'All AI Recommendations Applied',
        'Successfully applied stock allocation, staged replenishment PO, and optimized Zone C routes.'
      );
    }, 750);
  };

  const handleReset = () => {
    setAppliedRecs([]);
    toast.info('AI Recs Reset', 'Re-evaluated all real-time operational decisions.');
  };

  const getBorderColor = (severity: string, isApplied: boolean) => {
    if (isApplied) return 'border-emerald-500/50 bg-emerald-950/10';
    if (severity === 'Critical') return 'border-rose-500/60 bg-gradient-to-b from-rose-950/20 to-warehouse-card shadow-glow-rose';
    if (severity === 'High') return 'border-amber-500/60 bg-gradient-to-b from-amber-950/20 to-warehouse-card shadow-glow-amber';
    return 'border-blue-500/50 bg-gradient-to-b from-blue-950/20 to-warehouse-card shadow-glow-sm';
  };

  const getIcon = (severity: string, isApplied: boolean) => {
    if (isApplied) return <CheckCircle2 className="w-5 h-5 text-emerald-400" />;
    if (severity === 'Critical') return <AlertOctagon className="w-5 h-5 text-rose-400" />;
    if (severity === 'High') return <AlertTriangle className="w-5 h-5 text-amber-400" />;
    return <Cpu className="w-5 h-5 text-blue-400" />;
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      title={
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-cyan-950 text-cyan-400 border border-cyan-800 shadow-glow-sm">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base sm:text-lg font-bold text-white font-display">
                Autonomous AI Recommended Actions
              </span>
              <span
                className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full ${
                  pendingCount > 0
                    ? 'bg-rose-950 text-rose-300 border border-rose-800'
                    : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                }`}
              >
                {pendingCount > 0 ? `${pendingCount} Pending Approval` : 'All Applied ✓'}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-normal">
              Autonomous decision engine optimizing inventory conflicts, bottleneck congestion, and SLA risks.
            </p>
          </div>
        </div>
      }
      footer={
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2">
            {pendingCount === 0 ? (
              <Button
                variant="outline"
                size="sm"
                icon={<RefreshCw className="w-3.5 h-3.5" />}
                onClick={handleReset}
              >
                Re-Evaluate AI Models
              </Button>
            ) : null}
            <Button
              variant="secondary"
              size="sm"
              icon={<ArrowRight className="w-3.5 h-3.5" />}
              onClick={() => {
                onClose();
                navigate('/allocation');
              }}
            >
              Open Full Allocation Matrix
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
            {pendingCount > 0 && (
              <Button
                variant="ai"
                size="sm"
                icon={<Zap className="w-4 h-4" />}
                loading={isApplyingAll}
                onClick={handleApplyAll}
                className="shadow-glow-sm font-semibold"
              >
                ⚡ Auto-Apply All ({pendingCount})
              </Button>
            )}
          </div>
        </div>
      }
    >
      <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
        {/* Top Summary Banner */}
        <div className="p-3 rounded-xl bg-gradient-to-r from-blue-950/40 via-slate-900 to-indigo-950/40 border border-blue-800/50 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-4 h-4 text-cyan-400 flex-shrink-0" />
            <span className="text-slate-200">
              Applying these recommendations protects <strong className="text-emerald-400 font-mono">$6,100+</strong> in customer SLA penalties and eliminates Zone C congestion.
            </span>
          </div>
        </div>

        {/* AI Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {mockAIRecommendations.map((rec) => {
            const isApplied = appliedRecs.includes(rec.id);
            const isThisApplying = applyingRecId === rec.id;

            return (
              <div
                key={rec.id}
                className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${getBorderColor(
                  rec.severity,
                  isApplied
                )}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-slate-900/80 border border-slate-700/80">
                        {getIcon(rec.severity, isApplied)}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white font-display">
                          {rec.title}
                        </h4>
                        <span className="text-[10px] font-mono text-cyan-400 font-semibold">
                          {rec.targetId}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        isApplied
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : rec.severity === 'Critical'
                          ? 'bg-rose-950 text-rose-300 border border-rose-800'
                          : rec.severity === 'High'
                          ? 'bg-amber-950 text-amber-300 border border-amber-800'
                          : 'bg-blue-950 text-blue-300 border border-blue-800'
                      }`}
                    >
                      {isApplied ? 'Applied' : rec.severity}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 mb-2.5 font-medium leading-snug">
                    "{rec.description}"
                  </p>

                  <div className="p-2 rounded-lg bg-slate-900/90 border border-slate-800 mb-3 space-y-1 text-xs">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                      AI Directive:
                    </span>
                    <p className="text-cyan-200 font-semibold text-xs leading-snug">
                      {rec.recommendation}
                    </p>
                    <p className="text-[10px] text-slate-400 italic">
                      <strong className="text-slate-300">Impact:</strong> {rec.impact}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex items-center gap-2">
                  {isApplied ? (
                    <div className="w-full py-1 text-center text-xs font-semibold text-emerald-400 flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Decision Active</span>
                    </div>
                  ) : (
                    <>
                      <Button
                        size="sm"
                        variant={rec.severity === 'Critical' ? 'primary' : 'secondary'}
                        className="flex-1 text-xs"
                        loading={isThisApplying}
                        onClick={() => handleApply(rec)}
                      >
                        {rec.primaryActionLabel}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-xs"
                        onClick={() => setSelectedExplanationRec(rec)}
                      >
                        Details
                      </Button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Detailed Mathematical Explanation Accordion / Panel */}
        {selectedExplanationRec && (
          <div className="p-4 rounded-xl bg-slate-900 border border-cyan-600/40 space-y-2.5 animate-fadeIn">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Mathematical Model Breakdown: {selectedExplanationRec.title} ({selectedExplanationRec.targetId})
              </span>
              <button
                onClick={() => setSelectedExplanationRec(null)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
              {selectedExplanationRec.explanationDetails.map((detail, i) => (
                <li
                  key={i}
                  className="p-2 rounded bg-slate-950 border border-slate-800 flex items-start gap-2"
                >
                  <span className="h-4 w-4 rounded-full bg-blue-900 text-blue-300 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Modal>
  );
};
