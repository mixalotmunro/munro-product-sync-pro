'use client';

import { useState } from 'react';
import {
  CreditCard,
  Plus,
  Search,
  DollarSign,
  Clock,
  CheckCircle,
  AlertCircle,
  Download,
  Send,
  MoreVertical,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
} from 'lucide-react';
import { formatCurrency, formatDate, cn } from '@/lib/utils';
import Modal from '@/components/Modal';
import StatusBadge from '@/components/StatusBadge';

interface Payment {
  id: string;
  project: string;
  client: string;
  amount: number;
  method: string;
  status: string;
  type: string;
  reference?: string;
  dueDate?: string;
  paidAt?: string;
  createdAt: string;
}

const payments: Payment[] = [
  { id: 'PAY-001', project: 'Morrison Wedding Reception', client: 'Sarah Morrison', amount: 6250, method: 'card', status: 'completed', type: 'deposit', reference: 'ch_3Nk...', paidAt: '2026-02-12', createdAt: '2026-01-15' },
  { id: 'PAY-002', project: 'TechCorp Annual Gala', client: 'TechCorp Inc.', amount: 14450, method: 'transfer', status: 'completed', type: 'deposit', reference: 'wire-2026-001', paidAt: '2026-01-25', createdAt: '2026-01-20' },
  { id: 'PAY-003', project: 'TechCorp Annual Gala', client: 'TechCorp Inc.', amount: 14450, method: 'transfer', status: 'pending', type: 'payment', dueDate: '2026-02-20', createdAt: '2026-01-25' },
  { id: 'PAY-004', project: 'Johnson Birthday Party', client: 'Mike Johnson', amount: 2100, method: 'card', status: 'pending', type: 'deposit', dueDate: '2026-02-18', createdAt: '2026-02-10' },
  { id: 'PAY-005', project: 'Morrison Wedding Reception', client: 'Sarah Morrison', amount: 6250, method: 'card', status: 'pending', type: 'payment', dueDate: '2026-02-16', createdAt: '2026-01-15' },
  { id: 'PAY-006', project: 'Rivera Quinceañera', client: 'Elena Rivera', amount: 3400, method: 'check', status: 'pending', type: 'deposit', dueDate: '2026-02-20', createdAt: '2026-02-11' },
  { id: 'PAY-007', project: 'Adams Retirement Party', client: 'Adams Corp', amount: 3800, method: 'card', status: 'completed', type: 'payment', reference: 'ch_3Nm...', paidAt: '2026-02-08', createdAt: '2026-01-28' },
  { id: 'PAY-008', project: 'Charity Auction Night', client: 'Hope Alliance', amount: 11150, method: 'transfer', status: 'completed', type: 'deposit', reference: 'wire-2026-003', paidAt: '2026-02-05', createdAt: '2026-02-01' },
  { id: 'PAY-009', project: 'Charity Auction Night', client: 'Hope Alliance', amount: 11150, method: 'transfer', status: 'pending', type: 'payment', dueDate: '2026-03-15', createdAt: '2026-02-01' },
  { id: 'PAY-010', project: 'Spring Fundraiser', client: 'Hearts Foundation', amount: 4350, method: 'check', status: 'pending', type: 'deposit', dueDate: '2026-02-25', createdAt: '2026-02-12' },
];

