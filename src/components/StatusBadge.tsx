'use client';

import { cn, getStatusColor } from '@/lib/utils';

interface StatusBadgeProps {
  status: string;
  className?: string;
}

const labelMap: Record<string, string> = {
  inquiry: 'Inquiry',
  proposal: 'Proposal',
  confirmed: 'Confirmed',
  in_progress: 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
  draft: 'Draft',
  sent: 'Sent',
  viewed: 'Viewed',
  accepted: 'Accepted',
  declined: 'Declined',
  expired: 'Expired',
  pending: 'Pending',
  paid: 'Paid',
  failed: 'Failed',
  refunded: 'Refunded',
  available: 'Available',
  rented: 'Rented',
  maintenance: 'Maintenance',
  retired: 'Retired',
  scheduled: 'Scheduled',
  in_transit: 'In Transit',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Urgent',
  delivery: 'Delivery',
  pickup: 'Pickup',
  setup: 'Setup',
  teardown: 'Teardown',
};

export default function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span className={cn(getStatusColor(status), className)}>
      {labelMap[status] || status}
    </span>
  );
}
