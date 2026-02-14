'use client';

import { useState } from 'react';
import {
  FileText,
  Plus,
  Search,
  Send,
  Eye,
  Edit,
  Copy,
  Trash2,
  MoreVertical,
  CheckCircle,
  Clock,
  DollarSign,
  GripVertical,
  X,
} from 'lucide-react';
import { formatCurrency, formatDate, cn } from '@/lib/utils';
import Modal from '@/components/Modal';
import StatusBadge from '@/components/StatusBadge';

interface Proposal {
  id: string;
  name: string;
  project: string;
  client: string;
  status: string;
  total: number;
  sentAt?: string;
  signedAt?: string;
  expiresAt?: string;
  items: ProposalLineItem[];
  createdAt: string;
}

interface ProposalLineItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

const proposals: Proposal[] = [
  {
    id: '1', name: 'Morrison Wedding - Full Package', project: 'Morrison Wedding Reception', client: 'Sarah Morrison',
    status: 'accepted', total: 12500, sentAt: '2026-01-15', signedAt: '2026-01-16', createdAt: '2026-01-14',
    items: [
      { id: '1', name: 'Gold Chiavari Chair', quantity: 150, unitPrice: 8.50, total: 1275 },
      { id: '2', name: 'Round Table 60"', quantity: 20, unitPrice: 25, total: 500 },
      { id: '3', name: 'White Linen Tablecloth 120"', quantity: 20, unitPrice: 12, total: 240 },
      { id: '4', name: 'Crystal Chandelier', quantity: 4, unitPrice: 150, total: 600 },
      { id: '5', name: 'Premium White Tent 40x60', quantity: 1, unitPrice: 2500, total: 2500 },
    ],
  },
  {
    id: '2', name: 'TechCorp Gala - Premium Setup', project: 'TechCorp Annual Gala', client: 'TechCorp Inc.',
    status: 'accepted', total: 28900, sentAt: '2026-01-20', signedAt: '2026-01-20', createdAt: '2026-01-18',
    items: [
      { id: '1', name: 'LED Uplighting Kit', quantity: 20, unitPrice: 45, total: 900 },
      { id: '2', name: 'Cocktail Table 30"', quantity: 15, unitPrice: 35, total: 525 },
    ],
  },
  {
    id: '3', name: 'Johnson Birthday Proposal', project: 'Johnson Birthday Party', client: 'Mike Johnson',
    status: 'sent', total: 4200, sentAt: '2026-02-10', expiresAt: '2026-02-24', createdAt: '2026-02-09',
    items: [
      { id: '1', name: 'White Folding Chair', quantity: 50, unitPrice: 4, total: 200 },
      { id: '2', name: 'Round Table 60"', quantity: 8, unitPrice: 25, total: 200 },
    ],
  },
  {
    id: '4', name: 'Spring Fundraiser Quote', project: 'Spring Fundraiser', client: 'Hearts Foundation',
    status: 'draft', total: 8700, createdAt: '2026-02-12',
    items: [
      { id: '1', name: 'Premium White Tent 40x60', quantity: 2, unitPrice: 2500, total: 5000 },
      { id: '2', name: 'Rustic Farm Table 8ft', quantity: 10, unitPrice: 75, total: 750 },
    ],
  },
  {
    id: '5', name: 'Rivera Quinceañera Package', project: 'Rivera Quinceañera', client: 'Elena Rivera',
    status: 'viewed', total: 6800, sentAt: '2026-02-11', expiresAt: '2026-02-25', createdAt: '2026-02-10',
    items: [
      { id: '1', name: 'Gold Chiavari Chair', quantity: 100, unitPrice: 8.50, total: 850 },
      { id: '2', name: 'Glass Votive Holders', quantity: 100, unitPrice: 3, total: 300 },
    ],
  },
  {
    id: '6', name: 'Garcia Anniversary - Option A', project: 'Garcia Anniversary Dinner', client: 'Maria Garcia',
    status: 'expired', total: 5400, sentAt: '2026-01-05', expiresAt: '2026-01-19', createdAt: '2026-01-04',
    items: [],
  },
];

