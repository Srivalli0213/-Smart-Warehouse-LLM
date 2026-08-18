import {
  WarRoomIncident,
  WarRoomAction,
  WarRoomSimulationMetrics,
  IncidentTimelineEvent,
  Order,
  SKUItem,
  Picker,
  ExceptionItem
} from '../types';

export const INITIAL_WAR_ROOM_INCIDENT: WarRoomIncident = {
  id: 'INC-2026-088',
  title: 'SKU-204 Inventory Shortage & Zone C Bottleneck',
  severity: 'Critical',
  detectedAt: '12:02 PM',
  primarySKU: 'SKU-204',
  availableUnits: 7,
  demandedUnits: 15,
  shortageUnits: 8,
  affectedOrdersCount: 8,
  criticalOrdersCount: 3,
  currentSlaRisk: 68,
  primaryZone: 'C',
  zoneCongestionPercent: 88,
  zoneActivePickers: 4,
  zonePendingOrders: 18,
  pickingDelayPercent: 27,
  rootCause: 'SKU-204 inventory shortage combined with peak enterprise shift demand and narrow-aisle Zone C congestion.',
  contributingFactors: [
    'Sudden enterprise demand spike from Velocity & MedTech partners',
    'Low safety buffer on SKU-204 (7 units remaining vs 15 demanded)',
    '3 critical SLA orders due within 2 hours',
    'Zone C high-density storage congestion (88% picker density)'
  ],
  status: 'detected'
};

export const INITIAL_WAR_ROOM_ACTIONS: WarRoomAction[] = [
  {
    id: 'ACT-1',
    actionNumber: 1,
    title: 'Allocate 7 units → Order #1042',
    type: 'allocation',
    reason: 'Critical tier customer with tightest SLA expiring in 14 minutes. Meets 70% partial batch threshold.',
    confidence: 94,
    expectedImpact: 'Protects $4,850 Enterprise SLA; reduces SLA breach risk by 31%.',
    currentState: 'Order #1042 blocked (0/10 units allocated)',
    expectedState: 'Order #1042 allocated (7/10 units allocated, partial dispatch cleared)',
    status: 'approved',
    editableParam: {
      label: 'Units to Allocate',
      key: 'allocatedUnits',
      value: 7,
      unit: 'units',
      options: [
        { label: '7 units (All Available)', value: 7 },
        { label: '5 units (Split with #1043)', value: 5 },
        { label: '4 units', value: 4 }
      ]
    }
  },
  {
    id: 'ACT-2',
    actionNumber: 2,
    title: 'Transfer 3 units from Zone B → Zone C',
    type: 'transfer',
    reason: 'Reserve stock buffer identified in auxiliary Bin B-04 to satisfy Order #1043 remaining demand.',
    confidence: 91,
    expectedImpact: 'Resolves secondary shortage; increases Zone C stock buffer by 42%.',
    currentState: 'Zone C shortage: 8 units deficit',
    expectedState: 'Zone C shortage: 5 units deficit (reduced by 37.5%)',
    status: 'approved',
    editableParam: {
      label: 'Units to Transfer',
      key: 'transferUnits',
      value: 3,
      unit: 'units',
      options: [
        { label: '3 units from Bin B-04', value: 3 },
        { label: '2 units from Bin B-04', value: 2 },
        { label: '1 unit', value: 1 }
      ]
    }
  },
  {
    id: 'ACT-3',
    actionNumber: 3,
    title: 'Reassign Picker Elena Rostova (Zone A) → Zone C',
    type: 'picker_reassignment',
    reason: 'Zone A currently has 25% utilization while Zone C is at 88% congestion with 18 pending orders.',
    confidence: 89,
    expectedImpact: 'Reduces Zone C picking delay by 15 percentage points (27% → 12%).',
    currentState: 'Zone C: 4 pickers handling 18 orders (+27% delay)',
    expectedState: 'Zone C: 5 pickers handling 18 orders (+12% delay)',
    status: 'approved',
    editableParam: {
      label: 'Pickers to Reassign',
      key: 'pickerCount',
      value: 1,
      unit: 'pickers',
      options: [
        { label: '1 Picker (Elena Rostova)', value: 1 },
        { label: '2 Pickers (Elena + Sarah)', value: 2 }
      ]
    }
  },
  {
    id: 'ACT-4',
    actionNumber: 4,
    title: 'Trigger Expedited Reorder PO-8842 for 250 units',
    type: 'replenishment',
    reason: 'Current burn rate indicates warehouse-wide stockout within 48 hours without immediate replenishment.',
    confidence: 96,
    expectedImpact: 'Replenishes safety stock to 257 units; eliminates future stockouts for 14 days.',
    currentState: 'Total SKU-204 stock: 7 units (Critical Stock)',
    expectedState: 'Projected SKU-204 stock: 257 units (Healthy Inventory)',
    status: 'approved',
    editableParam: {
      label: 'Reorder Quantity',
      key: 'reorderQty',
      value: 250,
      unit: 'units',
      options: [
        { label: '250 units (Recommended Batch)', value: 250 },
        { label: '500 units (Bulk Discount Batch)', value: 500 },
        { label: '150 units (Emergency Minimal)', value: 150 }
      ]
    }
  },
  {
    id: 'ACT-5',
    actionNumber: 5,
    title: 'Fast-Lane Prioritize 4 Critical SLA Orders',
    type: 'priority_escalation',
    reason: 'Orders #1042, #1046, #1049, and #1051 have SLA clocks < 45m and require dedicated fast-lane staging.',
    confidence: 92,
    expectedImpact: 'Guarantees 100% on-time dispatch for all Tier-1 enterprise commitments.',
    currentState: '4 orders in general queue at risk of breach',
    expectedState: '4 orders escalated to Priority Fast-Lane Queue',
    status: 'approved',
    editableParam: {
      label: 'Orders to Fast-Track',
      key: 'fastTrackCount',
      value: 4,
      unit: 'orders',
      options: [
        { label: '4 Orders (#1042, #1046, #1049, #1051)', value: 4 },
        { label: '2 Orders (#1042, #1046 only)', value: 2 }
      ]
    }
  }
];

