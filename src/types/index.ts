export type PriorityLevel = 'Critical' | 'High' | 'Medium' | 'Low';
export type OrderStatus = 'Pending' | 'Picking' | 'Packing' | 'QC Check' | 'Ready for Dispatch' | 'Dispatched';
export type SLAStatus = 'On Track' | 'At Risk' | 'Breached';
export type ZoneCode = 'A' | 'B' | 'C' | 'D' | 'E';
export type ExceptionType = 'Missing Item' | 'Damaged Item' | 'Stock Mismatch' | 'Picking Delay' | 'QC Failure' | 'Dispatch Delay';
export type ExceptionSeverity = 'Critical' | 'High' | 'Medium' | 'Low';
export type ExceptionStatus = 'Open' | 'Investigating' | 'Resolved';

export interface OrderItem {
  sku: string;
  productName: string;
  category: string;
  quantity: number;
  allocated: number;
  unitPrice: number;
  location: string;
  status: 'Allocated' | 'Partial' | 'Blocked';
}

export interface Order {
  id: string;
  orderNumber: string;
  customer: string;
  companyTier: 'Enterprise' | 'Tier-1' | 'Standard';
  destination: string;
  itemsCount: number;
  totalValue: number;
  priority: PriorityLevel;
  status: OrderStatus;
  slaMinutesRemaining: number;
  slaDeadline: string;
  slaStatus: SLAStatus;
  riskScore: number; // 0 - 100
  riskReason?: string;
  zone: ZoneCode;
  assignedPicker?: string;
  progress: number; // 0 - 100
  items: OrderItem[];
  createdAt: string;
}

export interface SKUItem {
  sku: string;
  name: string;
  category: string;
  zone: ZoneCode;
  binLocation: string;
  totalStock: number;
  reserved: number;
  available: number;
  damaged: number;
  reorderPoint: number;
  safeStock: number;
  unitCost: number;
  velocity: 'Fast' | 'Medium' | 'Slow';
  status: 'Healthy' | 'Low Stock' | 'Critical Stock' | 'Out of Stock' | 'Damaged';
  leadTimeDays: number;
  predictedStockoutDays?: number;
}

export interface WarehouseZone {
  code: ZoneCode;
  name: string;
  description: string;
  activePickers: number;
  ordersWaiting: number;
  congestion: 'Normal' | 'Moderate' | 'Congested';
  congestionPercent: number;
  temperature: string;
  humidity: string;
  throughputRate: string;
  status: 'Normal' | 'Warning' | 'Alert';
}

export interface Picker {
  id: string;
  name: string;
  avatar: string;
  zone: ZoneCode;
  status: 'Active' | 'Idle' | 'Break' | 'Offline';
  ordersCount: number;
  currentOrderId?: string;
  progress: number;
  avgPickTimeMin: number;
  efficiencyPercent: number;
  itemsPickedToday: number;
  shiftHours: string;
}

export interface ExceptionItem {
  id: string;
  type: ExceptionType;
  severity: ExceptionSeverity;
  orderId: string;
  sku: string;
  productName: string;
  zone: ZoneCode;
  detectedAt: string;
  status: ExceptionStatus;
  rootCause: string;
  recommendedAction: string;
  assignedTo: string;
}

export interface AIRecommendation {
  id: string;
  type: 'Stock Conflict' | 'Replenishment Risk' | 'Picking Bottleneck' | 'Route Optimization';
  severity: 'Critical' | 'High' | 'Medium';
  title: string;
  targetId: string; // SKU or Zone or Order
  description: string;
  recommendation: string;
  impact: string;
  primaryActionLabel: string;
  secondaryActionLabel: string;
  explanationDetails: string[];
}

export interface KPIMetric {
  title: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  badge?: string;
  badgeType?: 'success' | 'warning' | 'error' | 'info' | 'neutral';
  subtitle?: string;
  iconName?: string;
}

export interface RouteOptimizationPoint {
  zone: ZoneCode;
  aisle: string;
  bin: string;
  sku: string;
  qty: number;
  distanceFromPreviousM: number;
}

export interface CopilotMessage {
  id: string;
  sender: 'user' | 'assistant';
  timestamp: string;
  content: string;
  suggestedActions?: { label: string; action: string }[];
  tableData?: { headers: string[]; rows: string[][] };
  confidenceScore?: number;
}
