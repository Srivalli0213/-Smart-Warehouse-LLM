import React, { useState } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { useToast } from '../ui/Toast';
import { mockAIRecommendations } from '../../data/mockData';
import { useWarehouse } from '../../context/WarehouseContext';
import {
  Sparkles,
  Zap,
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  BellRing,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const AIRecommendationsSection: React.FC = () => {
  const toast = useToast();
  const navigate = useNavigate();
  const { openAIRecModal } = useWarehouse();
  const [isExpanded, setIsExpanded] = useState(false);
  const [appliedRecs, setAppliedRecs] = useState<string[]>([]);
  const [isApplyingAll, setIsApplyingAll] = useState(false);

  const pendingCount = mockAIRecommendations.length - appliedRecs.length;

  const handleQuickApplyAll = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsApplyingAll(true);
    setTimeout(() => {
      setAppliedRecs(mockAIRecommendations.map((r) => r.id));
      setIsApplyingAll(false);
      toast.success(
        'All AI Recommendations Applied',
        'Auto-executed optimal stock allocation, reorder creation, and picker path adjustments.'
      );
    }, 750);
  };

  return (
    <div className="space-y-3">
      {/* Interactive AI Notification Button Bar */}
      <div
        onClick={openAIRecModal}
        className="cursor-pointer group relative overflow-hidden rounded-2xl border border-cyan-500/40 bg-gradient-to-r from-blue-950/60 via-slate-900/90 to-indigo-950/60 p-4 sm:p-5 shadow-glow-sm hover:border-cyan-400/80 transition-all duration-300"
      >
        {/* Glow ambient accent line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Left: Notification Symbol & AI Message */}
          <div className="flex items-center gap-3.5">
            <div className="relative p-2.5 rounded-xl bg-cyan-950 text-cyan-400 border border-cyan-800 shadow-glow-sm flex-shrink-0 group-hover:scale-105 transition-transform">
              <Sparkles className="w-6 h-6 animate-pulse" />
              {pendingCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-rose-500 text-[8px] font-bold text-white items-center justify-center">
                    {pendingCount}
                  </span>
                </span>
              )}
            </div>

            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="text-base sm:text-lg font-bold text-white font-display flex items-center gap-2">
                  AI Recommended Actions
                </h3>
                <span
                  className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-full ${
                    pendingCount > 0
                      ? 'bg-rose-950 text-rose-300 border border-rose-800 animate-pulse'
                      : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                  }`}
                >
                  {pendingCount > 0 ? `${pendingCount} Urgent Directives` : 'All Applied ✓'}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5 flex items-center gap-1.5 flex-wrap">
                <span>Autonomous decision engine detected</span>
                <span className="font-semibold text-cyan-300 bg-cyan-950/60 px-1.5 py-0.2 rounded border border-cyan-800/60 text-[11px]">
                  SKU-204 Stock Clash
                </span>
                <span>•</span>
                <span className="font-semibold text-amber-300 bg-amber-950/60 px-1.5 py-0.2 rounded border border-amber-800/60 text-[11px]">
                  SKU-102 Reorder Risk
                </span>
                <span>•</span>
                <span className="font-semibold text-blue-300 bg-blue-950/60 px-1.5 py-0.2 rounded border border-blue-800/60 text-[11px]">
                  Zone C Congestion
                </span>
              </p>
            </div>
          </div>

          {/* Right: Open Button & Quick Actions */}
          <div className="flex items-center gap-2.5 flex-wrap self-end md:self-center">
            {pendingCount > 0 && (
              <Button
                variant="ai"
                size="sm"
                icon={<Zap className="w-4 h-4" />}
                loading={isApplyingAll}
                onClick={handleQuickApplyAll}
                className="font-bold shadow-glow-sm"
              >
                ⚡ Auto-Apply All
              </Button>
            )}

            <Button
              variant="primary"
              size="sm"
              icon={<BellRing className="w-4 h-4" />}
              onClick={(e) => {
                e.stopPropagation();
                openAIRecModal();
              }}
              className="font-semibold"
            >
              Open AI Recommendations ({pendingCount})
            </Button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsExpanded(!isExpanded);
              }}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors"
              title={isExpanded ? 'Collapse preview' : 'Expand preview'}
            >
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Preview Strip if user expands */}
      {isExpanded && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-1 animate-fadeIn">
          {mockAIRecommendations.map((rec) => {
            const isApplied = appliedRecs.includes(rec.id);
            return (
              <Card
                key={rec.id}
                onClick={openAIRecModal}
                className={`p-4 cursor-pointer hover:border-cyan-500/60 transition-all ${
                  isApplied ? 'opacity-75 border-emerald-800/60 bg-emerald-950/10' : 'border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    {isApplied ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Sparkles className="w-4 h-4 text-cyan-400" />}
                    {rec.title}
                  </span>
                  <span className="text-[10px] font-mono text-cyan-400 font-semibold">{rec.targetId}</span>
                </div>
                <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">"{rec.description}"</p>
                <div className="mt-2.5 pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-cyan-400 font-medium">
                  <span>Click to view & apply</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
