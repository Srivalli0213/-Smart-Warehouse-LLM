import React from 'react';
import { Card } from '../ui/Card';
import { useWarehouse } from '../../context/WarehouseContext';
import { MapPin, Users, ShoppingBag, Gauge, ArrowUpRight, Flame, CheckCircle, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const ZoneStatusSection: React.FC = () => {
  const navigate = useNavigate();
  const { zones, orders, pickers } = useWarehouse();

  const getStatusBadge = (congestion: string) => {
    switch (congestion) {
      case 'Congested':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-rose-950/80 text-rose-400 border border-rose-800 shadow-glow-rose">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-400 animate-pulse" />
            🔴 Congested
          </span>
        );
      case 'Moderate':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-amber-950/80 text-amber-400 border border-amber-800 shadow-glow-amber">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            🟡 Moderate
          </span>
        );
      case 'Normal':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-950/80 text-emerald-400 border border-emerald-800">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            🟢 Normal
          </span>
        );
    }
  };

  const getCardBorder = (code: string) => {
    if (code === 'C') return 'border-rose-500/40 bg-gradient-to-b from-rose-950/10 to-warehouse-card';
    if (code === 'D') return 'border-amber-500/30 bg-gradient-to-b from-amber-950/10 to-warehouse-card';
    return 'border-slate-800 hover:border-slate-700';
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-emerald-950 text-emerald-400 border border-emerald-800/80">
            <MapPin className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white font-display">
              Warehouse Zone Status
            </h2>
            <p className="text-xs text-slate-400">
              Live spatial telemetry, picker density, and congestion heatmap.
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate('/picking')}
          className="text-xs font-semibold text-blue-400 hover:text-blue-300 inline-flex items-center gap-1 hover:underline"
        >
          <span>Zone Telemetry & Routing</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Visual Zone Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {zones.map((zone) => {
          const zoneActivePickers = pickers.filter(p => p.zone === zone.code && p.status === 'Active').length || 1;
          const zoneOrdersWaiting = orders.filter(o => o.zone === zone.code && o.status !== 'Dispatched').length;
          
          let congestionState = zone.congestion;
          let congestionPct = zone.congestionPercent;
          if (zoneOrdersWaiting >= 4) {
            congestionState = 'Congested';
            congestionPct = 85;
          } else if (zoneOrdersWaiting >= 2) {
            congestionState = 'Moderate';
            congestionPct = 52;
          } else {
            congestionState = 'Normal';
            congestionPct = 25;
          }

          return (
            <Card
              key={zone.code}
              className={`p-4 transition-all duration-200 glow-hover relative overflow-hidden flex flex-col justify-between ${getCardBorder(
                zone.code
              )}`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="h-7 w-7 rounded-lg bg-slate-800 text-cyan-400 font-bold font-display flex items-center justify-center text-sm border border-slate-700">
                      {zone.code}
                    </span>
                    <span className="text-xs font-bold text-white">Zone {zone.code}</span>
                  </div>
                  {getStatusBadge(congestionState)}
                </div>

                <p className="text-[11px] text-slate-400 line-clamp-2 my-2 leading-tight">
                  {zone.name.split(' - ')[1] || zone.description}
                </p>

                {/* Congestion Gauge Meter */}
                <div className="my-3 p-2.5 rounded-lg bg-slate-900/80 border border-slate-800/90 space-y-1.5">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-400 flex items-center gap-1">
                      <Gauge className="w-3 h-3 text-slate-400" /> Congestion
                    </span>
                    <span
                      className={`font-mono font-bold ${
                        congestionPct > 70
                          ? 'text-rose-400'
                          : congestionPct > 40
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                      }`}
                    >
                      {congestionPct}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        congestionPct > 70
                          ? 'bg-rose-500'
                          : congestionPct > 40
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                      style={{ width: `${congestionPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Metrics row */}
              <div className="pt-2 border-t border-slate-800/80 grid grid-cols-2 gap-2 text-[11px]">
                <div className="flex items-center gap-1.5 text-slate-300">
                  <Users className="w-3.5 h-3.5 text-blue-400" />
                  <span>
                    <strong className="text-white font-mono">{zoneActivePickers}</strong> pickers
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-300">
                  <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
                  <span>
                    <strong className="text-white font-mono">{zoneOrdersWaiting}</strong> waiting
                  </span>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