export const INITIAL_TIMELINE_EVENTS: IncidentTimelineEvent[] = [
  { id: 'TL-1', time: '12:02 PM', title: 'Critical Incident Detected', description: 'Real-time telemetry flagged SKU-204 shortage & Zone C congestion spike.', status: 'done' },
  { id: 'TL-2', time: '12:03 PM', title: 'Inventory Deficit Identified', description: '7 available vs 15 demanded units across 8 active orders.', status: 'done' },
  { id: 'TL-3', time: '12:04 PM', title: 'Affected Orders Analyzed', description: 'Identified 3 Critical tier orders at imminent SLA breach risk.', status: 'done' },
  { id: 'TL-4', time: '12:05 PM', title: 'AI Response Plan Generated', description: 'Decision engine formulated 5-action combinatorial mitigation plan.', status: 'done' },
  { id: 'TL-5', time: '12:06 PM', title: 'Digital Twin Simulation Ready', description: 'Expected SLA risk reduction from 68% to 19% computed.', status: 'active' },
  { id: 'TL-6', time: 'Pending', title: 'Manager Approval Required', description: 'Awaiting human-in-the-loop validation to authorize execution.', status: 'pending' },
  { id: 'TL-7', time: 'Pending', title: 'State Execution & Dispatch', description: 'Synchronize inventory allocations, routing, and PO staging.', status: 'pending' },
  { id: 'TL-8', time: 'Pending', title: 'Incident Resolution & Audit', description: 'Verify SLA stabilization and close active floor exceptions.', status: 'pending' }
];

/**
 * Calculates dynamic before/after simulation metrics based on active/approved/modified actions
 */