export default function ProposalsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showBuilderModal, setShowBuilderModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [selectedProposal, setSelectedProposal] = useState<Proposal | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const filteredProposals = proposals.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.client.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: proposals.length,
    accepted: proposals.filter((p) => p.status === 'accepted').length,
    pending: proposals.filter((p) => ['sent', 'viewed'].includes(p.status)).length,
    totalValue: proposals.reduce((sum, p) => sum + p.total, 0),
    acceptedValue: proposals.filter((p) => p.status === 'accepted').reduce((sum, p) => sum + p.total, 0),
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Proposals</h1>
          <p className="page-subtitle">Create, send, and track proposals. Clients review, sign, and pay from one link.</p>
        </div>
        <button onClick={() => setShowBuilderModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> New Proposal
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="stat-card">
          <p className="text-sm text-gray-500">Total Proposals</p>
          <p className="text-2xl font-bold">{stats.total}</p>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-500" />
            <p className="text-sm text-gray-500">Accepted</p>
          </div>
          <p className="text-2xl font-bold text-green-600">{stats.accepted}</p>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-500" />
            <p className="text-sm text-gray-500">Pending</p>
          </div>
          <p className="text-2xl font-bold text-blue-600">{stats.pending}</p>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-green-500" />
            <p className="text-sm text-gray-500">Accepted Value</p>
          </div>
          <p className="text-2xl font-bold">{formatCurrency(stats.acceptedValue)}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search proposals..."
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
          <option value="draft">Draft</option>
          <option value="sent">Sent</option>
          <option value="viewed">Viewed</option>
          <option value="accepted">Accepted</option>
          <option value="declined">Declined</option>
          <option value="expired">Expired</option>
        </select>
      </div>

      {/* Proposals Table */}
      <div className="card table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Proposal</th>
              <th>Client</th>
              <th>Status</th>
              <th>Total</th>
              <th>Sent</th>
              <th>Signed</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filteredProposals.map((proposal) => (
              <tr key={proposal.id}>
                <td>
                  <div>
                    <p className="font-medium text-gray-900">{proposal.name}</p>
                    <p className="text-xs text-gray-500">{proposal.project}</p>
                  </div>
                </td>
                <td className="text-gray-700">{proposal.client}</td>
                <td><StatusBadge status={proposal.status} /></td>
                <td className="font-semibold">{formatCurrency(proposal.total)}</td>
                <td className="text-gray-500">{proposal.sentAt ? formatDate(proposal.sentAt) : '—'}</td>
                <td className="text-gray-500">{proposal.signedAt ? formatDate(proposal.signedAt) : '—'}</td>
                <td>
                  <div className="relative">
                    <button
                      onClick={(e) => { e.stopPropagation(); setOpenMenuId(openMenuId === proposal.id ? null : proposal.id); }}
                      className="p-1 hover:bg-gray-100 rounded"
                    >
                      <MoreVertical className="w-4 h-4 text-gray-400" />
                    </button>
                    {openMenuId === proposal.id && (
                      <div className="absolute right-0 top-8 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-10 w-44 animate-slide-in">
                        <button
                          onClick={() => { setSelectedProposal(proposal); setShowPreviewModal(true); setOpenMenuId(null); }}
                          className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                        >
                          <Eye className="w-4 h-4" /> Preview
                        </button>
                        <button className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                          <Edit className="w-4 h-4" /> Edit
                        </button>
                        {proposal.status === 'draft' && (
                          <button className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                            <Send className="w-4 h-4" /> Send to Client
                          </button>
                        )}
                        <button className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                          <Copy className="w-4 h-4" /> Duplicate
                        </button>
                        <button className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2">
                          <Trash2 className="w-4 h-4" /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Proposal Builder Modal */}
      <Modal isOpen={showBuilderModal} onClose={() => setShowBuilderModal(false)} title="Create Proposal" size="xl">
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Proposal Name</label>
              <input type="text" className="input-field" placeholder="e.g. Wedding Reception - Full Package" />
            </div>
            <div>
              <label className="label">Project</label>
              <select className="select-field">
                <option value="">Select project</option>
                <option>Morrison Wedding Reception</option>
                <option>TechCorp Annual Gala</option>
                <option>Johnson Birthday Party</option>
                <option>Spring Fundraiser</option>
              </select>
            </div>
          </div>

          {/* Line Items */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold text-gray-900">Line Items</h4>
              <button className="btn-ghost text-primary-600">
                <Plus className="w-4 h-4" /> Add Item
              </button>
            </div>
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 w-8"></th>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500">Item</th>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 w-20">Qty</th>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 w-28">Unit Price</th>
                    <th className="px-4 py-2 text-right text-xs font-semibold text-gray-500 w-28">Total</th>
                    <th className="w-10"></th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t">
                    <td className="px-4 py-3"><GripVertical className="w-4 h-4 text-gray-300 cursor-grab" /></td>
                    <td className="px-4 py-3">
                      <select className="select-field">
                        <option>Select inventory item...</option>
                        <option>Gold Chiavari Chair</option>
                        <option>Round Table 60&quot;</option>
                        <option>White Linen Tablecloth</option>
                      </select>
                    </td>
                    <td className="px-4 py-3"><input type="number" className="input-field" defaultValue={1} /></td>
                    <td className="px-4 py-3"><input type="number" className="input-field" defaultValue={0} step="0.01" /></td>
                    <td className="px-4 py-3 text-right font-medium">$0.00</td>
                    <td className="px-4 py-3"><button className="text-gray-400 hover:text-red-500"><X className="w-4 h-4" /></button></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Totals */}
          <div className="flex justify-end">
            <div className="w-64 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Subtotal</span>
                <span className="font-medium">$0.00</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Tax (0%)</span>
                <span className="font-medium">$0.00</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Discount</span>
                <span className="font-medium">-$0.00</span>
              </div>
              <div className="flex justify-between text-base font-bold border-t pt-2">
                <span>Total</span>
                <span>$0.00</span>
              </div>
              <div className="flex justify-between text-sm text-primary-600">
                <span>Deposit (50%)</span>
                <span className="font-medium">$0.00</span>
              </div>
            </div>
          </div>

          {/* Terms */}
          <div>
            <label className="label">Terms & Conditions</label>
            <textarea className="input-field" rows={4} placeholder="Payment terms, cancellation policy, etc." />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <button type="button" onClick={() => setShowBuilderModal(false)} className="btn-secondary">Cancel</button>
            <button className="btn-secondary">Save as Draft</button>
            <button className="btn-primary"><Send className="w-4 h-4" /> Send to Client</button>
          </div>
        </div>
      </Modal>

      {/* Preview Modal */}
      <Modal
        isOpen={showPreviewModal}
        onClose={() => { setShowPreviewModal(false); setSelectedProposal(null); }}
        title="Proposal Preview"
        size="xl"
      >
        {selectedProposal && (
          <div className="space-y-6">
            {/* Proposal Header */}
            <div className="bg-primary-600 text-white rounded-xl p-8">
              <h2 className="text-2xl font-bold mb-1">{selectedProposal.name}</h2>
              <p className="text-primary-200">Prepared for {selectedProposal.client}</p>
              <div className="mt-4 flex items-center gap-6 text-sm text-primary-200">
                <span>Created: {formatDate(selectedProposal.createdAt)}</span>
                {selectedProposal.expiresAt && <span>Expires: {formatDate(selectedProposal.expiresAt)}</span>}
              </div>
            </div>

            {/* Line Items */}
            {selectedProposal.items.length > 0 && (
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left font-semibold text-gray-700">Item</th>
                      <th className="px-6 py-3 text-center font-semibold text-gray-700">Qty</th>
                      <th className="px-6 py-3 text-right font-semibold text-gray-700">Price</th>
                      <th className="px-6 py-3 text-right font-semibold text-gray-700">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedProposal.items.map((item) => (
                      <tr key={item.id} className="border-t">
                        <td className="px-6 py-3 font-medium">{item.name}</td>
                        <td className="px-6 py-3 text-center">{item.quantity}</td>
                        <td className="px-6 py-3 text-right">{formatCurrency(item.unitPrice)}</td>
                        <td className="px-6 py-3 text-right font-medium">{formatCurrency(item.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex justify-end">
              <div className="w-64 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Subtotal</span>
                  <span className="font-medium">{formatCurrency(selectedProposal.total)}</span>
                </div>
                <div className="flex justify-between text-base font-bold border-t pt-2">
                  <span>Total</span>
                  <span>{formatCurrency(selectedProposal.total)}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <button className="btn-secondary"><Copy className="w-4 h-4" /> Duplicate</button>
              <button className="btn-secondary"><Edit className="w-4 h-4" /> Edit</button>
              {selectedProposal.status === 'draft' && (
                <button className="btn-primary"><Send className="w-4 h-4" /> Send to Client</button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
