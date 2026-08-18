import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Order,
  SKUItem,
  Picker,
  ExceptionItem,
  WarehouseZone,
  KPIMetric,
  OrderStatus,
  PriorityLevel,
  ZoneCode,
  OrderItem
} from '../types';
import {
  mockOrders as defaultOrders,
  mockSKUs as defaultSKUs,
  mockPickers as defaultPickers,
  mockExceptions as defaultExceptions,
  mockZones as defaultZones,
  mockKPIs as defaultKPIs
} from '../data/mockData';

export interface CreateOrderInput {
  customer: string;
  companyTier: 'Enterprise' | 'Tier-1' | 'Standard';
  destination: string;
  priority: PriorityLevel;
  slaMinutesRemaining: number;
  items: {
    sku: string;
    quantity: number;
  }[];
}

interface WarehouseContextType {
  orders: Order[];
  skus: SKUItem[];
  pickers: Picker[];
  exceptions: ExceptionItem[];
  zones: WarehouseZone[];
  kpis: KPIMetric[];
  isCreateOrderModalOpen: boolean;
  openCreateOrderModal: () => void;
  closeCreateOrderModal: () => void;
  addOrder: (input: CreateOrderInput) => Order;
  updateOrderStatus: (orderId: string, newStatus: OrderStatus, progress?: number) => void;
  assignPickerToOrder: (orderId: string, pickerName: string) => void;
  expediteOrder: (orderId: string) => void;
  reorderSKU: (skuCode: string, quantity: number) => void;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
  isAIRecModalOpen: boolean;
  openAIRecModal: () => void;
  closeAIRecModal: () => void;
  isWarRoomActive: boolean;
  executeWarRoomResolution: (actions?: any[]) => void;
  resetWarRoomIncident: () => void;
  addNewSKU: (skuItem: Partial<SKUItem>) => SKUItem;
  resolveException: (exceptionId: string) => void;
  addException: (exception: Partial<ExceptionItem>) => ExceptionItem;
  applyAllocationDecision: (skuCode: string, order1Id: string, order2Id: string, allocUnits: number) => void;
  resetToDefaultData: () => void;
}

const WarehouseContext = createContext<WarehouseContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY_ORDERS = 'waremind_orders_v1';
const LOCAL_STORAGE_KEY_SKUS = 'waremind_skus_v1';
const LOCAL_STORAGE_KEY_EXCEPTIONS = 'waremind_exceptions_v1';
const LOCAL_STORAGE_KEY_PICKERS = 'waremind_pickers_v1';
const LOCAL_STORAGE_KEY_THEME = 'waremind_theme_v1';

