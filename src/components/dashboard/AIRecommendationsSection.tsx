import React, { useState } from 'react';
import { Card, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { useToast } from '../ui/Toast';
import { mockAIRecommendations } from '../../data/mockData';
import { AIRecommendation } from '../../types';
import { Sparkles, AlertOctagon, AlertTriangle, ArrowRight, CheckCircle2, Cpu, HelpCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const AIRecommendationsSection: React.FC = () => {
  const toast = useToast();
  const navigate = useNavigate();
  const [selectedRec, setSelectedRec] = useState<AIRecommendation | null>(null);
  const [appliedRecs, setAppliedRecs] = useState<string[]>([]);
  const [isApplying, setIsApplying] = useState(false);

  const handleApplyDecision = (rec: AIRecommendation) => {
    setIsApplying(true);
    setTimeout(() => {
      setAppliedRecs((prev) => [...prev, rec.id]);
      setIsApplying(false);
      setSelectedRec(null);
      toast.success(
        `AI Decision Applied: ${rec.title}`,
        `Successfully executed optimal operational workflow for ${rec.targetId}.`
      );
    }, 600);
  };

  const getBorderColor = (severity: string) => {
    if (severity === 'Critical') return 'border-rose-500/50 bg-gradient-to-b from-rose-950/20 to-warehouse-card shadow-glow-rose';
    if (severity === 'High') return 'border-amber-500/50 bg-gradient-to-b from-amber-950/20 to-warehouse-card shadow-glow-amber';
    return 'border-blue-500/50 bg-gradient-to-b from-blue-950/20 to-warehouse-card shadow-glow-sm';
  };

  const getIcon = (severity: string) => {
    if (severity === 'Critical') return <AlertOctagon className="w-5 h-5 text-rose-400" />;
    if (severity === 'High') return <AlertTriangle className="w-5 h-5 text-amber-400" />;
    return <Cpu className="w-5 h-5 text-blue-400" />;
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-cyan-950 text-cyan-400 border border-cyan-800/80 shadow-glow-sm">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white font-display flex items-center gap-2">
              AI Recommended Actions
              <span className="text-xs font-mono font-medium px-2 py-0.5 rounded-full bg-cyan-900/60 text-cyan-300 border border-cyan-700/50">
                {mockAIRecommendations.length - appliedRecs.length} Active
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Autonomous decision engine optimizing inventory, bottlenecks, and SLAs.
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate('/allocation')}
          className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-1 hover:underline"
        >
          <span>All Allocation Decisions</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Grid of AI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {mockAIRecommendations.map((rec) => {
          const isApplied = appliedRecs.includes(rec.id);

          return (
            <Card
              key={rec.id}
              className={`relative overflow-hidden transition-all duration-200 border ${getBorderColor(
                rec.severity
              )} ${isApplied ? 'opacity-70 border-emerald-500/40 bg-emerald-950/10' : ''}`}
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-700/80">
                    {isApplied ? <CheckCircle2 className="w-5 h-5 text-emerald-400" /> : getIcon(rec.severity)}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white font-display flex items-center gap-1.5">
                      {rec.title}
                    </h3>
                    <span className="text-[11px] font-mono text-cyan-400 font-semibold">{rec.targetId}</span>
                  </div>
                </div>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    rec.severity === 'Critical'
                      ? 'bg-rose-950 text-rose-300 border border-rose-800'
                      : rec.severity === 'High'
                      ? 'bg-amber-950 text-amber-300 border border-amber-800'
                      : 'bg-blue-950 text-blue-300 border border-blue-800'
                  }`}
                >
                  {rec.severity}
                </span>
              </div>

              <p className="text-xs text-slate-300 mb-2 font-medium leading-relaxed">
                "{rec.description}"
              </p>

              <div className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800 mb-4">
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-0.5">
                  Recommendation:
                </p>
                <p className="text-xs text-cyan-200 font-semibold leading-snug">{rec.recommendation}</p>
                <p className="text-[11px] text-slate-400 mt-1 italic leading-tight">
                  <span className="text-slate-300 font-medium">Impact:</span> {rec.impact}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-1 border-t border-slate-800/80">
                {isApplied ? (
                  <div className="w-full text-center py-1.5 text-xs text-emerald-400 font-semibold flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Decision Applied</span>
                  </div>
                ) : (
                  <>
                    <Button
                      size="sm"
                      variant={rec.severity === 'Critical' ? 'primary' : 'secondary'}
                      className="flex-1 text-xs"
                      onClick={() => handleApplyDecision(rec)}
                    >
                      {rec.primaryActionLabel}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs"
                      onClick={() => setSelectedRec(rec)}
                    >
                      {rec.secondaryActionLabel}
                    </Button>
                  </>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Decision Explanation Modal */}
      {selectedRec && (
        <Modal
          isOpen={!!selectedRec}
          onClose={() => setSelectedRec(null)}
          title={
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-cyan-400" />
              <span>AI Decision Model Breakdown: {selectedRec.title}</span>
            </div>
          }
          subtitle={`Target: ${selectedRec.targetId} • Decision Engine v2.4`}
          footer={
            <>
              <Button variant="secondary" size="sm" onClick={() => setSelectedRec(null)}>
                Close
              </Button>
              <Button
                variant="ai"
                size="sm"
                onClick={() => handleApplyDecision(selectedRec)}
                loading={isApplying}
              >
                Apply Recommendation
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-700">
              <p className="text-xs text-slate-400 uppercase font-semibold tracking-wider">Problem Statement</p>
              <p className="text-sm text-slate-100 font-medium mt-1">{selectedRec.description}</p>
            </div>

            <div className="p-3 rounded-xl bg-blue-950/40 border border-blue-800/60">
              <p className="text-xs text-blue-300 uppercase font-semibold tracking-wider">AI Proposed Resolution</p>
              <p className="text-sm text-cyan-200 font-semibold mt-1">{selectedRec.recommendation}</p>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Underlying Mathematical Justification:
              </h4>
              <ul className="space-y-2">
                {selectedRec.explanationDetails.map((detail, idx) => (
                  <li key={idx} className="text-xs text-slate-300 flex items-start gap-2 bg-slate-900/50 p-2 rounded-lg border border-slate-800">
                    <span className="h-4 w-4 rounded-full bg-blue-900 text-blue-300 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
