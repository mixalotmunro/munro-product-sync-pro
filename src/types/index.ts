export interface DashboardStats {
  totalRevenue: number;
  revenueChange: number;
  activeProjects: number;
  projectsChange: number;
  upcomingEvents: number;
  pendingPayments: number;
  pendingAmount: number;
  inventoryUtilization: number;
  inventoryConflicts: number;
}

export interface RevenueDataPoint {
  month: string;
  revenue: number;
  expenses: number;
}

export interface InventoryConflict {
  itemId: string;
  itemName: string;
  date: string;
  projects: string[];
  severity: 'confirmed' | 'potential';
}

export interface DeliveryRoute {
  id: string;
  date: string;
  stops: DeliveryStop[];
  crew: string[];
  vehicle: string;
  status: 'planned' | 'in_progress' | 'completed';
}

export interface DeliveryStop {
  id: string;
  projectName: string;
  address: string;
  type: 'delivery' | 'pickup';
  timeSlot: string;
  sortOrder: number;
}

export type ProjectStatus = 'inquiry' | 'proposal' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
export type ProposalStatus = 'draft' | 'sent' | 'viewed' | 'accepted' | 'declined' | 'expired';
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded';
export type InventoryStatus = 'available' | 'rented' | 'maintenance' | 'retired';
export type LogisticsType = 'delivery' | 'pickup' | 'setup' | 'teardown';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
