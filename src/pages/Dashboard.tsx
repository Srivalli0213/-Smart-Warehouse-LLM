import React from 'react';
import { PageHeader } from '../components/layout/PageHeader';
import { KPICard } from '../components/ui/KPICard';
import { Button } from '../components/ui/Button';
import { AIRecommendationsSection } from '../components/dashboard/AIRecommendationsSection';
import { LiveOperationsSection } from '../components/dashboard/LiveOperationsSection';
import { ZoneStatusSection } from '../components/dashboard/ZoneStatusSection';
import { useWarehouse } from '../context/WarehouseContext';
import {
  Boxes,
  ShoppingBag,
  Clock,
  AlertTriangle,
  AlertOctagon,
  CheckCircle2,
  TrendingUp,
  Truck,
  Sparkles,
  RefreshCw,
  Share2,
  Bot,
  Plus
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../components/ui/Toast';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { kpis, openCreateOrderModal } = useWarehouse();

  const handleRefresh = () => {
    toast.info('Telemetry Synced', 'Refreshed all warehouse sensors, queues, and picker positions.');
  };

  const getKPIIcon = (index: number) => {
    const icons = [
      <Boxes className="w-5 h-5" />,
      <ShoppingBag className="w-5 h-5" />,
      <Clock className="w-5 h-5" />,
      <AlertOctagon className="w-5 h-5 text-rose-400" />,
      <AlertTriangle className="w-5 h-5 text-amber-400" />,
      <CheckCircle2 className="w-5 h-5 text-emerald-400" />,
      <TrendingUp className="w-5 h-5 text-blue-400" />,
      <Truck className="w-5 h-5 text-cyan-400" />,
    ];
    return icons[index % icons.length];
  };

  return (
    <div className="space-y-7 pb-10">
      {/* Header */}
      <PageHeader
        title={
          <div className="flex items-center gap-3">
            <span>Warehouse Command Center</span>
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-blue-950/80 text-blue-400 border border-blue-800">
              <Sparkles className="w-3 h-3 text-cyan-400" /> LIVE ENGINE
            </span>
          </div>
        }
        subtitle="Real-time operational intelligence and AI-driven decisions."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              icon={<RefreshCw className="w-4 h-4" />}
              onClick={handleRefresh}
            >
              Sync Telemetry
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<Plus className="w-4 h-4" />}
              onClick={openCreateOrderModal}
            >
              Stage Order
            </Button>
            <Button
              variant="ai"
              size="sm"
              icon={<Bot className="w-4 h-4" />}
              onClick={() => navigate('/copilot')}
            >
              Ask Copilot
            </Button>
          </>
        }
      />

      {/* 8 Primary KPI Cards */}
      <div>
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {kpis.map((kpi, index) => (
            <KPICard
              key={kpi.title}
              title={kpi.title}
              value={kpi.value}
              change={kpi.change}
              isPositive={kpi.isPositive}
              subtitle={kpi.subtitle}
              icon={getKPIIcon(index)}
            />
          ))}
        </div>
      </div>

      {/* AI Recommended Actions (Visually Prominent) */}
      <AIRecommendationsSection />

      {/* Live Warehouse Operations */}
      <LiveOperationsSection />

      {/* Warehouse Zone Status Grid */}
      <ZoneStatusSection />
    </div>
  );
};
