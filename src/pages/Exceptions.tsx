import React, { useState } from 'react';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Modal } from '../components/ui/Modal';
import { Tabs } from '../components/ui/Tabs';
import { EmptyState } from '../components/ui/EmptyState';
import { useWarehouse } from '../context/WarehouseContext';
import { ExceptionItem } from '../types';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  User,
  Plus,
  Zap
} from 'lucide-react';
import { useToast } from '../components/ui/Toast';
import { useNavigate } from 'react-router-dom';

export const Exceptions: React.FC = () => {
  const toast = useToast();
  const navigate = useNavigate();
  const { exceptions, resolveException, addException } = useWarehouse();

  const [activeTab, setActiveTab] = useState('All');
  const [selectedException, setSelectedException] = useState<ExceptionItem | null>(null);
  const [isResolving, setIsResolving] = useState(false);

  const exceptionTabs = [
    { id: 'All', label: 'All Exceptions', count: exceptions.length },
    { id: 'Critical', label: 'Critical', count: exceptions.filter((e) => e.severity === 'Critical' && e.status !== 'Resolved').length },
    { id: 'Missing Item', label: 'Missing Items', count: exceptions.filter((e) => e.type === 'Missing Item' && e.status !== 'Resolved').length },
    { id: 'Damaged Item', label: 'Damaged', count: exceptions.filter((e) => e.type === 'Damaged Item' && e.status !== 'Resolved').length },
    { id: 'Stock Mismatch', label: 'Stock Mismatch', count: exceptions.filter((e) => e.type === 'Stock Mismatch' && e.status !== 'Resolved').length },
    { id: 'Picking Delay', label: 'Picking Delays', count: exceptions.filter((e) => e.type === 'Picking Delay' && e.status !== 'Resolved').length },
    { id: 'Resolved', label: 'Resolved', count: exceptions.filter((e) => e.status === 'Resolved').length },
  ];

  const filteredExceptions = exceptions.filter((item) => {
    const isActuallyResolved = item.status === 'Resolved';
    if (activeTab === 'Resolved') return isActuallyResolved;
    if (activeTab === 'Critical') return item.severity === 'Critical' && !isActuallyResolved;
    if (activeTab === 'All') return true;
    return item.type === activeTab && !isActuallyResolved;
  });

  const handleResolveAction = (exc: ExceptionItem) => {
    setIsResolving(true);
    setTimeout(() => {
      resolveException(exc.id);
      setIsResolving(false);
      setSelectedException(null);
      toast.success(
        `Exception Resolved: ${exc.id}`,
        `Executed recommended action: "${exc.recommendedAction}"`
      );
    }, 600);
  };

  const handleReportAnomaly = () => {
    const created = addException({
      type: 'Stock Mismatch',
      severity: 'High',
      orderId: 'ORD-1042',
      sku: 'SKU-204',
      productName: 'Barcode Scanner X-200',
      zone: 'C',
      rootCause: 'Operator flagged count mismatch on shelf C-04-B2.',
      recommendedAction: 'Execute RFID cycle scan to update database quantity.'
    });
    toast.success('Floor Anomaly Logged', `Logged incident ${created.id} in Zone ${created.zone}.`);
  };

  const activeCount = exceptions.filter((e) => e.status !== 'Resolved').length;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <PageHeader
        title={
          <div className="flex items-center gap-3">
            <AlertOctagon className="w-7 h-7 text-rose-400" />
            <span>Exception Center</span>
          </div>
        }
        subtitle="Detect, investigate, and autonomously resolve inventory mismatches and fulfillment anomalies."
        badge={
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-950 text-rose-400 border border-rose-800">
            {activeCount} Active Anomalies
          </span>
        }
        actions={
          <Button
            variant="primary"
            size="sm"
            icon={<Plus className="w-4 h-4" />}
            onClick={handleReportAnomaly}
          >
            Report Floor Anomaly
          </Button>
        }
      />

      {/* Filter Tabs */}
      <Card className="p-3">
        <Tabs tabs={exceptionTabs} activeTab={activeTab} onChange={setActiveTab} />
      </Card>

      {/* Exceptions Grid */}
      {filteredExceptions.length === 0 ? (
        <EmptyState
          title="No exceptions in this category"
          description="All warehouse anomalies for this filter have been successfully investigated and resolved."
          actionLabel="View All Exceptions"
          onAction={() => setActiveTab('All')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredExceptions.map((exc) => {
            const isResolved = exc.status === 'Resolved';

            return (
              <Card
                key={exc.id}
                className={`p-5 glow-hover flex flex-col justify-between ${
                  isResolved
                    ? 'border-emerald-800/60 bg-emerald-950/10'
                    : exc.severity === 'Critical'
                    ? 'border-rose-500/50 bg-gradient-to-b from-rose-950/20 to-warehouse-card shadow-glow-rose'
                    : 'border-amber-500/40 bg-gradient-to-b from-amber-950/15 to-warehouse-card'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="h-8 w-8 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center text-sm font-bold">
                        {isResolved ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        ) : (
                          <AlertTriangle className={exc.severity === 'Critical' ? 'w-5 h-5 text-rose-400' : 'w-5 h-5 text-amber-400'} />
                        )}
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-white font-display flex items-center gap-2">
                          {exc.type}
                          <span className="text-[11px] font-mono text-slate-400 font-normal">
                            ({exc.id})
                          </span>
                        </h3>
                        <span className="text-xs font-semibold text-cyan-400">{exc.productName}</span>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        isResolved
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : exc.severity === 'Critical'
                          ? 'bg-rose-950 text-rose-300 border border-rose-800'
                          : 'bg-amber-950 text-amber-300 border border-amber-800'
                      }`}
                    >
                      {isResolved ? 'Resolved' : exc.severity}
                    </span>
                  </div>

                  {/* Metadata Row */}
                  <div className="grid grid-cols-3 gap-2 my-3 p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase">Target Order</span>
                      <p
                        className="font-mono font-bold text-blue-400 hover:underline cursor-pointer"
                        onClick={() => navigate(`/orders/${exc.orderId.replace('ORD-', '')}`)}
                      >
                        {exc.orderId}
                      </p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase">Target SKU</span>
                      <p className="font-mono font-bold text-cyan-400">{exc.sku}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase">Location</span>
                      <p className="font-bold text-white">Zone {exc.zone}</p>
                    </div>
                  </div>

                  {/* Root cause */}
                  <p className="text-xs text-slate-300 mb-2 leading-relaxed">
                    <strong className="text-slate-200">Root Cause:</strong> {exc.rootCause}
                  </p>

                  {/* Recommended Action */}
                  <div className="p-3 rounded-lg bg-blue-950/40 border border-blue-800/60 mb-4">
                    <p className="text-[10px] uppercase font-bold text-cyan-300 tracking-wider mb-0.5">
                      AI Recommended Action:
                    </p>
                    <p className="text-xs text-slate-200 font-medium">{exc.recommendedAction}</p>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> Detected: {exc.detectedAt}
                  </span>

                    <div className="flex items-center gap-2">
                    {isResolved ? (
                      <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> Resolved
                      </span>
                    ) : (
                      <>
                        {exc.severity === 'Critical' && (
                          <Button
                            variant="ai"
                            size="sm"
                            className="text-xs"
                            icon={<Zap className="w-3.5 h-3.5" />}
                            onClick={() => navigate('/war-room')}
                          >
                            Open in War Room ⚡
                          </Button>
                        )}
                        <Button
                          variant="secondary"
                          size="sm"
                          className="text-xs"
                          onClick={() => setSelectedException(exc)}
                        >
                          View Details
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          className="text-xs"
                          onClick={() => handleResolveAction(exc)}
                        >
                          Resolve
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Exception Detail Modal */}
      {selectedException && (
        <Modal
          isOpen={!!selectedException}
          onClose={() => setSelectedException(null)}
          title={`Exception Details: ${selectedException.id}`}
          subtitle={`${selectedException.type} • Order ${selectedException.orderId}`}
          footer={
            <>
              <Button variant="secondary" size="sm" onClick={() => setSelectedException(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => handleResolveAction(selectedException)}
                loading={isResolving}
              >
                Apply AI Resolution
              </Button>
            </>
          }
        >
          <div className="space-y-4 text-xs">
            <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-800 space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400">Exception Category:</span>
                <span className="font-bold text-white">{selectedException.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Severity Tier:</span>
                <span className="font-bold text-rose-400">{selectedException.severity}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Detected Timestamp:</span>
                <span className="font-mono text-slate-300">{selectedException.detectedAt}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Assigned Handler:</span>
                <span className="text-cyan-400 font-semibold">{selectedException.assignedTo}</span>
              </div>
            </div>

            <div>
              <p className="font-bold text-slate-300 uppercase tracking-wider mb-1">Root Cause Diagnosis:</p>
              <p className="text-slate-200 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                {selectedException.rootCause}
              </p>
            </div>

            <div>
              <p className="font-bold text-cyan-400 uppercase tracking-wider mb-1">AI Resolution Workflow:</p>
              <p className="text-slate-200 bg-blue-950/40 p-3 rounded-lg border border-blue-800">
                {selectedException.recommendedAction}
              </p>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
