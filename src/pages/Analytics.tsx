import React, { useState } from 'react';
import { PageHeader } from '../components/layout/PageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { KPICard } from '../components/ui/KPICard';
import { mockAnalyticsData } from '../data/mockData';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import {
  LineChart as AnalyticsIcon,
  TrendingUp,
  Clock,
  CheckCircle2,
  Truck,
  Calendar,
  Download,
  Filter
} from 'lucide-react';
import { useToast } from '../components/ui/Toast';

export const Analytics: React.FC = () => {
  const toast = useToast();
  const [timeRange, setTimeRange] = useState('Today');

  const handleExportReport = () => {
    toast.success('Analytics Report Exported', 'Downloaded comprehensive warehouse operational intelligence summary.');
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 border border-slate-700 p-2.5 rounded-lg shadow-xl text-xs">
          <p className="font-bold text-white mb-1">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={`item-${index}`} style={{ color: entry.color || entry.fill }} className="font-medium">
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <PageHeader
        title={
          <div className="flex items-center gap-3">
            <AnalyticsIcon className="w-7 h-7 text-blue-400" />
            <span>Operational Analytics</span>
          </div>
        }
        subtitle="Deep telemetry analysis across order trends, SLA velocity, and zone throughput."
        badge={
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-950 text-blue-400 border border-blue-800">
            Real-time Aggregation
          </span>
        }
        actions={
          <>
            <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-lg p-1">
              {['Today', '7 Days', '30 Days'].map((t) => (
                <button
                  key={t}
                  onClick={() => setTimeRange(t)}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                    timeRange === t ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <Button
              variant="outline"
              size="sm"
              icon={<Download className="w-4 h-4" />}
              onClick={handleExportReport}
            >
              Export Report
            </Button>
          </>
        }
      />

      {/* Primary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Fulfillment Rate"
          value="94.7%"
          change="+3.2%"
          isPositive={true}
          subtitle="Orders completed on time"
          icon={<CheckCircle2 className="w-5 h-5 text-emerald-400" />}
        />
        <KPICard
          title="Average Picking Time"
          value="8.4 min"
          change="-11%"
          isPositive={true}
          subtitle="Down from 9.4m last month"
          icon={<Clock className="w-5 h-5 text-blue-400" />}
        />
        <KPICard
          title="Average Packing Time"
          value="4.2 min"
          change="-4.5%"
          isPositive={true}
          subtitle="Standard carton prep"
          icon={<TrendingUp className="w-5 h-5 text-cyan-400" />}
        />
        <KPICard
          title="Dispatch SLA"
          value="91.8%"
          change="+4.5%"
          isPositive={true}
          subtitle="Same-day freight carrier pickup"
          icon={<Truck className="w-5 h-5 text-emerald-400" />}
        />
      </div>

      {/* Charts Grid Row 1: Line Chart & Area Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Orders Trend */}
        <Card className="p-5">
          <CardHeader>
            <div>
              <CardTitle>Orders Trend & Fulfillment</CardTitle>
              <p className="text-xs text-slate-400">Total orders intake vs completed fulfillment</p>
            </div>
          </CardHeader>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={mockAnalyticsData.ordersTrend} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="time" stroke="#64748b" textAnchor="middle" style={{ fontSize: '11px' }} />
                <YAxis stroke="#64748b" style={{ fontSize: '11px' }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Line type="monotone" dataKey="orders" stroke="#3b82f6" strokeWidth={2.5} name="Orders Received" dot={{ r: 3 }} />
                <Line type="monotone" dataKey="fulfilled" stroke="#10b981" strokeWidth={2.5} name="Orders Fulfilled" dot={{ r: 3 }} />
                <Line type="monotone" dataKey="slaBreaches" stroke="#ef4444" strokeWidth={2} name="SLA Breaches" strokeDasharray="4 4" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Chart 2: Fulfillment Performance */}
        <Card className="p-5">
          <CardHeader>
            <div>
              <CardTitle>Weekly Fulfillment Throughput (%)</CardTitle>
              <p className="text-xs text-slate-400">Picking, packing, and dispatch efficiency</p>
            </div>
          </CardHeader>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockAnalyticsData.fulfillmentPerformance} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPicking" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorPacking" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" style={{ fontSize: '11px' }} />
                <YAxis domain={[80, 100]} stroke="#64748b" style={{ fontSize: '11px' }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Area type="monotone" dataKey="pickingRate" stroke="#3b82f6" fillOpacity={1} fill="url(#colorPicking)" name="Picking Rate %" />
                <Area type="monotone" dataKey="packingRate" stroke="#10b981" fillOpacity={1} fill="url(#colorPacking)" name="Packing Rate %" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Charts Grid Row 2: Donut Chart & Stacked Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 3: Orders by Priority */}
        <Card className="p-5 flex flex-col justify-between">
          <CardHeader>
            <div>
              <CardTitle>Orders by Priority Tier</CardTitle>
              <p className="text-xs text-slate-400">Critical vs High vs Standard distribution</p>
            </div>
          </CardHeader>
          <div className="h-60 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={mockAnalyticsData.priorityBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {mockAnalyticsData.priorityBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Chart 4: Inventory Health by Category */}
        <Card className="p-5 lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Inventory Health by Category (%)</CardTitle>
              <p className="text-xs text-slate-400">Stock condition across product categories</p>
            </div>
          </CardHeader>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockAnalyticsData.inventoryHealth} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="category" stroke="#64748b" style={{ fontSize: '11px' }} />
                <YAxis stroke="#64748b" style={{ fontSize: '11px' }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar dataKey="healthy" stackId="a" fill="#10b981" name="Healthy %" />
                <Bar dataKey="lowStock" stackId="a" fill="#f59e0b" name="Low Stock %" />
                <Bar dataKey="critical" stackId="a" fill="#ef4444" name="Critical %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Charts Grid Row 3: Exceptions by Type & Zone Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 5: Exceptions by Type */}
        <Card className="p-5">
          <CardHeader>
            <div>
              <CardTitle>Active Exceptions by Anomaly Type</CardTitle>
              <p className="text-xs text-slate-400">Breakdown of operational disruptions</p>
            </div>
          </CardHeader>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockAnalyticsData.exceptionsByType} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis type="number" stroke="#64748b" style={{ fontSize: '11px' }} />
                <YAxis type="category" dataKey="type" stroke="#64748b" style={{ fontSize: '10px' }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} name="Incidents" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Chart 6: Picking Performance by Zone */}
        <Card className="p-5">
          <CardHeader>
            <div>
              <CardTitle>Zone Picking Duration vs SLA Target (min)</CardTitle>
              <p className="text-xs text-slate-400">Actual pick duration compared to benchmark</p>
            </div>
          </CardHeader>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockAnalyticsData.pickingByZone} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="zone" stroke="#64748b" style={{ fontSize: '11px' }} />
                <YAxis stroke="#64748b" style={{ fontSize: '11px' }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar dataKey="avgMinutes" fill="#3b82f6" name="Actual Avg (min)" />
                <Bar dataKey="target" fill="#64748b" name="Target SLA (min)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
};
