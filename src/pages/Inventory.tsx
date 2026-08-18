import React, { useState, useMemo } from 'react';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Tabs } from '../components/ui/Tabs';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { useWarehouse } from '../context/WarehouseContext';
import { SKUItem, ZoneCode } from '../types';
import {
  Search,
  Plus,
  RefreshCw,
  AlertTriangle,
  Flame,
  CheckCircle2,
  Package,
  Layers,
  ArrowUpDown,
  FileText,
  Boxes,
  ShieldCheck
} from 'lucide-react';
import { useToast } from '../components/ui/Toast';

export const Inventory: React.FC = () => {
  const toast = useToast();
  const { skus, reorderSKU, addNewSKU } = useWarehouse();

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [zoneFilter, setZoneFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedSKU, setSelectedSKU] = useState<SKUItem | null>(null);
  const [reorderQty, setReorderQty] = useState('100');
  const [isReordering, setIsReordering] = useState(false);

  // Add SKU Modal State
  const [isAddSkuOpen, setIsAddSkuOpen] = useState(false);
  const [newSkuName, setNewSkuName] = useState('');
  const [newSkuCategory, setNewSkuCategory] = useState('Packaging');
  const [newSkuZone, setNewSkuZone] = useState<ZoneCode>('A');
  const [newSkuStock, setNewSkuStock] = useState('100');
  const [newSkuCost, setNewSkuCost] = useState('24.50');

  // Calculate counts for KPI summary
  const totalSKUsCount = skus.length;
  const healthyCount = skus.filter((s) => s.status === 'Healthy').length;
  const lowStockCount = skus.filter((s) => s.status === 'Low Stock').length;
  const criticalCount = skus.filter((s) => s.status === 'Critical Stock').length;
  const outOfStockCount = skus.filter((s) => s.status === 'Out of Stock').length;
  const damagedTotal = skus.reduce((acc, curr) => acc + curr.damaged, 0);

  const filteredSKUs = useMemo(() => {
    return skus.filter((item) => {
      const matchesSearch =
        item.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.binLocation.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
      const matchesZone = zoneFilter === 'All' || item.zone === zoneFilter;
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;

      return matchesSearch && matchesCategory && matchesZone && matchesStatus;
    });
  }, [skus, searchTerm, categoryFilter, zoneFilter, statusFilter]);

  const handleCreateReorder = () => {
    if (!selectedSKU) return;
    const qty = parseInt(reorderQty, 10) || 50;
    setIsReordering(true);
    setTimeout(() => {
      setIsReordering(false);
      reorderSKU(selectedSKU.sku, qty);
      const skuCode = selectedSKU.sku;
      setSelectedSKU(null);
      toast.success(
        'Stock Replenished & PO Dispatched',
        `Added +${qty} units to ${skuCode}. Available stock is now live.`
      );
    }, 600);
  };

  const handleSaveNewSKU = () => {
    if (!newSkuName.trim()) {
      toast.error('Missing Name', 'Please enter a product name.');
      return;
    }
    const created = addNewSKU({
      name: newSkuName.trim(),
      category: newSkuCategory,
      zone: newSkuZone,
      totalStock: parseInt(newSkuStock, 10) || 50,
      unitCost: parseFloat(newSkuCost) || 19.99,
      reorderPoint: Math.floor((parseInt(newSkuStock, 10) || 50) * 0.3),
      safeStock: Math.floor((parseInt(newSkuStock, 10) || 50) * 0.15),
    });

    setIsAddSkuOpen(false);
    setNewSkuName('');
    toast.success('SKU Added to Catalog', `Created ${created.sku} (${created.name}) in Zone ${created.zone}.`);
  };

  const categories = ['All', 'Packaging', 'Electronics', 'Safety Gear', 'Machinery', 'Equipment', 'Consumables', 'Storage', 'Facilities'];

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <PageHeader
        title="Inventory Intelligence"
        subtitle="Real-time stock velocity, safety buffers, and autonomous reorder forecasting."
        badge={
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800">
            {skus.length} Active SKUs Tracked
          </span>
        }
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              icon={<RefreshCw className="w-4 h-4" />}
              onClick={() => toast.info('Stock Re-indexed', 'Cycle-count telemetry updated across all bins.')}
            >
              Sync RFID Stock
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<Plus className="w-4 h-4" />}
              onClick={() => setIsAddSkuOpen(true)}
            >
              Add New SKU
            </Button>
          </>
        }
      />

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <Card className="p-3.5 border-slate-800">
          <p className="text-[11px] font-semibold text-slate-400 uppercase">Total SKUs</p>
          <p className="text-xl sm:text-2xl font-bold text-white font-display mt-1">{totalSKUsCount}</p>
          <span className="text-[10px] text-slate-400">All categories</span>
        </Card>

        <Card className="p-3.5 border-emerald-800/40 bg-emerald-950/20">
          <p className="text-[11px] font-semibold text-emerald-400 uppercase">Healthy Stock</p>
          <p className="text-xl sm:text-2xl font-bold text-emerald-300 font-display mt-1">{healthyCount}</p>
          <span className="text-[10px] text-emerald-400/80">Above safety stock</span>
        </Card>

        <Card className="p-3.5 border-amber-800/40 bg-amber-950/20">
          <p className="text-[11px] font-semibold text-amber-400 uppercase">Low Stock</p>
          <p className="text-xl sm:text-2xl font-bold text-amber-300 font-display mt-1">{lowStockCount}</p>
          <span className="text-[10px] text-amber-400/80">Near reorder point</span>
        </Card>

        <Card className="p-3.5 border-rose-800/40 bg-rose-950/20">
          <p className="text-[11px] font-semibold text-rose-400 uppercase">Critical Stock</p>
          <p className="text-xl sm:text-2xl font-bold text-rose-300 font-display mt-1">{criticalCount}</p>
          <span className="text-[10px] text-rose-400/80">Active order blocks</span>
        </Card>

        <Card className="p-3.5 border-slate-800 bg-slate-900/60">
          <p className="text-[11px] font-semibold text-slate-400 uppercase">Out of Stock</p>
          <p className="text-xl sm:text-2xl font-bold text-slate-200 font-display mt-1">{outOfStockCount}</p>
          <span className="text-[10px] text-slate-400">Zero inventory</span>
        </Card>

        <Card className="p-3.5 border-slate-800">
          <p className="text-[11px] font-semibold text-slate-400 uppercase">Damaged Units</p>
          <p className="text-xl sm:text-2xl font-bold text-slate-300 font-display mt-1">{damagedTotal}</p>
          <span className="text-[10px] text-slate-400">Quarantined units</span>
        </Card>
      </div>

      {/* Filter Bar */}
      <Card className="p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Input
            placeholder="Search SKU Code, Product Name, Bin..."
            icon={<Search className="w-4 h-4" />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <Select
            label=""
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            options={categories.map((c) => ({ value: c, label: c === 'All' ? 'All Categories' : c }))}
          />

          <Select
            label=""
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value)}
            options={[
              { value: 'All', label: 'All Warehouse Zones' },
              { value: 'A', label: 'Zone A (Packaging)' },
              { value: 'B', label: 'Zone B (Electronics/Safety)' },
              { value: 'C', label: 'Zone C (High-Density Storage)' },
              { value: 'D', label: 'Zone D (Heavy Equipment)' },
              { value: 'E', label: 'Zone E (Machinery)' },
            ]}
          />

          <Select
            label=""
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'All', label: 'All Health Statuses' },
              { value: 'Healthy', label: '🟢 Healthy' },
              { value: 'Low Stock', label: '🟡 Low Stock' },
              { value: 'Critical Stock', label: '🔴 Critical Stock' },
              { value: 'Out of Stock', label: '⛔ Out of Stock' },
            ]}
          />
        </div>
      </Card>

      {/* Inventory Table */}
      <Card className="p-0 overflow-hidden border-slate-800">
        {filteredSKUs.length === 0 ? (
          <EmptyState
            title="No matching inventory SKUs"
            description="Adjust your search filters to view catalog items."
            actionLabel="Reset Search"
            onAction={() => {
              setSearchTerm('');
              setCategoryFilter('All');
              setZoneFilter('All');
              setStatusFilter('All');
            }}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-900/90 text-slate-400 font-semibold border-b border-slate-800 uppercase text-[11px] tracking-wider">
                  <th className="py-3 px-4">SKU & Product</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Zone & Bin</th>
                  <th className="py-3 px-4">Total Stock</th>
                  <th className="py-3 px-4">Reserved</th>
                  <th className="py-3 px-4">Available</th>
                  <th className="py-3 px-4">Damaged</th>
                  <th className="py-3 px-4">Reorder Pt</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredSKUs.map((item) => {
                  const isCritical = item.status === 'Critical Stock' || item.status === 'Out of Stock';

                  return (
                    <tr
                      key={item.sku}
                      className={`hover:bg-slate-800/50 transition-colors ${
                        isCritical ? 'bg-rose-950/10' : ''
                      }`}
                    >
                      {/* SKU & Name */}
                      <td className="py-3 px-4">
                        <span className="font-mono font-bold text-cyan-400">{item.sku}</span>
                        <p className="font-medium text-slate-100 max-w-[200px] truncate">{item.name}</p>
                      </td>

                      {/* Category */}
                      <td className="py-3 px-4 text-slate-300">
                        {item.category}
                      </td>

                      {/* Zone & Bin */}
                      <td className="py-3 px-4">
                        <span className="font-mono font-bold text-white">Zone {item.zone}</span>
                        <span className="text-[10px] text-slate-400 block font-mono">{item.binLocation}</span>
                      </td>

                      {/* Total */}
                      <td className="py-3 px-4 font-mono font-bold text-slate-200">
                        {item.totalStock}
                      </td>

                      {/* Reserved */}
                      <td className="py-3 px-4 font-mono text-amber-400 font-semibold">
                        {item.reserved}
                      </td>

                      {/* Available */}
                      <td className="py-3 px-4 font-mono font-bold">
                        <span
                          className={
                            item.available === 0
                              ? 'text-rose-400'
                              : item.available < item.safeStock
                              ? 'text-amber-400'
                              : 'text-emerald-400'
                          }
                        >
                          {item.available}
                        </span>
                      </td>

                      {/* Damaged */}
                      <td className="py-3 px-4 font-mono text-slate-400">
                        {item.damaged > 0 ? (
                          <span className="text-rose-400 font-semibold">{item.damaged}</span>
                        ) : (
                          '0'
                        )}
                      </td>

                      {/* Reorder Point */}
                      <td className="py-3 px-4 font-mono text-slate-400">
                        {item.reorderPoint}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4">
                        <StatusBadge status={item.status} size="sm" />
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="secondary"
                            size="sm"
                            className="text-xs py-1 px-2.5"
                            onClick={() => setSelectedSKU(item)}
                          >
                            Reorder
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Reorder SKU Modal */}
      {selectedSKU && (
        <Modal
          isOpen={!!selectedSKU}
          onClose={() => setSelectedSKU(null)}
          title={`Generate Purchase Order: ${selectedSKU.sku}`}
          subtitle={selectedSKU.name}
          footer={
            <>
              <Button variant="secondary" size="sm" onClick={() => setSelectedSKU(null)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={handleCreateReorder} loading={isReordering}>
                Issue Reorder PO
              </Button>
            </>
          }
        >
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-3 bg-slate-900/80 rounded-xl border border-slate-700">
              <div>
                <span className="text-slate-400">Current Available:</span>
                <p className="text-sm font-mono font-bold text-white">{selectedSKU.available} units</p>
              </div>
              <div>
                <span className="text-slate-400">Reorder Threshold:</span>
                <p className="text-sm font-mono font-bold text-amber-400">{selectedSKU.reorderPoint} units</p>
              </div>
              <div>
                <span className="text-slate-400">Estimated Unit Cost:</span>
                <p className="text-sm font-mono font-bold text-slate-200">${selectedSKU.unitCost.toFixed(2)}</p>
              </div>
              <div>
                <span className="text-slate-400">Supplier Lead Time:</span>
                <p className="text-sm font-mono font-bold text-cyan-400">{selectedSKU.leadTimeDays} days</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Reorder Quantity (Units)
              </label>
              <Input
                type="number"
                value={reorderQty}
                onChange={(e) => setReorderQty(e.target.value)}
                placeholder="250"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Estimated Total PO Value: ${(parseFloat(reorderQty || '0') * selectedSKU.unitCost).toFixed(2)}
              </p>
            </div>
          </div>
        </Modal>
      )}

      {/* Add New SKU Modal */}
      {isAddSkuOpen && (
        <Modal
          isOpen={isAddSkuOpen}
          onClose={() => setIsAddSkuOpen(false)}
          title="Add New Inventory SKU"
          subtitle="Register incoming product into warehouse catalog and assign storage zone."
          footer={
            <>
              <Button variant="secondary" size="sm" onClick={() => setIsAddSkuOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={handleSaveNewSKU}>
                Save & Register SKU
              </Button>
            </>
          }
        >
          <div className="space-y-3.5 text-xs">
            <Input
              label="Product Title"
              placeholder="e.g. Heavy Duty Poly Packing Straps 19mm"
              value={newSkuName}
              onChange={(e) => setNewSkuName(e.target.value)}
              required
            />

            <div className="grid grid-cols-2 gap-3">
              <Select
                label="Category"
                value={newSkuCategory}
                onChange={(e) => setNewSkuCategory(e.target.value)}
                options={[
                  { value: 'Packaging', label: 'Packaging' },
                  { value: 'Electronics', label: 'Electronics' },
                  { value: 'Safety Gear', label: 'Safety Gear' },
                  { value: 'Machinery', label: 'Machinery' },
                  { value: 'Equipment', label: 'Equipment' },
                  { value: 'Consumables', label: 'Consumables' },
                  { value: 'Storage', label: 'Storage' },
                ]}
              />

              <Select
                label="Primary Storage Zone"
                value={newSkuZone}
                onChange={(e) => setNewSkuZone(e.target.value as ZoneCode)}
                options={[
                  { value: 'A', label: 'Zone A (Packaging)' },
                  { value: 'B', label: 'Zone B (Electronics/Safety)' },
                  { value: 'C', label: 'Zone C (High-Density Storage)' },
                  { value: 'D', label: 'Zone D (Heavy Equipment)' },
                  { value: 'E', label: 'Zone E (Machinery)' },
                ]}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Initial Stock Units"
                type="number"
                value={newSkuStock}
                onChange={(e) => setNewSkuStock(e.target.value)}
              />

              <Input
                label="Unit Cost ($)"
                type="number"
                step="0.01"
                value={newSkuCost}
                onChange={(e) => setNewSkuCost(e.target.value)}
              />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

