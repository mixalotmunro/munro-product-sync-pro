'use client';

import { useState } from 'react';
import {
  DollarSign,
  FolderOpen,
  Calendar,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Package,
  Clock,
  CheckCircle,
  ArrowRight,
  FileText,
  Users,
  Truck,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { formatCurrency, formatDate, cn } from '@/lib/utils';
import StatusBadge from '@/components/StatusBadge';

const revenueData = [
  { month: 'Jul', revenue: 28400, expenses: 12200 },
  { month: 'Aug', revenue: 35600, expenses: 14800 },
  { month: 'Sep', revenue: 42100, expenses: 16300 },
  { month: 'Oct', revenue: 38900, expenses: 15100 },
  { month: 'Nov', revenue: 31200, expenses: 13400 },
  { month: 'Dec', revenue: 45800, expenses: 18200 },
  { month: 'Jan', revenue: 52300, expenses: 19800 },
  { month: 'Feb', revenue: 48700, expenses: 17600 },
];

const categoryData = [
  { name: 'Tables & Chairs', value: 35 },
  { name: 'Linens', value: 25 },
  { name: 'Lighting', value: 20 },
  { name: 'Tents', value: 12 },
  { name: 'Decor', value: 8 },
];

const COLORS = ['#3b82f6', '#8b5cf6', '#f59e0b', '#10b981', '#ef4444'];

const upcomingEvents = [
  { id: '1', name: 'Morrison Wedding Reception', client: 'Sarah Morrison', date: '2026-02-18', venue: 'Grand Ballroom', status: 'confirmed', total: 12500 },
  { id: '2', name: 'TechCorp Annual Gala', client: 'TechCorp Inc.', date: '2026-02-22', venue: 'Convention Center', status: 'confirmed', total: 28900 },
  { id: '3', name: 'Johnson Birthday Party', client: 'Mike Johnson', date: '2026-02-25', venue: 'Lakeside Pavilion', status: 'proposal', total: 4200 },
  { id: '4', name: 'Spring Fundraiser', client: 'Hearts Foundation', date: '2026-03-01', venue: 'City Park', status: 'inquiry', total: 8700 },
  { id: '5', name: 'Rivera Quinceañera', client: 'Elena Rivera', date: '2026-03-05', venue: 'Rosa Hall', status: 'confirmed', total: 6800 },
];

const recentActivity = [
  { id: '1', type: 'payment', message: 'Payment of $6,250 received from Sarah Morrison', time: '2 hours ago', icon: DollarSign, color: 'text-green-600 bg-green-100' },
  { id: '2', type: 'proposal', message: 'Proposal sent to Mike Johnson for Birthday Party', time: '4 hours ago', icon: FileText, color: 'text-blue-600 bg-blue-100' },
  { id: '3', type: 'inventory', message: '5 Gold Chiavari Chairs returned from Adams event', time: '6 hours ago', icon: Package, color: 'text-purple-600 bg-purple-100' },
  { id: '4', type: 'client', message: 'New inquiry from Hearts Foundation', time: '1 day ago', icon: Users, color: 'text-orange-600 bg-orange-100' },
  { id: '5', type: 'logistics', message: 'Delivery scheduled for TechCorp Annual Gala', time: '1 day ago', icon: Truck, color: 'text-indigo-600 bg-indigo-100' },
];

const conflicts = [
  { item: 'Premium White Tent 40x60', projects: ['Morrison Wedding', 'Spring Fundraiser'], date: 'Mar 1', severity: 'potential' as const },
  { item: 'Crystal Chandelier Set', projects: ['TechCorp Gala', 'Rivera Quinceañera'], date: 'Feb 22-Mar 5', severity: 'potential' as const },
];

const tasks = [
  { id: '1', title: 'Confirm tent delivery time with Morrison', priority: 'high', dueDate: '2026-02-16', status: 'pending' },
  { id: '2', title: 'Order additional linens for TechCorp Gala', priority: 'urgent', dueDate: '2026-02-14', status: 'in_progress' },
  { id: '3', title: 'Send final invoice to Adams Corp', priority: 'medium', dueDate: '2026-02-20', status: 'pending' },
  { id: '4', title: 'Schedule site visit for Spring Fundraiser', priority: 'low', dueDate: '2026-02-28', status: 'pending' },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div>
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Welcome back, John. Here&apos;s what&apos;s happening today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Revenue"
          value={formatCurrency(52300)}
          change={12.5}
          icon={DollarSign}
          subtitle="This month"
          color="blue"
        />
        <StatCard
          title="Active Projects"
          value="12"
          change={3}
          icon={FolderOpen}
          subtitle="4 confirmed"
          color="purple"
        />
        <StatCard
          title="Upcoming Events"
          value="8"
          change={0}
          icon={Calendar}
          subtitle="Next 30 days"
          color="green"
        />
        <StatCard
          title="Pending Payments"
          value={formatCurrency(18450)}
          change={-5.2}
          icon={Clock}
          subtitle="3 invoices"
          color="orange"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="card lg:col-span-2">
          <div className="card-header flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">Revenue Overview</h3>
              <p className="text-sm text-gray-500 mt-0.5">Monthly revenue vs expenses</p>
            </div>
            <select className="select-field w-auto">
              <option>Last 8 months</option>
              <option>Last 12 months</option>
              <option>This year</option>
            </select>
          </div>
          <div className="p-6">
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} tickFormatter={(v) => `$${v / 1000}k`} />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} fill="url(#colorRevenue)" />
                <Area type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={2} fill="transparent" strokeDasharray="4 4" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="card">
          <div className="card-header">
            <h3 className="font-semibold text-gray-900">Inventory by Category</h3>
            <p className="text-sm text-gray-500 mt-0.5">Utilization breakdown</p>
          </div>
          <div className="p-6">
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {categoryData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 mt-2">
              {categoryData.map((cat, i) => (
                <div key={cat.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                    <span className="text-gray-600">{cat.name}</span>
                  </div>
                  <span className="font-medium text-gray-900">{cat.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Lower Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Events */}
        <div className="card lg:col-span-2">
          <div className="card-header flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">Upcoming Events</h3>
              <p className="text-sm text-gray-500 mt-0.5">Next 30 days</p>
            </div>
            <button className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1">
              View all <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="divide-y divide-gray-100">
            {upcomingEvents.map((event) => (
              <div key={event.id} className="px-6 py-4 hover:bg-gray-50 transition-colors flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-50 rounded-xl flex flex-col items-center justify-center flex-shrink-0">
                  <span className="text-[10px] text-primary-600 font-semibold uppercase">
                    {new Date(event.date).toLocaleDateString('en-US', { month: 'short' })}
                  </span>
                  <span className="text-lg font-bold text-primary-700 leading-tight">
                    {new Date(event.date).getDate()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{event.name}</p>
                  <p className="text-sm text-gray-500">{event.client} &middot; {event.venue}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-semibold text-gray-900">{formatCurrency(event.total)}</p>
                  <StatusBadge status={event.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Inventory Conflicts */}
          {conflicts.length > 0 && (
            <div className="card border-yellow-200 bg-yellow-50/50">
              <div className="card-header border-yellow-200">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-yellow-600" />
                  <h3 className="font-semibold text-yellow-900">Inventory Conflicts</h3>
                </div>
              </div>
              <div className="divide-y divide-yellow-200">
                {conflicts.map((conflict, i) => (
                  <div key={i} className="px-6 py-3">
                    <p className="font-medium text-yellow-900 text-sm">{conflict.item}</p>
                    <p className="text-xs text-yellow-700 mt-0.5">
                      {conflict.projects.join(' & ')} &middot; {conflict.date}
                    </p>
                    <span className="badge-yellow text-[10px] mt-1">{conflict.severity}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tasks */}
          <div className="card">
            <div className="card-header flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Tasks</h3>
              <span className="text-xs text-gray-500">{tasks.filter((t) => t.status !== 'completed').length} pending</span>
            </div>
            <div className="divide-y divide-gray-100">
              {tasks.map((task) => (
                <div key={task.id} className="px-6 py-3 flex items-start gap-3">
                  <button className={cn(
                    'w-4 h-4 rounded border-2 mt-0.5 flex-shrink-0 transition-colors',
                    task.status === 'completed' ? 'bg-green-500 border-green-500' : 'border-gray-300 hover:border-primary-500'
                  )} />
                  <div className="flex-1 min-w-0">
                    <p className={cn('text-sm', task.status === 'completed' ? 'text-gray-400 line-through' : 'text-gray-900')}>
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <StatusBadge status={task.priority} />
                      <span className="text-xs text-gray-500">Due {formatDate(task.dueDate)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <div className="card-header">
          <h3 className="font-semibold text-gray-900">Recent Activity</h3>
        </div>
        <div className="divide-y divide-gray-100">
          {recentActivity.map((activity) => (
            <div key={activity.id} className="px-6 py-4 flex items-center gap-4">
              <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0', activity.color)}>
                <activity.icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900">{activity.message}</p>
              </div>
              <span className="text-xs text-gray-500 flex-shrink-0">{activity.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  change,
  icon: Icon,
  subtitle,
  color,
}: {
  title: string;
  value: string;
  change: number;
  icon: any;
  subtitle: string;
  color: 'blue' | 'purple' | 'green' | 'orange';
}) {
  const colorMap = {
    blue: 'bg-blue-50 text-blue-600',
    purple: 'bg-purple-50 text-purple-600',
    green: 'bg-green-50 text-green-600',
    orange: 'bg-orange-50 text-orange-600',
  };

  return (
    <div className="stat-card">
      <div className="flex items-center justify-between mb-3">
        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', colorMap[color])}>
          <Icon className="w-5 h-5" />
        </div>
        {change !== 0 && (
          <div className={cn(
            'flex items-center gap-1 text-xs font-medium',
            change > 0 ? 'text-green-600' : 'text-red-600'
          )}>
            {change > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {Math.abs(change)}%
          </div>
        )}
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500 mt-1">{title} &middot; {subtitle}</p>
    </div>
  );
}
