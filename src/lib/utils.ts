import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(date));
}

export function formatDateTime(date: Date | string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(date));
}

export function formatRelativeDate(date: Date | string): string {
  const now = new Date();
  const d = new Date(date);
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(date);
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    // Project statuses
    inquiry: 'badge-blue',
    proposal: 'badge-purple',
    confirmed: 'badge-green',
    in_progress: 'badge-yellow',
    completed: 'badge-gray',
    cancelled: 'badge-red',
    // Proposal statuses
    draft: 'badge-gray',
    sent: 'badge-blue',
    viewed: 'badge-purple',
    accepted: 'badge-green',
    declined: 'badge-red',
    expired: 'badge-yellow',
    // Payment statuses
    pending: 'badge-yellow',
    paid: 'badge-green',
    failed: 'badge-red',
    refunded: 'badge-gray',
    // Inventory statuses
    available: 'badge-green',
    rented: 'badge-blue',
    maintenance: 'badge-yellow',
    retired: 'badge-gray',
    // Logistics statuses
    scheduled: 'badge-blue',
    in_transit: 'badge-yellow',
    // Task statuses
    low: 'badge-gray',
    medium: 'badge-blue',
    high: 'badge-yellow',
    urgent: 'badge-red',
  };
  return colors[status] || 'badge-gray';
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}
