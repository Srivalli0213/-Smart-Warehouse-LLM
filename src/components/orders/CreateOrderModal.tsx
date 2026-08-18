import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { useWarehouse } from '../../context/WarehouseContext';
import { PriorityLevel } from '../../types';
import { useToast } from '../ui/Toast';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Trash2,
  Sparkles,
  ShoppingBag,
  Clock,
  MapPin,
  Building,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Boxes,
  ShieldCheck,
  Zap
} from 'lucide-react';

interface OrderItemRow {
  sku: string;
  quantity: number;
}

export const CreateOrderModal: React.FC = () => {
  const { isCreateOrderModalOpen, closeCreateOrderModal, addOrder, skus } = useWarehouse();
  const toast = useToast();
  const navigate = useNavigate();

  const [customer, setCustomer] = useState('');
  const [companyTier, setCompanyTier] = useState<'Enterprise' | 'Tier-1' | 'Standard'>('Enterprise');
  const [destination, setDestination] = useState('');
  const [priority, setPriority] = useState<PriorityLevel>('High');
  const [slaMinutes, setSlaMinutes] = useState<number>(60);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [itemRows, setItemRows] = useState<OrderItemRow[]>([
    { sku: 'SKU-412', quantity: 20 },
    { sku: 'SKU-219', quantity: 15 },
  ]);

  // Fast-fill presets
  const applyPreset = (type: 'enterprise' | 'retail' | 'urgent') => {
    if (type === 'enterprise') {
      setCustomer('Apex Logistics Global Corp');
      setCompanyTier('Enterprise');
      setDestination('Chicago Logistics Hub, IL');
      setPriority('Critical');
      setSlaMinutes(30);
      setItemRows([
        { sku: 'SKU-412', quantity: 30 },
        { sku: 'SKU-102', quantity: 10 },
      ]);
    } else if (type === 'retail') {
      setCustomer('OmniRetail Distribution Inc');
      setCompanyTier('Tier-1');
      setDestination('Dallas Distribution Center, TX');
      setPriority('Medium');
      setSlaMinutes(120);
      setItemRows([
        { sku: 'SKU-107', quantity: 50 },
        { sku: 'SKU-604', quantity: 20 },
      ]);
    } else {
      setCustomer('Beacon Healthcare Urgent Care');
      setCompanyTier('Enterprise');
      setDestination('Houston Medical Center, TX');
      setPriority('Critical');
      setSlaMinutes(25);
      setItemRows([
        { sku: 'SKU-219', quantity: 40 },
        { sku: 'SKU-512', quantity: 15 },
      ]);
    }
  };

  const handleAddItemRow = () => {
    // Pick first available SKU
    const defaultSku = skus.find((s) => s.available > 0)?.sku || skus[0]?.sku || 'SKU-102';
    setItemRows((prev) => [...prev, { sku: defaultSku, quantity: 5 }]);
  };

  const handleRemoveItemRow = (index: number) => {
    if (itemRows.length <= 1) {
      toast.error('Required Line Item', 'An order must contain at least 1 line item.');
      return;
    }
    setItemRows((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSkuChange = (index: number, newSku: string) => {
    setItemRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, sku: newSku } : row))
    );
  };

  const handleQtyChange = (index: number, newQty: number) => {
    setItemRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, quantity: Math.max(1, newQty) } : row))
    );
  };

  // Pre-calculated stats
  const calculatedTotalValue = itemRows.reduce((sum, row) => {
    const matched = skus.find((s) => s.sku === row.sku);
    return sum + (matched ? matched.unitCost * row.quantity : 0);
  }, 0);

  const totalItemsCount = itemRows.reduce((sum, row) => sum + row.quantity, 0);

  const hasAnyStockIssue = itemRows.some((row) => {
    const matched = skus.find((s) => s.sku === row.sku);
    return !matched || matched.available < row.quantity;
  });

  const handleSubmitOrder = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!customer.trim()) {
      toast.error('Missing Customer', 'Please enter a customer or company name.');
      return;
    }
    if (!destination.trim()) {
      toast.error('Missing Destination', 'Please specify shipping destination or delivery hub.');
      return;
    }
    if (itemRows.length === 0) {
      toast.error('No Items', 'Please add at least one SKU line item.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      try {
        const created = addOrder({
          customer: customer.trim(),
          companyTier,
          destination: destination.trim(),
          priority,
          slaMinutesRemaining: Number(slaMinutes) || 60,
          items: itemRows
        });

        setIsSubmitting(false);
        closeCreateOrderModal();

        // Reset form
        setCustomer('');
        setDestination('');
        setPriority('High');
        setSlaMinutes(60);
        setItemRows([
          { sku: 'SKU-412', quantity: 20 },
          { sku: 'SKU-219', quantity: 15 },
        ]);

        toast.success(
          `Order ${created.orderNumber} Created!`,
          `Successfully staged with ${created.itemsCount} SKUs ($${created.totalValue.toLocaleString()}). Inventory reserved.`
        );

        navigate(`/orders/${created.id}`);
      } catch (err) {
        setIsSubmitting(false);
        toast.error('Creation Failed', 'Could not create order. Please check your inputs.');
      }
    }, 500);
  };

  return (
    <Modal
      isOpen={isCreateOrderModalOpen}
      onClose={closeCreateOrderModal}
      size="xl"
      title={
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-blue-950 text-blue-400 border border-blue-800">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <span className="text-base sm:text-lg font-bold text-white font-display">
              Stage New Fulfillment Order
            </span>
          </div>
        </div>
      }
      subtitle="Create incoming ERP order stream, allocate real-time inventory, and compute SLA routing."
      footer={
        <>
          <Button variant="secondary" size="md" onClick={closeCreateOrderModal} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={() => handleSubmitOrder()}
            loading={isSubmitting}
            icon={<Sparkles className="w-4 h-4 text-cyan-300" />}
          >
            Create & Stage Order
          </Button>
        </>
      }
    >
      <form onSubmit={(e) => { e.preventDefault(); handleSubmitOrder(); }} className="space-y-5 text-xs">
        {/* Quick Fill Presets */}
        <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-amber-400" /> Fast Presets:
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => applyPreset('enterprise')}
              className="px-2.5 py-1 rounded bg-blue-950/80 hover:bg-blue-900/80 text-blue-300 border border-blue-800 text-[11px] font-medium transition-colors"
            >
              Enterprise Express (Apex)
            </button>
            <button
              type="button"
              onClick={() => applyPreset('retail')}
              className="px-2.5 py-1 rounded bg-purple-950/80 hover:bg-purple-900/80 text-purple-300 border border-purple-800 text-[11px] font-medium transition-colors"
            >
              Retail Bulk Batch
            </button>
            <button
              type="button"
              onClick={() => applyPreset('urgent')}
              className="px-2.5 py-1 rounded bg-rose-950/80 hover:bg-rose-900/80 text-rose-300 border border-rose-800 text-[11px] font-medium transition-colors"
            >
              Urgent Medical Dispatch
            </button>
          </div>
        </div>

        {/* Customer & Destination Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <Input
            label="Customer / Client Name"
            placeholder="e.g. Apex Logistics Global Corp"
            value={customer}
            onChange={(e) => setCustomer(e.target.value)}
            required
          />

          <Select
            label="Client Tier"
            value={companyTier}
            onChange={(e) => setCompanyTier(e.target.value as any)}
            options={[
              { value: 'Enterprise', label: '⭐ Enterprise (VIP Priority)' },
              { value: 'Tier-1', label: '🔷 Tier-1 Direct' },
              { value: 'Standard', label: 'Standard Logistics' },
            ]}
          />

          <Input
            label="Destination / Logistics Hub"
            placeholder="e.g. Chicago Logistics Hub, IL"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            required
          />
        </div>

        {/* Priority & SLA Settings */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-slate-900/60 rounded-xl border border-slate-800/80">
          <Select
            label="Order Priority Level"
            value={priority}
            onChange={(e) => setPriority(e.target.value as any)}
            options={[
              { value: 'Critical', label: '🔴 Critical Priority (Fast-Lane Pick)' },
              { value: 'High', label: '🟠 High Priority' },
              { value: 'Medium', label: '🔵 Medium Priority' },
              { value: 'Low', label: '⚪ Low Priority' },
            ]}
          />

          <Select
            label="Target SLA Window"
            value={slaMinutes.toString()}
            onChange={(e) => setSlaMinutes(parseInt(e.target.value, 10))}
            options={[
              { value: '25', label: '⚡ 25 Minutes (Emergency Dispatch)' },
              { value: '45', label: '🚨 45 Minutes (Express Priority)' },
              { value: '60', label: '⏱️ 60 Minutes (Standard Same-Day)' },
              { value: '120', label: '📦 2 Hours (Standard Batch)' },
              { value: '240', label: '🚚 4 Hours (End of Shift)' },
            ]}
          />
        </div>

        {/* Line Items Table Builder */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Boxes className="w-4 h-4 text-cyan-400" />
              Order Line Items & SKUs ({itemRows.length})
            </h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddItemRow}
              icon={<Plus className="w-3.5 h-3.5" />}
              className="text-xs py-1"
            >
              Add Item Line
            </Button>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {itemRows.map((row, index) => {
              const matchedSku = skus.find((s) => s.sku === row.sku);
              const isAvailable = matchedSku && matchedSku.available >= row.quantity;
              const isPartial = matchedSku && matchedSku.available > 0 && matchedSku.available < row.quantity;
              const isBlocked = !matchedSku || matchedSku.available === 0;

              return (
                <div
                  key={index}
                  className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
                >
                  {/* SKU Selector */}
                  <div className="sm:col-span-6">
                    <label className="block text-[10px] text-slate-400 font-semibold uppercase mb-1">
                      SKU Product
                    </label>
                    <select
                      value={row.sku}
                      onChange={(e) => handleSkuChange(index, e.target.value)}
                      className="w-full rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-xs px-2.5 py-1.5 focus:ring-1 focus:ring-blue-500"
                    >
                      {skus.map((s) => (
                        <option key={s.sku} value={s.sku}>
                          {s.sku} - {s.name.substring(0, 30)} (Avail: {s.available} | Zone {s.zone})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Quantity Stepper */}
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] text-slate-400 font-semibold uppercase mb-1">
                      Quantity
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={row.quantity}
                      onChange={(e) => handleQtyChange(index, parseInt(e.target.value) || 1)}
                      className="w-full rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-xs px-2.5 py-1.5 font-mono font-bold"
                    />
                  </div>

                  {/* Live Stock & Price Status */}
                  <div className="sm:col-span-3">
                    <label className="block text-[10px] text-slate-400 font-semibold uppercase mb-1">
                      Allocation Check
                    </label>
                    <div className="flex flex-col">
                      {isAvailable ? (
                        <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Ready ({matchedSku?.available} in bin)
                        </span>
                      ) : isPartial ? (
                        <span className="text-[11px] font-bold text-amber-400 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" /> Partial ({matchedSku?.available}/{row.quantity})
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold text-rose-400 flex items-center gap-1">
                          <Flame className="w-3 h-3" /> Out of Stock (0 avail)
                        </span>
                      )}
                      <span className="text-[10px] font-mono text-slate-400">
                        ${matchedSku ? (matchedSku.unitCost * row.quantity).toFixed(2) : '0.00'} (${matchedSku?.unitCost.toFixed(2)}/ea)
                      </span>
                    </div>
                  </div>

                  {/* Delete Button */}
                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleRemoveItemRow(index)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                      title="Remove line item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Summary Banner */}
        <div className="p-3.5 bg-gradient-to-r from-blue-950/70 via-indigo-950/70 to-blue-950/70 rounded-xl border border-blue-800/80 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-300">Order Totals</span>
            <div className="flex items-center gap-3 mt-0.5">
              <span className="text-xs text-slate-300">
                Units: <strong className="text-white font-mono">{totalItemsCount}</strong>
              </span>
              <span className="text-slate-500">•</span>
              <span className="text-xs text-slate-300">
                SKUs: <strong className="text-white font-mono">{itemRows.length}</strong>
              </span>
              <span className="text-slate-500">•</span>
              <span className="text-xs text-slate-300">
                Value: <strong className="text-emerald-400 font-mono">${calculatedTotalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {hasAnyStockIssue ? (
              <span className="px-2.5 py-1 rounded bg-amber-950 text-amber-400 border border-amber-800 font-semibold text-[11px] flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" /> Partial Allocation
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 font-semibold text-[11px] flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> 100% Inventory Available
              </span>
            )}
          </div>
        </div>
      </form>
    </Modal>
  );
};