export default function PaymentsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showRecordModal, setShowRecordModal] = useState(false);

  const filteredPayments = payments.filter((p) => {
    const matchesSearch = p.project.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    const matchesType = typeFilter === 'all' || p.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const totalReceived = payments.filter((p) => p.status === 'completed').reduce((sum, p) => sum + p.amount, 0);
  const totalPending = payments.filter((p) => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0);
  const overduePayments = payments.filter((p) => p.status === 'pending' && p.dueDate && new Date(p.dueDate) < new Date());
  const overdueAmount = overduePayments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Payments</h1>
          <p className="page-subtitle">Track payments, manage invoices, and monitor cash flow.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn-secondary">
            <Download className="w-4 h-4" /> Export
          </button>
          <button onClick={() => setShowRecordModal(true)} className="btn-primary">
            <Plus className="w-4 h-4" /> Record Payment
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center">
              <ArrowUpRight className="w-5 h-5 text-green-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-green-600 mt-2">{formatCurrency(totalReceived)}</p>
          <p className="text-sm text-gray-500">Total Received</p>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-yellow-50 rounded-xl flex items-center justify-center">
              <Clock className="w-5 h-5 text-yellow-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-yellow-600 mt-2">{formatCurrency(totalPending)}</p>
          <p className="text-sm text-gray-500">Pending</p>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-red-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-red-600 mt-2">{formatCurrency(overdueAmount)}</p>
          <p className="text-sm text-gray-500">Overdue ({overduePayments.length})</p>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <p className="text-2xl font-bold mt-2">{formatCurrency(totalReceived + totalPending)}</p>
          <p className="text-sm text-gray-500">Total Invoiced</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search payments..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="select-field w-auto"
        >
          <option value="all">All Statuses</option>
          <option value="completed">Completed</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="select-field w-auto"
        >
          <option value="all">All Types</option>
          <option value="deposit">Deposits</option>
          <option value="payment">Payments</option>
          <option value="refund">Refunds</option>
        </select>
      </div>

      {/* Payments Table */}
      <div className="card table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Project</th>
              <th>Client</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Status</th>
              <th>Date</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filteredPayments.map((payment) => (
              <tr key={payment.id}>
                <td className="font-mono text-xs text-gray-500">{payment.id}</td>
                <td className="font-medium text-gray-900">{payment.project}</td>
                <td className="text-gray-700">{payment.client}</td>
                <td>
                  <span className={cn(
                    'badge capitalize',
                    payment.type === 'deposit' ? 'badge-purple' : payment.type === 'refund' ? 'badge-red' : 'badge-blue'
                  )}>
                    {payment.type}
                  </span>
                </td>
                <td className="font-semibold">{formatCurrency(payment.amount)}</td>
                <td>
                  <div className="flex items-center gap-2 text-gray-600 capitalize">
                    <CreditCard className="w-4 h-4" />
                    {payment.method}
                  </div>
                </td>
                <td><StatusBadge status={payment.status} /></td>
                <td className="text-gray-500">
                  {payment.paidAt ? formatDate(payment.paidAt) : payment.dueDate ? `Due ${formatDate(payment.dueDate)}` : '—'}
                </td>
                <td>
                  <div className="flex items-center gap-1">
                    {payment.status === 'pending' && (
                      <button className="p-1 hover:bg-gray-100 rounded" title="Send reminder">
                        <Send className="w-4 h-4 text-gray-400" />
                      </button>
                    )}
                    <button className="p-1 hover:bg-gray-100 rounded">
                      <MoreVertical className="w-4 h-4 text-gray-400" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Record Payment Modal */}
      <Modal isOpen={showRecordModal} onClose={() => setShowRecordModal(false)} title="Record Payment" size="md">
        <form className="space-y-4">
          <div>
            <label className="label">Project</label>
            <select className="select-field">
              <option value="">Select project</option>
              <option>Morrison Wedding Reception</option>
              <option>TechCorp Annual Gala</option>
              <option>Johnson Birthday Party</option>
              <option>Rivera Quinceañera</option>
              <option>Spring Fundraiser</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Amount</label>
              <input type="number" className="input-field" placeholder="0.00" step="0.01" />
            </div>
            <div>
              <label className="label">Type</label>
              <select className="select-field">
                <option value="deposit">Deposit</option>
                <option value="payment">Payment</option>
                <option value="refund">Refund</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Payment Method</label>
              <select className="select-field">
                <option value="card">Credit Card</option>
                <option value="check">Check</option>
                <option value="cash">Cash</option>
                <option value="transfer">Wire Transfer</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="label">Date</label>
              <input type="date" className="input-field" />
            </div>
          </div>
          <div>
            <label className="label">Reference / Transaction ID</label>
            <input type="text" className="input-field" placeholder="Optional reference number" />
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input-field" rows={2} placeholder="Optional notes..." />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button type="button" onClick={() => setShowRecordModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Record Payment</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