export const WarehouseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_THEME);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {}
    return 'light'; // Default to Light Mode as requested
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_ORDERS);
      return saved ? JSON.parse(saved) : defaultOrders;
    } catch {
      return defaultOrders;
    }
  });

  const [skus, setSkus] = useState<SKUItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_SKUS);
      return saved ? JSON.parse(saved) : defaultSKUs;
    } catch {
      return defaultSKUs;
    }
  });

  const [pickers, setPickers] = useState<Picker[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_PICKERS);
      return saved ? JSON.parse(saved) : defaultPickers;
    } catch {
      return defaultPickers;
    }
  });

  const [exceptions, setExceptions] = useState<ExceptionItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_EXCEPTIONS);
      return saved ? JSON.parse(saved) : defaultExceptions;
    } catch {
      return defaultExceptions;
    }
  });

  const [zones, setZones] = useState<WarehouseZone[]>(defaultZones);
  const [isCreateOrderModalOpen, setIsCreateOrderModalOpen] = useState(false);
  const [isAIRecModalOpen, setIsAIRecModalOpen] = useState(false);

  const openAIRecModal = () => setIsAIRecModalOpen(true);
  const closeAIRecModal = () => setIsAIRecModalOpen(false);

  // Sync theme to DOM
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
    }
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY_THEME, theme);
    } catch {}
  }, [theme]);

  const setTheme = (t: 'light' | 'dark') => setThemeState(t);
  const toggleTheme = () => setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY_ORDERS, JSON.stringify(orders));
    } catch (e) {
      console.error('Failed to save orders to localStorage', e);
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY_SKUS, JSON.stringify(skus));
    } catch (e) {
      console.error('Failed to save SKUs to localStorage', e);
    }
  }, [skus]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY_EXCEPTIONS, JSON.stringify(exceptions));
    } catch (e) {
      console.error('Failed to save exceptions to localStorage', e);
    }
  }, [exceptions]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY_PICKERS, JSON.stringify(pickers));
    } catch (e) {
      console.error('Failed to save pickers to localStorage', e);
    }
  }, [pickers]);

  // Compute live dynamic KPIs with 100% accurate matching data
  const totalInventoryUnits = skus.reduce((acc, curr) => acc + curr.totalStock, 0);
  const totalAvailableUnits = skus.reduce((acc, curr) => acc + curr.available, 0);
  const totalOrdersCount = orders.length;
  const dispatchedOrdersCount = orders.filter((o) => o.status === 'Dispatched').length;
  const pendingOrdersCount = orders.filter((o) => o.status === 'Pending').length;
  const pickingOrdersCount = orders.filter((o) => o.status === 'Picking').length;
  const packingOrdersCount = orders.filter((o) => o.status === 'Packing').length;
  const inProgressQueueCount = pickingOrdersCount + packingOrdersCount;
  const atRiskCount = orders.filter((o) => o.slaStatus === 'At Risk').length;
  const criticalOrdersCount = orders.filter((o) => o.priority === 'Critical').length;
  const lowStockCount = skus.filter((s) => s.status === 'Low Stock' || s.status === 'Critical Stock' || s.status === 'Out of Stock').length;
  const criticalStockCount = skus.filter((s) => s.status === 'Critical Stock' || s.status === 'Out of Stock').length;
  const activePickersCount = pickers.filter((p) => p.status === 'Active').length;
  const activeExceptionsCount = exceptions.filter((e) => e.status !== 'Resolved').length;
  const criticalExceptionsCount = exceptions.filter((e) => e.severity === 'Critical' && e.status !== 'Resolved').length;
  const onTrackOrdersCount = orders.filter((o) => o.slaStatus === 'On Track').length;
  const fulfillmentRate = ((onTrackOrdersCount / Math.max(1, totalOrdersCount)) * 100).toFixed(1);

  const kpis: KPIMetric[] = [
    {
      title: 'Total Inventory',
      value: totalInventoryUnits.toLocaleString(),
      badge: `${skus.length} SKUs`,
      badgeType: 'info',
      subtitle: `${totalAvailableUnits.toLocaleString()} units available for fulfillment`
    },
    {
      title: 'Active Orders',
      value: totalOrdersCount.toString(),
      badge: `${orders.filter((o) => o.status !== 'Dispatched').length} in pipeline`,
      badgeType: 'info',
      subtitle: `${dispatchedOrdersCount} dispatched, ${pendingOrdersCount} pending intake`
    },
    {
      title: 'Orders Picking',
      value: pickingOrdersCount.toString(),
      badge: `${packingOrdersCount} in packing`,
      badgeType: 'neutral',
      subtitle: `${pickingOrdersCount} batches active across aisles`
    },
    {
      title: 'Orders At Risk',
      value: atRiskCount.toString(),
      badge: atRiskCount > 0 ? `${atRiskCount} SLA alerts` : 'All On Track',
      badgeType: atRiskCount > 0 ? 'error' : 'success',
      subtitle: `${criticalOrdersCount} critical priority orders`
    },
    {
      title: 'Low Stock SKUs',
      value: lowStockCount.toString(),
      badge: criticalStockCount > 0 ? `${criticalStockCount} critical` : 'Stock Healthy',
      badgeType: criticalStockCount > 0 ? 'warning' : 'success',
      subtitle: `${criticalStockCount} critical stock / stockouts`
    },
    {
      title: 'Active Pickers',
      value: activePickersCount.toString(),
      badge: `${((activePickersCount / Math.max(1, pickers.length)) * 100).toFixed(0)}% active`,
      badgeType: 'success',
      subtitle: `${pickers.length} staff across 5 zones`
    },
    {
      title: 'Active Exceptions',
      value: activeExceptionsCount.toString(),
      badge: criticalExceptionsCount > 0 ? `${criticalExceptionsCount} critical` : '0 critical',
      badgeType: criticalExceptionsCount > 0 ? 'error' : 'success',
      subtitle: `${criticalExceptionsCount} critical severity anomalies`
    },
    {
      title: 'SLA Adherence Rate',
      value: `${fulfillmentRate}%`,
      badge: `${onTrackOrdersCount}/${totalOrdersCount} on track`,
      badgeType: parseFloat(fulfillmentRate) >= 80 ? 'success' : 'warning',
      subtitle: `${orders.filter((o) => o.slaStatus === 'Breached').length} breached, ${atRiskCount} at risk`
    },
  ];

  const openCreateOrderModal = () => setIsCreateOrderModalOpen(true);
  const closeCreateOrderModal = () => setIsCreateOrderModalOpen(false);

  // Add Order Function (Full validation, stock reservation, risk scoring)
  const addOrder = (input: CreateOrderInput): Order => {
    // Generate next order number
    const highestNum = orders.reduce((max, o) => {
      const parsed = parseInt(o.id.replace(/\D/g, ''), 10);
      return !isNaN(parsed) && parsed > max ? parsed : max;
    }, 1056);

    const nextId = (highestNum + 1).toString();
    const orderNumber = `ORD-${nextId}`;

    let totalValue = 0;
    let hasStockDeficit = false;
    let primaryZone: ZoneCode = 'A';
    const zoneCounts: Record<ZoneCode, number> = { A: 0, B: 0, C: 0, D: 0, E: 0 };

    // Build line items and update SKU stock
    const updatedSKUs = [...skus];
    const orderItems: OrderItem[] = input.items.map((item) => {
      const skuIndex = updatedSKUs.findIndex((s) => s.sku === item.sku);
      if (skuIndex === -1) {
        return {
          sku: item.sku,
          productName: 'Custom Warehouse Item',
          category: 'General',
          quantity: item.quantity,
          allocated: item.quantity,
          unitPrice: 25.00,
          location: 'A-01-A1',
          status: 'Allocated'
        };
      }

      const foundSKU = updatedSKUs[skuIndex];
      zoneCounts[foundSKU.zone] = (zoneCounts[foundSKU.zone] || 0) + item.quantity;

      const qtyRequested = Math.max(1, Number(item.quantity));
      let allocatedQty = 0;
      let lineStatus: 'Allocated' | 'Partial' | 'Blocked' = 'Allocated';

      if (foundSKU.available >= qtyRequested) {
        allocatedQty = qtyRequested;
        lineStatus = 'Allocated';
        // Reserve stock
        updatedSKUs[skuIndex] = {
          ...foundSKU,
          available: foundSKU.available - qtyRequested,
          reserved: foundSKU.reserved + qtyRequested,
          status: (foundSKU.available - qtyRequested) === 0 ? 'Critical Stock' :
                  (foundSKU.available - qtyRequested) < foundSKU.reorderPoint ? 'Low Stock' : 'Healthy'
        };
      } else if (foundSKU.available > 0) {
        allocatedQty = foundSKU.available;
        lineStatus = 'Partial';
        hasStockDeficit = true;
        // Reserve all available
        updatedSKUs[skuIndex] = {
          ...foundSKU,
          available: 0,
          reserved: foundSKU.reserved + foundSKU.available,
          status: 'Critical Stock'
        };
      } else {
        allocatedQty = 0;
        lineStatus = 'Blocked';
        hasStockDeficit = true;
      }

      const itemTotal = qtyRequested * foundSKU.unitCost;
      totalValue += itemTotal;

      return {
        sku: foundSKU.sku,
        productName: foundSKU.name,
        category: foundSKU.category,
        quantity: qtyRequested,
        allocated: allocatedQty,
        unitPrice: foundSKU.unitCost,
        location: foundSKU.binLocation,
        status: lineStatus
      };
    });

    // Find the zone with greatest item count
    let maxCount = -1;
    (Object.keys(zoneCounts) as ZoneCode[]).forEach((z) => {
      if (zoneCounts[z] > maxCount && zoneCounts[z] > 0) {
        maxCount = zoneCounts[z];
        primaryZone = z;
      }
    });

    // Calculate deadline time
    const now = new Date();
    const deadlineTime = new Date(now.getTime() + input.slaMinutesRemaining * 60000);
    const hours = deadlineTime.getHours().toString().padStart(2, '0');
    const minutes = deadlineTime.getMinutes().toString().padStart(2, '0');
    const slaDeadline = `Today, ${hours}:${minutes}`;

    const isAtRisk = input.slaMinutesRemaining < 45 || hasStockDeficit;
    const slaStatus = isAtRisk ? 'At Risk' : 'On Track';

    // Calculate Risk Score (0 - 100)
    let riskScore = 10;
    if (input.priority === 'Critical') riskScore += 30;
    if (input.priority === 'High') riskScore += 15;
    if (input.slaMinutesRemaining < 30) riskScore += 35;
    else if (input.slaMinutesRemaining < 60) riskScore += 20;
    if (hasStockDeficit) riskScore += 30;
    riskScore = Math.min(99, Math.max(5, riskScore));

    let riskReason: string | undefined = undefined;
    if (hasStockDeficit) {
      riskReason = `Stock shortage on ordered items. Requires inventory replenishment or cross-dock allocation.`;
    } else if (input.slaMinutesRemaining < 30) {
      riskReason = `Tight SLA window (${input.slaMinutesRemaining}m remaining). Fast-track picking recommended.`;
    }

    const createdTimeString = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    const newOrder: Order = {
      id: nextId,
      orderNumber,
      customer: input.customer.trim() || 'Direct Fulfillment Corp',
      companyTier: input.companyTier,
      destination: input.destination.trim() || 'Dallas Distribution Center, TX',
      itemsCount: orderItems.length,
      totalValue: Math.round(totalValue * 100) / 100,
      priority: input.priority,
      status: 'Pending',
      slaMinutesRemaining: input.slaMinutesRemaining,
      slaDeadline,
      slaStatus,
      riskScore,
      riskReason,
      zone: primaryZone,
      progress: 0,
      items: orderItems,
      createdAt: createdTimeString
    };

    // If stock shortage occurred, create an exception item
    if (hasStockDeficit) {
      const deficitItem = orderItems.find((i) => i.status === 'Blocked' || i.status === 'Partial');
      if (deficitItem) {
        const newException: ExceptionItem = {
          id: `exc-${Date.now()}`,
          type: 'Stock Mismatch',
          severity: input.priority === 'Critical' ? 'Critical' : 'High',
          orderId: orderNumber,
          sku: deficitItem.sku,
          productName: deficitItem.productName,
          zone: primaryZone,
          detectedAt: `Today, ${hours}:${minutes}`,
          status: 'Open',
          rootCause: `Insufficient available inventory for ${orderNumber} (${deficitItem.allocated}/${deficitItem.quantity} units allocated).`,
          recommendedAction: `Trigger purchase replenishment or allocate reserve from Zone ${primaryZone}.`,
          assignedTo: 'Warehouse Supervisor'
        };
        setExceptions((prev) => [newException, ...prev]);
      }
    }

    // Apply state changes
    setSkus(updatedSKUs);
    setOrders((prev) => [newOrder, ...prev]);

    return newOrder;
  };

  // Update Order Status
  const updateOrderStatus = (orderId: string, newStatus: OrderStatus, progress?: number) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId && order.orderNumber !== orderId) return order;

        let autoProgress = progress !== undefined ? progress : order.progress;
        if (progress === undefined) {
          switch (newStatus) {
            case 'Pending':
              autoProgress = 0;
              break;
            case 'Picking':
              autoProgress = 35;
              break;
            case 'Packing':
              autoProgress = 70;
              break;
            case 'QC Check':
              autoProgress = 90;
              break;
            case 'Ready for Dispatch':
              autoProgress = 98;
              break;
            case 'Dispatched':
              autoProgress = 100;
              break;
          }
        }

        const isDispatched = newStatus === 'Dispatched';

        return {
          ...order,
          status: newStatus,
          progress: autoProgress,
          slaStatus: isDispatched ? 'On Track' : order.slaStatus,
          slaMinutesRemaining: isDispatched ? 0 : order.slaMinutesRemaining,
          riskScore: isDispatched ? 0 : order.riskScore
        };
      })
    );
  };

  // Assign Picker
  const assignPickerToOrder = (orderId: string, pickerName: string) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId && order.orderNumber !== orderId) return order;
        return {
          ...order,
          assignedPicker: pickerName,
          status: order.status === 'Pending' ? 'Picking' : order.status,
          progress: Math.max(order.progress, 25)
        };
      })
    );

    setPickers((prev) =>
      prev.map((picker) => {
        if (picker.name.toLowerCase().includes(pickerName.toLowerCase()) || pickerName.toLowerCase().includes(picker.name.toLowerCase())) {
          return {
            ...picker,
            currentOrderId: orderId.startsWith('ORD-') ? orderId : `ORD-${orderId}`,
            ordersCount: picker.ordersCount + 1,
            status: 'Active'
          };
        }
        return picker;
      })
    );
  };

  // Expedite Order
  const expediteOrder = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId && order.orderNumber !== orderId) return order;
        return {
          ...order,
          priority: 'Critical',
          slaMinutesRemaining: Math.max(10, Math.floor(order.slaMinutesRemaining * 0.6)),
          riskScore: Math.max(order.riskScore, 85)
        };
      })
    );
  };

  // Reorder SKU inventory
  const reorderSKU = (skuCode: string, quantity: number) => {
    setSkus((prev) =>
      prev.map((item) => {
        if (item.sku !== skuCode) return item;
        const newTotal = item.totalStock + quantity;
        const newAvailable = item.available + quantity;
        return {
          ...item,
          totalStock: newTotal,
          available: newAvailable,
          status: newAvailable > item.safeStock ? 'Healthy' : newAvailable > 0 ? 'Low Stock' : 'Out of Stock'
        };
      })
    );
  };

  // Add new SKU item
  const addNewSKU = (skuItem: Partial<SKUItem>): SKUItem => {
    const newSku: SKUItem = {
      sku: skuItem.sku || `SKU-${Math.floor(100 + Math.random() * 900)}`,
      name: skuItem.name || 'New Inventory Item',
      category: skuItem.category || 'General',
      zone: skuItem.zone || 'A',
      binLocation: skuItem.binLocation || `${skuItem.zone || 'A'}-01-A1`,
      totalStock: skuItem.totalStock || 50,
      reserved: 0,
      available: skuItem.totalStock || 50,
      damaged: 0,
      reorderPoint: skuItem.reorderPoint || 20,
      safeStock: skuItem.safeStock || 10,
      unitCost: skuItem.unitCost || 29.99,
      velocity: skuItem.velocity || 'Medium',
      status: 'Healthy',
      leadTimeDays: skuItem.leadTimeDays || 3
    };

    setSkus((prev) => [newSku, ...prev]);
    return newSku;
  };

  // Resolve Exception
  const resolveException = (exceptionId: string) => {
    setExceptions((prev) =>
      prev.map((e) => (e.id === exceptionId ? { ...e, status: 'Resolved' } : e))
    );
  };

  // Add Exception
  const addException = (exception: Partial<ExceptionItem>): ExceptionItem => {
    const newException: ExceptionItem = {
      id: `exc-${Date.now()}`,
      type: exception.type || 'Missing Item',
      severity: exception.severity || 'Medium',
      orderId: exception.orderId || 'ORD-1042',
      sku: exception.sku || 'SKU-102',
      productName: exception.productName || 'Inventory Item',
      zone: exception.zone || 'A',
      detectedAt: 'Just Now',
      status: 'Open',
      rootCause: exception.rootCause || 'Identified during cycle count inspection.',
      recommendedAction: exception.recommendedAction || 'Investigate bin shelf allocation.',
      assignedTo: exception.assignedTo || 'Floor Supervisor'
    };

    setExceptions((prev) => [newException, ...prev]);
    return newException;
  };

  // Apply AI Allocation Decision
  const applyAllocationDecision = (skuCode: string, order1Id: string, order2Id: string, allocUnits: number) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id === order1Id || order.orderNumber === order1Id) {
          const updatedItems = order.items.map((item) => {
            if (item.sku === skuCode) {
              return { ...item, allocated: allocUnits, status: 'Allocated' as const };
            }
            return item;
          });
          return {
            ...order,
            items: updatedItems,
            riskScore: Math.max(10, order.riskScore - 40),
            slaStatus: 'On Track'
          };
        }
        if (order.id === order2Id || order.orderNumber === order2Id) {
          const updatedItems = order.items.map((item) => {
            if (item.sku === skuCode) {
              return { ...item, status: 'Blocked' as const };
            }
            return item;
          });
          return {
            ...order,
            items: updatedItems,
            status: 'Pending',
            riskReason: 'Queued for PO-8842 replenishment batch.'
          };
        }
        return order;
      })
    );
  };

  // War Room incident resolution handler
  const [isWarRoomActive, setIsWarRoomActive] = useState(true);

  const executeWarRoomResolution = (approvedActions?: any[]) => {
    // 1. Reallocate SKU-204 stock & buffer transfer
    setSkus((prev) =>
      prev.map((s) => {
        if (s.sku === 'SKU-204') {
          return {
            ...s,
            available: 0,
            reserved: s.reserved + 7,
            status: 'Low Stock'
          };
        }
        if (s.sku === 'SKU-102') {
          return {
            ...s,
            status: 'Healthy',
            totalStock: s.totalStock + 250,
            available: s.available + 250
          };
        }
        return s;
      })
    );

    // 2. Update Order #1042 and #1043
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id === '1042' || order.orderNumber === 'ORD-1042') {
          return {
            ...order,
            status: 'Picking',
            progress: 45,
            slaStatus: 'On Track',
            riskScore: 12,
            assignedPicker: 'Elena Rostova',
            items: order.items.map((i) =>
              i.sku === 'SKU-204' ? { ...i, allocated: 7, status: 'Allocated' } : i
            )
          };
        }
        if (order.id === '1043' || order.orderNumber === 'ORD-1043') {
          return {
            ...order,
            riskScore: 40,
            riskReason: 'Transferred 3 buffer units from Bin B-04; remaining balance queued for PO-8842.'
          };
        }
        if (['1046', '1049', '1051'].includes(order.id) || ['ORD-1046', 'ORD-1049', 'ORD-1051'].includes(order.orderNumber)) {
          return {
            ...order,
            slaStatus: 'On Track',
            riskScore: Math.max(10, order.riskScore - 35)
          };
        }
        return order;
      })
    );

    // 3. Shift Elena Rostova to Zone C
    setPickers((prev) =>
      prev.map((p) =>
        p.name.includes('Elena') || p.id === 'P-101'
          ? { ...p, zone: 'C', currentTask: 'ORD-1042 Priority Picking', status: 'Active' }
          : p
      )
    );

    // 4. Resolve SKU-204 stock mismatch exceptions
    setExceptions((prev) =>
      prev.map((e) =>
        e.sku === 'SKU-204' || e.orderId.includes('1042')
          ? { ...e, status: 'Resolved', recommendedAction: 'Resolved via AI War Room Autonomous Allocation & Zone Shift.' }
          : e
      )
    );

    setIsWarRoomActive(false);
  };

  const resetWarRoomIncident = () => {
    setIsWarRoomActive(true);
  };

  // Reset to original mock data
  const resetToDefaultData = () => {
    localStorage.removeItem(LOCAL_STORAGE_KEY_ORDERS);
    localStorage.removeItem(LOCAL_STORAGE_KEY_SKUS);
    localStorage.removeItem(LOCAL_STORAGE_KEY_EXCEPTIONS);
    localStorage.removeItem(LOCAL_STORAGE_KEY_PICKERS);
    setOrders(defaultOrders);
    setSkus(defaultSKUs);
    setExceptions(defaultExceptions);
    setPickers(defaultPickers);
    setZones(defaultZones);
    setIsWarRoomActive(true);
  };

  return (
    <WarehouseContext.Provider
      value={{
        orders,
        skus,
        pickers,
        exceptions,
        zones,
        kpis,
        isCreateOrderModalOpen,
        openCreateOrderModal,
        closeCreateOrderModal,
        isAIRecModalOpen,
        openAIRecModal,
        closeAIRecModal,
        isWarRoomActive,
        executeWarRoomResolution,
        resetWarRoomIncident,
        theme,
        setTheme,
        toggleTheme,
        addOrder,
        updateOrderStatus,
        assignPickerToOrder,
        expediteOrder,
        reorderSKU,
        addNewSKU,
        resolveException,
        addException,
        applyAllocationDecision,
        resetToDefaultData
      }}
    >
      {children}
    </WarehouseContext.Provider>
  );
};

export const useWarehouse = () => {
  const context = useContext(WarehouseContext);
  if (!context) {
    throw new Error('useWarehouse must be used within a WarehouseProvider');
  }
  return context;
};
