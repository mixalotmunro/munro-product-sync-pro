'use client';

import { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Package,
  Users,
  Download,
  Calendar,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { formatCurrency, cn } from '@/lib/utils';
import StatusBadge from '@/components/StatusBadge';

const monthlyRevenue = [
  { month: 'Mar', revenue: 22400, orders: 8 },
  { month: 'Apr', revenue: 31200, orders: 12 },
  { month: 'May', revenue: 42600, orders: 15 },
  { month: 'Jun', revenue: 55800, orders: 20 },
  { month: 'Jul', revenue: 48300, orders: 18 },
  { month: 'Aug', revenue: 52100, orders: 19 },
  { month: 'Sep', revenue: 45700, orders: 16 },
  { month: 'Oct', revenue: 38900, orders: 14 },
  { month: 'Nov', revenue: 31200, orders: 11 },
  { month: 'Dec', revenue: 45800, orders: 17 },
  { month: 'Jan', revenue: 52300, orders: 18 },
  { month: 'Feb', revenue: 48700, orders: 16 },
];

const topItems = [
  { name: 'Gold Chiavari Chair', revenue: 18200, rentals: 42 },
  { name: 'Premium White Tent 40x60', revenue: 15000, rentals: 6 },
  { name: 'Round Table 60"', revenue: 8750, rentals: 35 },
  { name: 'Crystal Chandelier', revenue: 7200, rentals: 12 },
  { name: 'Rustic Farm Table 8ft', revenue: 6750, rentals: 9 },
  { name: 'LED Uplighting Kit', revenue: 5400, rentals: 12 },
  { name: 'String Light Strand 50ft', revenue: 4500, rentals: 18 },
  { name: 'White Folding Chair', revenue: 4400, rentals: 110 },
];

const salesByPerson = [
  { name: 'John Munro', revenue: 125400, deals: 28, winRate: 72 },
  { name: 'Jane Smith', revenue: 89200, deals: 22, winRate: 68 },
];

const eventTypeData = [
  { name: 'Weddings', value: 35, color: '#3b82f6' },
  { name: 'Corporate', value: 28, color: '#8b5cf6' },
  { name: 'Birthday', value: 15, color: '#f59e0b' },
  { name: 'Nonprofit', value: 12, color: '#10b981' },
  { name: 'Other', value: 10, color: '#6b7280' },
];

const clientPayments = [
  { name: 'TechCorp Inc.', owed: 14450, status: 'pending' },
  { name: 'Hope Alliance', owed: 11150, status: 'pending' },
  { name: 'Sarah Morrison', owed: 6250, status: 'due_soon' },
  { name: 'Hearts Foundation', owed: 4350, status: 'pending' },
  { name: 'Elena Rivera', owed: 3400, status: 'pending' },
  { name: 'Mike Johnson', owed: 2100, status: 'pending' },
];

type ReportTab = 'revenue' | 'inventory' | 'sales' | 'clients';

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState<ReportTab>('revenue');
  const [dateRange, setDateRange] = useState('12m');

  const tabs: { id: ReportTab; label: string; icon: any }[] = [
    { id: 'revenue', label: 'Revenue', icon: DollarSign },
    { id: 'inventory', label: 'Inventory', icon: Package },
    { id: 'sales', label: 'Sales Team', icon: TrendingUp },
    { id: 'clients', label: 'Clients', icon: Users },
  ];

  const totalRevenue = monthlyRevenue.reduce((sum, m) => sum + m.revenue, 0);
  const avgMonthly = totalRevenue / monthlyRevenue.length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports</h1>
          <p className="page-subtitle">Analyze revenue, inventory, sales, and client metrics.</p>
        </div>
        <div className="flex items-center gap-3">
          <select value={dateRange} onChange={(e) => setDateRange(e.target.value)} className="select-field w-auto">
            <option value="3m">Last 3 months</option>
            <option value="6m">Last 6 months</option>
            <option value="12m">Last 12 months</option>
            <option value="ytd">Year to Date</option>
          </select>
          <button className="btn-secondary">
            <Download className="w-4 h-4" /> Export PDF
          </button>
        </div>
      </div>

      {/* Report Tabs */}
      <div className="flex items-center gap-1 border-b border-gray-200">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'px-4 py-3 text-sm font-medium flex items-center gap-2 transition-colors border-b-2',
              activeTab === tab.id ? 'tab-active' : 'tab-inactive border-transparent'
            )}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Revenue Tab */}
      {activeTab === 'revenue' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="stat-card">
              <p className="text-sm text-gray-500">Total Revenue (12mo)</p>
              <p className="text-2xl font-bold">{formatCurrency(totalRevenue)}</p>
            </div>
            <div className="stat-card">
              <p className="text-sm text-gray-500">Monthly Average</p>
              <p className="text-2xl font-bold">{formatCurrency(avgMonthly)}</p>
            </div>
            <div className="stat-card">
              <p className="text-sm text-gray-500">Total Orders</p>
              <p className="text-2xl font-bold">{monthlyRevenue.reduce((sum, m) => sum + m.orders, 0)}</p>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="font-semibold text-gray-900">Monthly Revenue</h3>
            </div>
            <div className="p-6">
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" stroke="#9ca3af" fontSize={12} />
                  <YAxis stroke="#9ca3af" fontSize={12} tickFormatter={(v) => `$${v / 1000}k`} />
                  <Tooltip formatter={(value: number) => formatCurrency(value)} contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }} />
                  <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="font-semibold text-gray-900">Revenue by Event Type</h3>
            </div>
            <div className="p-6 flex items-center gap-8">
              <ResponsiveContainer width="50%" height={250}>
                <PieChart>
                  <Pie data={eventTypeData} cx="50%" cy="50%" outerRadius={100} dataKey="value" label={({ name, value }) => `${name} ${value}%`}>
                    {eventTypeData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-3">
                {eventTypeData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-sm text-gray-700">{item.name}</span>
                    </div>
                    <span className="font-semibold">{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Inventory Tab */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          <div className="card">
            <div className="card-header">
              <h3 className="font-semibold text-gray-900">Top Revenue-Generating Items</h3>
            </div>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Item</th>
                    <th>Revenue</th>
                    <th>Rentals</th>
                    <th>Avg per Rental</th>
                    <th>Share</th>
                  </tr>
                </thead>
                <tbody>
                  {topItems.map((item, i) => {
                    const totalItemRevenue = topItems.reduce((s, it) => s + it.revenue, 0);
                    const share = ((item.revenue / totalItemRevenue) * 100).toFixed(1);
                    return (
                      <tr key={item.name}>
                        <td className="text-gray-500 font-medium">{i + 1}</td>
                        <td className="font-medium text-gray-900">{item.name}</td>
                        <td className="font-semibold text-green-600">{formatCurrency(item.revenue)}</td>
                        <td>{item.rentals}</td>
                        <td>{formatCurrency(item.revenue / item.rentals)}</td>
                        <td>
                          <div className="flex items-center gap-2">
                            <div className="w-20 h-2 bg-gray-100 rounded-full overflow-hidden">
                              <div className="h-full bg-primary-500 rounded-full" style={{ width: `${share}%` }} />
                            </div>
                            <span className="text-xs text-gray-500">{share}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Sales Tab */}
      {activeTab === 'sales' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {salesByPerson.map((person) => (
              <div key={person.name} className="card p-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold">
                    {person.name.split(' ').map((n) => n[0]).join('')}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{person.name}</h3>
                    <p className="text-sm text-gray-500">Sales Representative</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <p className="text-lg font-bold text-green-600">{formatCurrency(person.revenue)}</p>
                    <p className="text-xs text-gray-500">Revenue</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <p className="text-lg font-bold">{person.deals}</p>
                    <p className="text-xs text-gray-500">Deals Closed</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <p className="text-lg font-bold text-primary-600">{person.winRate}%</p>
                    <p className="text-xs text-gray-500">Win Rate</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Clients Tab */}
      {activeTab === 'clients' && (
        <div className="space-y-6">
          <div className="card">
            <div className="card-header">
              <h3 className="font-semibold text-gray-900">Outstanding Balances</h3>
              <p className="text-sm text-gray-500 mt-0.5">Clients with pending payments</p>
            </div>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Client</th>
                    <th>Amount Owed</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {clientPayments.map((cp) => (
                    <tr key={cp.name}>
                      <td className="font-medium text-gray-900">{cp.name}</td>
                      <td className="font-semibold text-red-600">{formatCurrency(cp.owed)}</td>
                      <td><StatusBadge status={cp.status === 'due_soon' ? 'high' : 'pending'} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
