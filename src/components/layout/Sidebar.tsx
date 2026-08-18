import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Boxes,
  BrainCircuit,
  Boxes as PickingIcon,
  AlertOctagon,
  LineChart,
  Bot,
  Settings,
  X,
  Sparkles,
  ChevronRight,
  Zap
} from 'lucide-react';
import { useWarehouse } from '../../context/WarehouseContext';
import { cn } from '../../utils/cn';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  isCollapsed: boolean;
  setIsCollapsed: (v: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  isCollapsed,
}) => {
  const location = useLocation();
  const { orders, skus, exceptions, openAIRecModal, isWarRoomActive } = useWarehouse();

  const atRiskCount = orders.filter((o) => o.slaStatus === 'At Risk').length;
  const lowStockCount = skus.filter((s) => s.status !== 'Healthy').length;
  const openExceptionsCount = exceptions.filter((e) => e.status !== 'Resolved').length;

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    {
      to: '/war-room',
      label: 'AI War Room',
      icon: Zap,
      badge: isWarRoomActive ? '1 Critical' : 'Resolved ✓',
      badgeColor: isWarRoomActive ? 'bg-rose-950/90 text-rose-300 border-rose-800 animate-pulse' : 'bg-emerald-950 text-emerald-400 border-emerald-800',
      isAI: true,
      glow: isWarRoomActive
    },
    {
      to: '/orders',
      label: 'Orders',
      icon: Package,
      badge: atRiskCount > 0 ? `${atRiskCount} At Risk` : undefined,
      badgeColor: 'bg-rose-950/80 text-rose-400 border-rose-800'
    },
    {
      to: '/inventory',
      label: 'Inventory',
      icon: Boxes,
      badge: lowStockCount > 0 ? `${lowStockCount} Low` : undefined,
      badgeColor: 'bg-amber-950/80 text-amber-400 border-amber-800'
    },
    { to: '/allocation', label: 'Smart Allocation', icon: BrainCircuit, isAI: true },
    { to: '/picking', label: 'Picking & Packing', icon: PickingIcon },
    {
      to: '/exceptions',
      label: 'Exceptions',
      icon: AlertOctagon,
      badge: openExceptionsCount > 0 ? `${openExceptionsCount} Open` : undefined,
      badgeColor: 'bg-rose-950/80 text-rose-400 border-rose-800'
    },
    { to: '/analytics', label: 'Analytics', icon: LineChart },
    { to: '/copilot', label: 'AI Copilot', icon: Bot, isAI: true, glow: true },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar container */}
      <aside
        className={cn(
          'fixed top-0 bottom-0 left-0 z-40 flex flex-col bg-warehouse-card border-r border-warehouse-border transition-all duration-300 ease-in-out lg:static',
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
          isCollapsed ? 'w-20' : 'w-64'
        )}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-warehouse-border/80">
          <NavLink to="/" className="flex items-center gap-3 group" onClick={onClose}>
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-glow-sm text-white font-bold tracking-tight">
              <BrainCircuit className="w-5 h-5 text-cyan-300 group-hover:rotate-12 transition-transform duration-300" />
            </div>
            {!isCollapsed && (
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-white font-display text-base tracking-wide">
                    WareMind <span className="text-cyan-400">AI</span>
                  </span>
                  <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 bg-blue-900/60 text-blue-300 rounded border border-blue-700/50">
                    v1.0
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 font-medium tracking-tight">
                  Warehouse Intelligence
                </span>
              </div>
            )}
          </NavLink>

          {/* Close for mobile */}
          <button
            onClick={onClose}
            className="lg:hidden p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation List */}
        <div className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {!isCollapsed && (
            <div className="px-3 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Operational Modules
            </div>
          )}

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.exact
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to) && item.to !== '/';

            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group relative',
                  isActive
                    ? 'bg-blue-600/15 text-blue-400 border border-blue-500/40 shadow-glow-sm font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent',
                  item.glow && !isActive && 'hover:border-indigo-500/30'
                )}
                title={isCollapsed ? item.label : undefined}
              >
                <div
                  className={cn(
                    'p-1 rounded-lg transition-colors',
                    isActive ? 'text-blue-400' : 'text-slate-400 group-hover:text-slate-200',
                    item.isAI && 'text-cyan-400'
                  )}
                >
                  <Icon className="w-5 h-5" />
                </div>

                {!isCollapsed && (
                  <div className="flex items-center justify-between flex-1 min-w-0">
                    <span className="truncate">{item.label}</span>
                    <div className="flex items-center gap-1.5">
                      {item.isAI && (
                        <span className="p-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800/50">
                          <Sparkles className="w-3 h-3" />
                        </span>
                      )}
                      {item.badge && (
                        <span
                          className={cn(
                            'text-[10px] font-bold px-1.5 py-0.5 rounded-full border',
                            item.badgeColor
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {isActive && (
                  <span className="absolute left-0 top-2 bottom-2 w-1 bg-blue-500 rounded-r-full" />
                )}
              </NavLink>
            );
          })}
        </div>
      </aside>
    </>
  );
};
