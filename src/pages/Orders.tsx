import React, { useState, useMemo } from 'react';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Tabs } from '../components/ui/Tabs';
import { Button } from '../components/ui/Button';
import { PriorityBadge } from '../components/ui/PriorityBadge';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { useWarehouse } from '../context/WarehouseContext';
import { Order } from '../types';
import {
  Search,
  Filter,
  ArrowUpDown,
  Clock,
  Eye,
  AlertTriangle,
  Flame,
  CheckCircle2,
  FileSpreadsheet,
  Plus,
  Sparkles
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../components/ui/Toast';

export const Orders: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { orders, openCreateOrderModal } = useWarehouse();

  const [searchTerm, setSearchTerm] = useState('');
  const [activeStatusTab, setActiveStatusTab] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [slaFilter, setSlaFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'sla' | 'value' | 'priority' | 'date'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const statusTabs = [
    { id: 'All', label: 'All Orders', count: orders.length },
    { id: 'Pending', label: 'Pending', count: orders.filter((o) => o.status === 'Pending').length },
    { id: 'Picking', label: 'Picking', count: orders.filter((o) => o.status === 'Picking').length },
    { id: 'Packing', label: 'Packing', count: orders.filter((o) => o.status === 'Packing').length },
    { id: 'QC Check', label: 'QC Check', count: orders.filter((o) => o.status === 'QC Check').length },
    { id: 'Ready for Dispatch', label: 'Ready', count: orders.filter((o) => o.status === 'Ready for Dispatch').length },
    { id: 'Dispatched', label: 'Dispatched', count: orders.filter((o) => o.status === 'Dispatched').length },
  ];

  const filteredOrders = useMemo(() => {
    return orders
      .filter((order) => {
        const matchesSearch =
          order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
          order.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
          order.destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
          order.id.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = activeStatusTab === 'All' || order.status === activeStatusTab;
        const matchesPriority = priorityFilter === 'All' || order.priority === priorityFilter;
        const matchesSla = slaFilter === 'All' || order.slaStatus === slaFilter;

        return matchesSearch && matchesStatus && matchesPriority && matchesSla;
      })
      .sort((a, b) => {
        let comparison = 0;
        if (sortBy === 'sla') {
          comparison = a.slaMinutesRemaining - b.slaMinutesRemaining;
        } else if (sortBy === 'value') {
          comparison = b.totalValue - a.totalValue;
        } else if (sortBy === 'priority') {
          const priorityWeights = { Critical: 4, High: 3, Medium: 2, Low: 1 };
          comparison = priorityWeights[b.priority] - priorityWeights[a.priority];
        } else {
          comparison = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        return sortOrder === 'asc' ? comparison : -comparison;
      });
  }, [orders, searchTerm, activeStatusTab, priorityFilter, slaFilter, sortBy, sortOrder]);

  const handleExportCSV = () => {
    const headers = ['OrderNumber,Customer,Tier,Destination,ItemsCount,TotalValue,Priority,Status,Zone,SLA'];
    const rows = filteredOrders.map(o => `"${o.orderNumber}","${o.customer}","${o.companyTier}","${o.destination}",${o.itemsCount},${o.totalValue},"${o.priority}","${o.status}","${o.zone}","${o.slaDeadline}"`);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `waremind_orders_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success('Orders Exported', `Exported ${filteredOrders.length} orders to CSV format.`);
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <PageHeader
        title="Fulfillment Orders"
        subtitle="Manage and prioritize warehouse fulfillment."
        badge={
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-950 text-blue-400 border border-blue-800">
            {filteredOrders.length} active orders
          </span>
        }
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              icon={<FileSpreadsheet className="w-4 h-4" />}
              onClick={handleExportCSV}
            >
              Export CSV
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<Plus className="w-4 h-4" />}
              onClick={openCreateOrderModal}
            >
              Stage New Order
            </Button>
          </>
        }
      />

      {/* Filter and Search Bar */}
      <Card className="p-4 space-y-3">
        {/* Status Tabs */}
        <Tabs tabs={statusTabs} activeTab={activeStatusTab} onChange={setActiveStatusTab} />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-warehouse-border/60">
          <Input
            placeholder="Search by Order #, Customer, Destination..."
            icon={<Search className="w-4 h-4" />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <Select
            label=""
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            options={[
              { value: 'All', label: 'All Priorities' },
              { value: 'Critical', label: 'Critical Priority Only' },
              { value: 'High', label: 'High Priority Only' },
              { value: 'Medium', label: 'Medium Priority' },
              { value: 'Low', label: 'Low Priority' },
            ]}
          />

          <Select
            label=""
            value={slaFilter}
            onChange={(e) => setSlaFilter(e.target.value)}
            options={[
              { value: 'All', label: 'All SLA Statuses' },
              { value: 'At Risk', label: '🚨 At Risk (SLA < 45m)' },
              { value: 'On Track', label: '🟢 On Track' },
            ]}
          />

          <div className="flex items-center gap-2">
            <Select
              className="flex-1"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              options={[
                { value: 'sla', label: 'Sort: SLA Urgency' },
                { value: 'priority', label: 'Sort: Priority Tier' },
                { value: 'value', label: 'Sort: Order Value' },
                { value: 'date', label: 'Sort: Created Time' },
              ]}
            />
            <Button
              variant="outline"
              size="sm"
              className="p-2"
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              title={`Sort ${sortOrder === 'asc' ? 'Descending' : 'Ascending'}`}
            >
              <ArrowUpDown className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </Card>

      {/* Orders Data Table */}
      <Card className="p-0 overflow-hidden border-slate-800">
        {filteredOrders.length === 0 ? (
          <EmptyState
            title="No matching orders found"
            description="Try changing your search keywords or adjusting the priority/status filters."
            actionLabel="Reset Filters"
            onAction={() => {
              setSearchTerm('');
              setActiveStatusTab('All');
              setPriorityFilter('All');
              setSlaFilter('All');
            }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-900/90 text-slate-400 font-semibold border-b border-warehouse-border uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Order ID</th>
                  <th className="py-3 px-4">Customer & Tier</th>
                  <th className="py-3 px-4">Items</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">SLA Deadline</th>
                  <th className="py-3 px-4">Total Value</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">AI Risk</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredOrders.map((order) => {
                  const isCritical = order.priority === 'Critical';
                  const isAtRisk = order.slaStatus === 'At Risk';

                  return (
                    <tr
                      key={order.id}
                      onClick={() => navigate(`/orders/${order.id}`)}
                      className={`hover:bg-slate-800/50 cursor-pointer transition-colors ${
                        isCritical && isAtRisk ? 'bg-rose-950/10' : ''
                      }`}
                    >
                      {/* Order ID */}
                      <td className="py-3 px-4 font-mono font-bold text-blue-400 hover:text-blue-300">
                        {order.orderNumber}
                      </td>

                      {/* Customer */}
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-100 truncate max-w-[180px]">
                          {order.customer}
                        </p>
                        <p className="text-[10px] text-slate-400 truncate max-w-[180px]">
                          {order.destination}
                        </p>
                      </td>

                      {/* Items */}
                      <td className="py-3 px-4">
                        <span className="font-mono text-slate-300 font-semibold">
                          {order.itemsCount} SKUs
                        </span>
                        <span className="text-[10px] text-slate-400 block">
                          Zone {order.zone}
                        </span>
                      </td>

                      {/* Priority */}
                      <td className="py-3 px-4">
                        <PriorityBadge priority={order.priority} size="sm" />
                      </td>

                      {/* SLA */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 font-medium">
                          <Clock className={`w-3.5 h-3.5 ${isAtRisk ? 'text-rose-400 animate-pulse' : 'text-slate-400'}`} />
                          <span
                            className={
                              isAtRisk
                                ? 'text-rose-400 font-bold font-mono'
                                : 'text-slate-300 font-mono'
                            }
                          >
                            {order.slaMinutesRemaining}m left
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400">{order.slaDeadline}</span>
                      </td>

                      {/* Value */}
                      <td className="py-3 px-4 font-mono font-semibold text-slate-200">
                        ${order.totalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4">
                        <StatusBadge status={order.status} size="sm" />
                      </td>

                      {/* Risk */}
                      <td className="py-3 px-4">
                        {order.riskScore > 75 ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-950 text-rose-400 border border-rose-800">
                            <Flame className="w-3 h-3" /> High Risk ({order.riskScore}%)
                          </span>
                        ) : order.riskScore > 40 ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-950 text-amber-400 border border-amber-800">
                            <AlertTriangle className="w-3 h-3" /> Med ({order.riskScore}%)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-950 text-emerald-400 border border-emerald-800">
                            <CheckCircle2 className="w-3 h-3" /> Low ({order.riskScore}%)
                          </span>
                        )}
                      </td>

                      {/* Action */}
                      <td className="py-3 px-4 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-xs text-blue-400 hover:text-blue-300"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/orders/${order.id}`);
                          }}
                        >
                          <Eye className="w-3.5 h-3.5 mr-1" />
                          View
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};
