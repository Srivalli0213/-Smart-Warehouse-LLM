import React, { useState } from 'react';
import { PageHeader } from '../components/layout/PageHeader';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Tabs } from '../components/ui/Tabs';
import {
  Settings as SettingsIcon,
  Building,
  Bell,
  Scale,
  Boxes,
  User,
  Palette,
  Save,
  CheckCircle2,
  ShieldCheck
} from 'lucide-react';
import { useToast } from '../components/ui/Toast';
import { useWarehouse } from '../context/WarehouseContext';

export const Settings: React.FC = () => {
  const toast = useToast();
  const { theme, setTheme } = useWarehouse();
  const [activeTab, setActiveTab] = useState('warehouse');

  const [warehouseName, setWarehouseName] = useState('Main Warehouse — Dallas Central Hub');
  const [warehouseCode, setWarehouseCode] = useState('DFW-01');
  const [capacityPallets, setCapacityPallets] = useState('45000');
  const [slaBufferMin, setSlaBufferMin] = useState('45');
  const [vipWeight, setVipWeight] = useState('0.45');
  const [valueWeight, setValueWeight] = useState('0.30');
  const [autoReorder, setAutoReorder] = useState(true);
  const [slackAlerts, setSlackAlerts] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);

  const handleSaveSettings = () => {
    toast.success('Configuration Saved', 'Warehouse priority rules and telemetry parameters updated successfully.');
  };

  const tabs = [
    { id: 'warehouse', label: 'Warehouse Facility', icon: <Building className="w-4 h-4" /> },
    { id: 'priority', label: 'AI Priority & SLA Rules', icon: <Scale className="w-4 h-4" /> },
    { id: 'reorder', label: 'Reorder Automation', icon: <Boxes className="w-4 h-4" /> },
    { id: 'notifications', label: 'Notification Channels', icon: <Bell className="w-4 h-4" /> },
    { id: 'appearance', label: 'Display & Appearance', icon: <Palette className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <PageHeader
        title={
          <div className="flex items-center gap-3">
            <SettingsIcon className="w-7 h-7 text-slate-400" />
            <span>Settings & Operational Rules</span>
          </div>
        }
        subtitle="Configure warehouse facility metadata, AI allocation weights, and automated threshold alerts."
        actions={
          <Button
            variant="primary"
            size="sm"
            icon={<Save className="w-4 h-4" />}
            onClick={handleSaveSettings}
          >
            Save Configuration
          </Button>
        }
      />

      {/* Tabs */}
      <Card className="p-3 border-slate-800">
        <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
      </Card>

      {/* Tab Panels */}
      {activeTab === 'warehouse' && (
        <Card className="p-6 space-y-6">
          <CardHeader>
            <div>
              <CardTitle>Warehouse Facility Profile</CardTitle>
              <p className="text-xs text-slate-400">Physical facility information and total zone capacities.</p>
            </div>
          </CardHeader>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Warehouse Name"
              value={warehouseName}
              onChange={(e) => setWarehouseName(e.target.value)}
            />
            <Input
              label="Facility Code"
              value={warehouseCode}
              onChange={(e) => setWarehouseCode(e.target.value)}
            />
            <Input
              label="Total Pallet Storage Capacity"
              value={capacityPallets}
              onChange={(e) => setCapacityPallets(e.target.value)}
            />
            <Select
              label="Operating Timezone"
              value="America/Chicago"
              onChange={() => {}}
              options={[
                { value: 'America/Chicago', label: 'Central Time (CT) — Dallas' },
                { value: 'America/New_York', label: 'Eastern Time (ET) — New York' },
                { value: 'America/Los_Angeles', label: 'Pacific Time (PT) — Los Angeles' },
              ]}
            />
          </div>
        </Card>
      )}

      {activeTab === 'priority' && (
        <Card className="p-6 space-y-6">
          <CardHeader>
            <div>
              <CardTitle>AI Allocation & Multi-Criteria Weights</CardTitle>
              <p className="text-xs text-slate-400">Adjust the mathematical scoring weights for conflict resolution.</p>
            </div>
          </CardHeader>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase">
                SLA Urgency Weight (Current: {vipWeight})
              </label>
              <input
                type="range"
                min="0.1"
                max="0.8"
                step="0.05"
                value={vipWeight}
                onChange={(e) => setVipWeight(e.target.value)}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">Higher values prioritize imminent SLA deadlines.</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase">
                Order Monetary Value Weight (Current: {valueWeight})
              </label>
              <input
                type="range"
                min="0.1"
                max="0.8"
                step="0.05"
                value={valueWeight}
                onChange={(e) => setValueWeight(e.target.value)}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">Higher values protect high-revenue enterprise orders.</span>
            </div>

            <Input
              label="SLA 'At-Risk' Threshold Buffer (Minutes)"
              value={slaBufferMin}
              onChange={(e) => setSlaBufferMin(e.target.value)}
            />
          </div>
        </Card>
      )}

      {activeTab === 'reorder' && (
        <Card className="p-6 space-y-6">
          <CardHeader>
            <div>
              <CardTitle>Automated Reorder Forecasting</CardTitle>
              <p className="text-xs text-slate-400">Configure safety stock triggers and vendor lead-time offsets.</p>
            </div>
          </CardHeader>

          <div className="space-y-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={autoReorder}
                onChange={(e) => setAutoReorder(e.target.checked)}
                className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-blue-600 focus:ring-blue-500"
              />
              <div>
                <span className="text-xs font-semibold text-white block">Auto-generate Reorder Purchase Orders</span>
                <span className="text-[11px] text-slate-400">Trigger PO draft when predicted stockout falls under 3 days.</span>
              </div>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-800">
              <Select
                label="Safety Stock Buffer Level"
                value="standard"
                onChange={() => {}}
                options={[
                  { value: 'conservative', label: 'Conservative (Z = 2.33, 99% Service Level)' },
                  { value: 'standard', label: 'Standard (Z = 1.65, 95% Service Level)' },
                  { value: 'aggressive', label: 'Lean / Aggressive (Z = 1.28, 90% Service Level)' },
                ]}
              />
            </div>
          </div>
        </Card>
      )}

      {activeTab === 'notifications' && (
        <Card className="p-6 space-y-6">
          <CardHeader>
            <div>
              <CardTitle>Telemetry & Alert Webhooks</CardTitle>
              <p className="text-xs text-slate-400">Dispatch live alerts to warehouse supervisors and floor leads.</p>
            </div>
          </CardHeader>

          <div className="space-y-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={slackAlerts}
                onChange={(e) => setSlackAlerts(e.target.checked)}
                className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-blue-600 focus:ring-blue-500"
              />
              <div>
                <span className="text-xs font-semibold text-white block">Slack / Teams Incident Channel</span>
                <span className="text-[11px] text-slate-400">Push critical exceptions and zone congestion spikes.</span>
              </div>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
                className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-blue-600 focus:ring-blue-500"
              />
              <div>
                <span className="text-xs font-semibold text-white block">Daily SLA & Performance Email Digest</span>
                <span className="text-[11px] text-slate-400">Daily midnight summary of picking speed and SLA adherence.</span>
              </div>
            </label>
          </div>
        </Card>
      )}

      {activeTab === 'appearance' && (
        <Card className="p-6 space-y-6">
          <CardHeader>
            <div>
              <CardTitle>Display & Theme Preferences</CardTitle>
              <p className="text-xs text-slate-400">Command center interface styling and data density.</p>
            </div>
          </CardHeader>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="UI Theme"
              value={theme}
              onChange={(e) => setTheme(e.target.value as 'light' | 'dark')}
              options={[
                { value: 'light', label: 'Enterprise Clean Light Mode (Active)' },
                { value: 'dark', label: 'Command Center Cyberpunk Dark Mode' },
              ]}
            />
            <Select
              label="Table Density"
              value="compact"
              onChange={() => {}}
              options={[
                { value: 'compact', label: 'Enterprise Compact (High Information Density)' },
                { value: 'comfortable', label: 'Comfortable' },
              ]}
            />
          </div>
        </Card>
      )}
    </div>
  );
};