export function calculateSimulationMetrics(actions: WarRoomAction[]): WarRoomSimulationMetrics {
  const approvedActions = actions.filter((a) => a.status === 'approved' || a.status === 'modified');
  const hasAction1 = approvedActions.some((a) => a.id === 'ACT-1');
  const hasAction2 = approvedActions.some((a) => a.id === 'ACT-2');
  const hasAction3 = approvedActions.some((a) => a.id === 'ACT-3');
  const hasAction4 = approvedActions.some((a) => a.id === 'ACT-4');
  const hasAction5 = approvedActions.some((a) => a.id === 'ACT-5');

  // Baseline Before State
  const beforeFulfillment = 81;
  const beforeSlaRisk = 68;
  const beforeAtRiskOrders = 14;
  const beforePickingDelay = 27;
  const beforeInventoryConflicts = 3;

  // Compute After State based on actions
  let afterFulfillment = 81;
  let afterSlaRisk = 68;
  let afterAtRiskOrders = 14;
  let afterPickingDelay = 27;
  let afterInventoryConflicts = 3;

  if (hasAction1) {
    afterFulfillment += 6;
    afterSlaRisk -= 24;
    afterAtRiskOrders -= 4;
    afterInventoryConflicts -= 1;
  }

  if (hasAction2) {
    afterFulfillment += 3;
    afterSlaRisk -= 8;
    afterAtRiskOrders -= 2;
    afterInventoryConflicts -= 1;
  }

  if (hasAction3) {
    const act3 = actions.find((a) => a.id === 'ACT-3');
    const pickerCount = act3?.editableParam?.value === 2 ? 2 : 1;
    const delayReduction = pickerCount === 2 ? 18 : 15;
    afterPickingDelay -= delayReduction;
    afterFulfillment += 2;
    afterSlaRisk -= 5;
  }

  if (hasAction4) {
    afterInventoryConflicts -= 1;
  }

  if (hasAction5) {
    afterFulfillment += 1;
    afterSlaRisk -= 12;
    afterAtRiskOrders -= 4;
  }

  // Bounds clamping
  afterFulfillment = Math.min(97, Math.max(81, afterFulfillment));
  afterSlaRisk = Math.max(12, Math.min(68, afterSlaRisk));
  afterAtRiskOrders = Math.max(2, Math.min(14, afterAtRiskOrders));
  afterPickingDelay = Math.max(8, Math.min(27, afterPickingDelay));
  afterInventoryConflicts = Math.max(0, Math.min(3, afterInventoryConflicts));

  const fulfillmentDelta = `+${afterFulfillment - beforeFulfillment}%`;
  const slaDelta = `${afterSlaRisk - beforeSlaRisk} pts`;
  const ordersDelta = `${afterAtRiskOrders - beforeAtRiskOrders}`;
  const delayDelta = `${afterPickingDelay - beforePickingDelay} pts`;
  const conflictDelta = `${afterInventoryConflicts - beforeInventoryConflicts}`;

  return {
    fulfillmentRate: { before: beforeFulfillment, after: afterFulfillment, delta: fulfillmentDelta },
    slaRisk: { before: beforeSlaRisk, after: afterSlaRisk, delta: slaDelta },
    atRiskOrders: { before: beforeAtRiskOrders, after: afterAtRiskOrders, delta: ordersDelta },
    pickingDelay: { before: beforePickingDelay, after: afterPickingDelay, delta: delayDelta },
    inventoryConflicts: { before: beforeInventoryConflicts, after: afterInventoryConflicts, delta: conflictDelta }
  };
}

/**
 * Extracts live affected orders by SKU-204 from existing orders state
 */
export function getAffectedOrdersList(orders: Order[]) {
  const affected = orders.filter(
    (o) =>
      o.items?.some((i) => i.sku === 'SKU-204') ||
      o.id === '1042' ||
      o.id === '1043' ||
      o.id === '1044' ||
      o.orderNumber.includes('1042') ||
      o.orderNumber.includes('1043') ||
      o.orderNumber.includes('1044')
  );

  if (affected.length > 0) {
    return affected.map((o) => {
      const item = o.items?.find((i) => i.sku === 'SKU-204');
      const required = item ? item.quantity : o.id === '1042' ? 10 : o.id === '1043' ? 5 : 4;
      const available = o.id === '1042' ? 7 : 0;
      return {
        orderId: o.id,
        orderNumber: o.orderNumber,
        customer: o.customer,
        priority: o.priority,
        required,
        available,
        sla: o.slaMinutesRemaining ? `${o.slaMinutesRemaining}m (${o.slaDeadline})` : o.slaDeadline,
        riskScore: o.riskScore || (o.priority === 'Critical' ? 92 : o.priority === 'High' ? 71 : 22),
        zone: o.zone
      };
    });
  }

  // Fallback demo table rows if orders state is reset
  return [
    { orderId: '1042', orderNumber: 'ORD-1042', customer: 'Global Logistics Hub', priority: 'Critical' as const, required: 10, available: 7, sla: '14m (16:30)', riskScore: 92, zone: 'C' as const },
    { orderId: '1043', orderNumber: 'ORD-1043', customer: 'Nexus Retail Distribution', priority: 'High' as const, required: 5, available: 0, sla: '42m (17:00)', riskScore: 71, zone: 'C' as const },
    { orderId: '1044', orderNumber: 'ORD-1044', customer: 'SwiftCart Fulfillment', priority: 'Medium' as const, required: 4, available: 0, sla: 'Tomorrow 09:00', riskScore: 22, zone: 'C' as const }
  ];
}
