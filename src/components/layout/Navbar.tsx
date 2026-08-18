import React, { useState } from 'react';
import {
  Menu,
  Search,
  Bell,
  Building2,
  ChevronDown,
  Activity,
  User,
  ShieldCheck,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Flame,
  ArrowRight,
  Plus,
  Sun,
  Moon,
  Sparkles
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useWarehouse } from '../../context/WarehouseContext';
import { cn } from '../../utils/cn';

interface NavbarProps {
  onOpenSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenSidebar }) => {
  const navigate = useNavigate();
  const { openCreateOrderModal, openAIRecModal, exceptions, orders, theme, toggleTheme } = useWarehouse();
  const [isWarehouseDropdownOpen, setIsWarehouseDropdownOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWarehouse, setSelectedWarehouse] = useState('Main Warehouse — Dallas Central Hub');

  const warehouses = [
    { id: 'wh-1', name: 'Main Warehouse — Dallas Central Hub', status: 'Optimal (94.7%)', active: true },
    { id: 'wh-2', name: 'Chicago North Staging Facility', status: 'Normal (91.2%)', active: false },
    { id: 'wh-3', name: 'Memphis Air Cargo Hub', status: 'High Traffic (88.4%)', active: false },
  ];

  const unreadAlertsCount = exceptions.filter((e) => e.status !== 'Resolved').length;

  const notifications = [
    {
      id: 'n1',
      title: 'Critical Stock Conflict Detected',
      desc: 'SKU-204 has 7 units available vs 15 demanded.',
      time: '2 mins ago',
      type: 'critical',
      link: '/allocation',
    },
    {
      id: 'n2',
      title: 'Zone C Congestion Alert',
      desc: 'Picker density at 88% in narrow storage aisles.',
      time: '12 mins ago',
      type: 'warning',
      link: '/picking',
    },
    {
      id: 'n3',
      title: 'Missing Item Exception Filed',
      desc: 'Order #1051 flagged missing SKU-305 scanner in Zone B.',
      time: '18 mins ago',
      type: 'critical',
      link: '/exceptions',
    },
    {
      id: 'n4',
      title: 'Replenishment Recommended',
      desc: 'SKU-102 heavy tape will stock out in 3 days.',
      time: '35 mins ago',
      type: 'info',
      link: '/inventory',
    },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const query = searchQuery.trim().toLowerCase();
    
    // Check if query directly matches any order number
    const matchedOrder = orders.find(o => o.orderNumber.toLowerCase().includes(query) || o.id === query);
    if (matchedOrder) {
      navigate(`/orders/${matchedOrder.id}`);
      return;
    }

    if (query.startsWith('ord') || query.includes('order')) {
      navigate('/orders');
    } else if (query.startsWith('sku') || query.includes('tape') || query.includes('scanner') || query.includes('stock')) {
      navigate('/inventory');
    } else if (query.includes('zone') || query.includes('pick') || query.includes('arjun')) {
      navigate('/picking');
    } else if (query.includes('exception') || query.includes('missing') || query.includes('damage')) {
      navigate('/exceptions');
    } else {
      navigate('/orders');
    }
  };

  return (
    <header className="h-16 bg-warehouse-card border-b border-warehouse-border px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 backdrop-blur-md">
      {/* Left side: Hamburger & Warehouse Selector */}
      <div className="flex items-center gap-3 sm:gap-4 flex-1 max-w-xl">
        <button
          onClick={onOpenSidebar}
          className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          aria-label="Toggle Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Warehouse Selector Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setIsWarehouseDropdownOpen(!isWarehouseDropdownOpen);
              setIsNotificationsOpen(false);
              setIsProfileOpen(false);
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-700/80 hover:border-slate-600 text-xs sm:text-sm font-semibold text-slate-200 transition-colors shadow-sm"
          >
            <Building2 className="w-4 h-4 text-blue-400 flex-shrink-0" />
            <span className="truncate max-w-[140px] sm:max-w-[220px]">{selectedWarehouse}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {isWarehouseDropdownOpen && (
            <div className="absolute left-0 mt-2 w-72 bg-warehouse-card border border-slate-700 rounded-xl shadow-2xl z-50 p-1.5 animate-fadeIn">
              <div className="px-3 py-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800">
                Switch Warehouse Facility
              </div>
              <div className="py-1">
                {warehouses.map((wh) => (
                  <button
                    key={wh.id}
                    onClick={() => {
                      setSelectedWarehouse(wh.name);
                      setIsWarehouseDropdownOpen(false);
                    }}
                    className={cn(
                      'w-full text-left px-3 py-2 rounded-lg text-xs flex flex-col gap-0.5 transition-colors',
                      selectedWarehouse === wh.name
                        ? 'bg-blue-600/20 text-blue-400 font-semibold'
                        : 'text-slate-300 hover:bg-slate-800'
                    )}
                  >
                    <span className="font-medium text-slate-100">{wh.name}</span>
                    <span className="text-[10px] text-slate-400">{wh.status}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Global Search */}
        <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 relative max-w-sm">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search Orders (e.g. ORD-1042), SKUs, Zones..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-900/80 border border-slate-700/80 rounded-lg text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          />
        </form>
      </div>

      {/* Right side: New Order Button, Operational status, Notifications, Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Quick New Order Button */}
        <button
          onClick={openCreateOrderModal}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-glow-sm transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Stage Order</span>
        </button>

        {/* Operational Status Pill */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-950/60 border border-emerald-800/80 text-emerald-400 text-xs font-medium shadow-glow-emerald">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span>Operations Normal</span>
        </div>

        {/* AI Recommendations Action Trigger */}
        <button
          onClick={openAIRecModal}
          className="relative inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-cyan-950/80 hover:bg-cyan-900/90 border border-cyan-800/80 text-cyan-300 text-xs font-semibold shadow-glow-sm transition-all group"
          title="Open AI Recommended Actions"
          aria-label="AI Recommended Actions"
        >
          <Sparkles className="w-4 h-4 text-cyan-400 group-hover:rotate-12 transition-transform" />
          <span className="hidden sm:inline">AI Actions</span>
          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-cyan-500 text-[10px] font-bold text-slate-950 font-mono">
            3
          </span>
        </button>

        {/* Theme Toggle Button (Light/Dark) */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors flex items-center justify-center"
          title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          aria-label="Toggle Theme"
        >
          {theme === 'light' ? (
            <Moon className="w-5 h-5 text-indigo-500 hover:text-indigo-600 transition-transform hover:scale-110" />
          ) : (
            <Sun className="w-5 h-5 text-amber-400 hover:text-amber-300 transition-transform hover:scale-110" />
          )}
        </button>

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => {
              setIsNotificationsOpen(!isNotificationsOpen);
              setIsWarehouseDropdownOpen(false);
              setIsProfileOpen(false);
            }}
            className="relative p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white shadow-glow-rose">
              {unreadAlertsCount}
            </span>
          </button>

          {/* Notifications Drawer */}
          {isNotificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-warehouse-card border border-slate-700 rounded-xl shadow-2xl z-50 p-2 animate-fadeIn">
              <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800">
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Operational Alerts (4)
                </span>
                <span className="text-[11px] text-blue-400 cursor-pointer hover:underline">
                  Mark all read
                </span>
              </div>
              <div className="divide-y divide-slate-800/60 max-h-80 overflow-y-auto">
                {notifications.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      setIsNotificationsOpen(false);
                      navigate(item.link);
                    }}
                    className="p-3 hover:bg-slate-800/80 cursor-pointer transition-colors flex items-start gap-3 rounded-lg my-1"
                  >
                    <div className="mt-0.5">
                      {item.type === 'critical' ? (
                        <Flame className="w-4 h-4 text-rose-400" />
                      ) : item.type === 'warning' ? (
                        <AlertTriangle className="w-4 h-4 text-amber-400" />
                      ) : (
                        <Activity className="w-4 h-4 text-blue-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-slate-200 truncate">{item.title}</p>
                        <span className="text-[10px] text-slate-400 ml-2 whitespace-nowrap">{item.time}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-2 border-t border-slate-800 text-center">
                <button
                  onClick={() => {
                    setIsNotificationsOpen(false);
                    navigate('/exceptions');
                  }}
                  className="text-xs text-blue-400 hover:text-blue-300 font-medium inline-flex items-center gap-1"
                >
                  <span>View Exception Center</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Avatar & Profile */}
        <div className="relative">
          <button
            onClick={() => {
              setIsProfileOpen(!isProfileOpen);
              setIsWarehouseDropdownOpen(false);
              setIsNotificationsOpen(false);
            }}
            className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-cyan-500 text-white font-bold flex items-center justify-center text-xs shadow-glow-sm">
              WM
            </div>
            <div className="hidden xl:flex flex-col text-left">
              <span className="text-xs font-semibold text-white leading-tight">Warehouse Admin</span>
              <span className="text-[10px] text-slate-400">Dallas Operations</span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden xl:block" />
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-warehouse-card border border-slate-700 rounded-xl shadow-2xl z-50 p-2 animate-fadeIn">
              <div className="px-3 py-2 border-b border-slate-800">
                <p className="text-xs font-bold text-white">Operations Controller</p>
                <p className="text-[11px] text-slate-400">admin@waremind.ai</p>
              </div>
              <div className="py-1">
                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    navigate('/settings');
                  }}
                  className="w-full text-left px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 rounded-lg flex items-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4 text-blue-400" />
                  <span>Role & Priority Rules</span>
                </button>
                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    navigate('/settings');
                  }}
                  className="w-full text-left px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 rounded-lg flex items-center gap-2"
                >
                  <User className="w-4 h-4 text-slate-400" />
                  <span>Profile Preferences</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
