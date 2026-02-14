'use client';

import { useState } from 'react';
import {
  Users,
  Plus,
  Search,
  Mail,
  Phone,
  MapPin,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  Star,
  DollarSign,
  FolderOpen,
  Tag,
} from 'lucide-react';
import { formatCurrency, formatDate, getInitials, cn } from '@/lib/utils';
import Modal from '@/components/Modal';

interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  address: string;
  city: string;
  state: string;
  totalSpent: number;
  projectCount: number;
  lastEvent?: string;
  tags: string[];
  vip: boolean;
  createdAt: string;
}

const clients: Client[] = [
  { id: '1', name: 'Sarah Morrison', email: 'sarah@email.com', phone: '(555) 123-4567', company: '', address: '123 Oak St', city: 'Boston', state: 'MA', totalSpent: 38500, projectCount: 3, lastEvent: '2026-02-18', tags: ['wedding', 'repeat'], vip: true, createdAt: '2025-03-15' },
  { id: '2', name: 'TechCorp Inc.', email: 'events@techcorp.com', phone: '(555) 234-5678', company: 'TechCorp Inc.', address: '500 Congress Ave', city: 'Austin', state: 'TX', totalSpent: 72400, projectCount: 5, lastEvent: '2026-02-22', tags: ['corporate', 'repeat', 'premium'], vip: true, createdAt: '2024-06-10' },
  { id: '3', name: 'Mike Johnson', email: 'mike.j@email.com', phone: '(555) 345-6789', address: '45 Pine St', city: 'Portland', state: 'OR', totalSpent: 4200, projectCount: 1, lastEvent: '2026-02-25', tags: ['birthday'], vip: false, createdAt: '2026-01-20' },
  { id: '4', name: 'Hearts Foundation', email: 'info@hearts.org', phone: '(555) 456-7890', company: 'Hearts Foundation', address: '200 Park Ln', city: 'Denver', state: 'CO', totalSpent: 22100, projectCount: 2, lastEvent: '2026-03-01', tags: ['nonprofit', 'repeat'], vip: false, createdAt: '2025-01-05' },
  { id: '5', name: 'Elena Rivera', email: 'elena.r@email.com', phone: '(555) 567-8901', address: '78 Rosa Blvd', city: 'Miami', state: 'FL', totalSpent: 6800, projectCount: 1, lastEvent: '2026-03-05', tags: ['quinceañera'], vip: false, createdAt: '2026-01-28' },
  { id: '6', name: 'Apex Solutions', email: 'hr@apex.com', phone: '(555) 678-9012', company: 'Apex Solutions', address: '900 Summit Rd', city: 'Aspen', state: 'CO', totalSpent: 15200, projectCount: 1, tags: ['corporate'], vip: false, createdAt: '2026-02-01' },
  { id: '7', name: 'Maria Garcia', email: 'maria.g@email.com', phone: '(555) 789-0123', address: '332 Wine Valley Rd', city: 'Napa', state: 'CA', totalSpent: 5400, projectCount: 1, lastEvent: '2026-03-15', tags: ['anniversary'], vip: false, createdAt: '2026-01-10' },
  { id: '8', name: 'Hope Alliance', email: 'events@hopealliance.org', phone: '(555) 890-1234', company: 'Hope Alliance', address: '1000 Grand Ave', city: 'New York', state: 'NY', totalSpent: 45600, projectCount: 4, lastEvent: '2026-03-20', tags: ['nonprofit', 'repeat', 'premium'], vip: true, createdAt: '2024-09-20' },
  { id: '9', name: 'SoundWave Events', email: 'book@soundwave.com', phone: '(555) 901-2345', company: 'SoundWave Events', address: '1 River Rd', city: 'Nashville', state: 'TN', totalSpent: 45000, projectCount: 1, tags: ['festival', 'premium'], vip: false, createdAt: '2026-02-05' },
  { id: '10', name: 'Adams Corp', email: 'events@adams.com', phone: '(555) 012-3456', company: 'Adams Corp', address: '55 Club Dr', city: 'Scottsdale', state: 'AZ', totalSpent: 9200, projectCount: 2, lastEvent: '2026-02-10', tags: ['corporate'], vip: false, createdAt: '2025-08-12' },
];

const avatarColors = ['bg-blue-500', 'bg-purple-500', 'bg-green-500', 'bg-orange-500', 'bg-pink-500', 'bg-indigo-500', 'bg-teal-500', 'bg-red-500'];

export default function ClientsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [tagFilter, setTagFilter] = useState('all');

  const allTags = Array.from(new Set(clients.flatMap((c) => c.tags)));

  const filteredClients = clients.filter((c) => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.company && c.company.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesTag = tagFilter === 'all' || c.tags.includes(tagFilter);
    return matchesSearch && matchesTag;
  });

  const totalRevenue = clients.reduce((sum, c) => sum + c.totalSpent, 0);
  const vipCount = clients.filter((c) => c.vip).length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Clients</h1>
          <p className="page-subtitle">Manage your client relationships and track engagement history.</p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> Add Client
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="stat-card">
          <p className="text-sm text-gray-500">Total Clients</p>
          <p className="text-2xl font-bold">{clients.length}</p>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 text-yellow-500" />
            <p className="text-sm text-gray-500">VIP Clients</p>
          </div>
          <p className="text-2xl font-bold text-yellow-600">{vipCount}</p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-gray-500">Total Revenue</p>
          <p className="text-2xl font-bold">{formatCurrency(totalRevenue)}</p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-gray-500">Avg. per Client</p>
          <p className="text-2xl font-bold">{formatCurrency(totalRevenue / clients.length)}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search clients..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field pl-10"
          />
        </div>
        <select
          value={tagFilter}
          onChange={(e) => setTagFilter(e.target.value)}
          className="select-field w-auto"
        >
          <option value="all">All Tags</option>
          {allTags.map((tag) => (
            <option key={tag} value={tag}>{tag}</option>
          ))}
        </select>
      </div>

      {/* Clients Table */}
      <div className="card table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Client</th>
              <th>Contact</th>
              <th>Location</th>
              <th>Projects</th>
              <th>Total Spent</th>
              <th>Tags</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filteredClients.map((client, i) => (
              <tr key={client.id} className="cursor-pointer" onClick={() => { setSelectedClient(client); setShowDetailModal(true); }}>
                <td>
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-semibold flex-shrink-0',
                      avatarColors[i % avatarColors.length]
                    )}>
                      {getInitials(client.name)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900">{client.name}</span>
                        {client.vip && <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />}
                      </div>
                      {client.company && <p className="text-xs text-gray-500">{client.company}</p>}
                    </div>
                  </div>
                </td>
                <td>
                  <div className="text-sm">
                    <p className="text-gray-700">{client.email}</p>
                    <p className="text-gray-500">{client.phone}</p>
                  </div>
                </td>
                <td className="text-gray-600">{client.city}, {client.state}</td>
                <td className="font-medium">{client.projectCount}</td>
                <td className="font-semibold">{formatCurrency(client.totalSpent)}</td>
                <td>
                  <div className="flex flex-wrap gap-1">
                    {client.tags.slice(0, 2).map((tag) => (
                      <span key={tag} className="badge-gray text-[10px]">{tag}</span>
                    ))}
                    {client.tags.length > 2 && (
                      <span className="badge-gray text-[10px]">+{client.tags.length - 2}</span>
                    )}
                  </div>
                </td>
                <td>
                  <button className="p-1 hover:bg-gray-100 rounded" onClick={(e) => e.stopPropagation()}>
                    <MoreVertical className="w-4 h-4 text-gray-400" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Client Modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Client" size="lg">
        <form className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Name</label>
              <input type="text" className="input-field" placeholder="Full name" />
            </div>
            <div>
              <label className="label">Company (optional)</label>
              <input type="text" className="input-field" placeholder="Company name" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Email</label>
              <input type="email" className="input-field" placeholder="email@example.com" />
            </div>
            <div>
              <label className="label">Phone</label>
              <input type="tel" className="input-field" placeholder="(555) 123-4567" />
            </div>
          </div>
          <div>
            <label className="label">Address</label>
            <input type="text" className="input-field" placeholder="Street address" />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label">City</label>
              <input type="text" className="input-field" placeholder="City" />
            </div>
            <div>
              <label className="label">State</label>
              <input type="text" className="input-field" placeholder="State" />
            </div>
            <div>
              <label className="label">ZIP</label>
              <input type="text" className="input-field" placeholder="ZIP" />
            </div>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input-field" rows={3} placeholder="Notes about this client..." />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button type="button" onClick={() => setShowAddModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Add Client</button>
          </div>
        </form>
      </Modal>

      {/* Client Detail Modal */}
      <Modal
        isOpen={showDetailModal}
        onClose={() => { setShowDetailModal(false); setSelectedClient(null); }}
        title={selectedClient?.name || ''}
        size="lg"
      >
        {selectedClient && (
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className={cn(
                'w-16 h-16 rounded-full flex items-center justify-center text-white text-xl font-bold',
                avatarColors[clients.indexOf(selectedClient) % avatarColors.length]
              )}>
                {getInitials(selectedClient.name)}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-xl font-bold">{selectedClient.name}</h3>
                  {selectedClient.vip && <span className="badge-yellow flex items-center gap-1"><Star className="w-3 h-3" /> VIP</span>}
                </div>
                {selectedClient.company && <p className="text-gray-500">{selectedClient.company}</p>}
                <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                  <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {selectedClient.email}</span>
                  <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {selectedClient.phone}</span>
                </div>
                <div className="flex items-center gap-1 mt-1 text-sm text-gray-600">
                  <MapPin className="w-3.5 h-3.5" />
                  {selectedClient.address}, {selectedClient.city}, {selectedClient.state}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <DollarSign className="w-5 h-5 text-green-600 mx-auto mb-1" />
                <p className="text-xl font-bold">{formatCurrency(selectedClient.totalSpent)}</p>
                <p className="text-xs text-gray-500">Total Spent</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <FolderOpen className="w-5 h-5 text-blue-600 mx-auto mb-1" />
                <p className="text-xl font-bold">{selectedClient.projectCount}</p>
                <p className="text-xs text-gray-500">Projects</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <p className="text-xl font-bold">{selectedClient.lastEvent ? formatDate(selectedClient.lastEvent) : 'N/A'}</p>
                <p className="text-xs text-gray-500">Next Event</p>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Tags</h4>
              <div className="flex flex-wrap gap-2">
                {selectedClient.tags.map((tag) => (
                  <span key={tag} className="badge-blue">{tag}</span>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <button className="btn-secondary"><Edit className="w-4 h-4" /> Edit</button>
              <button className="btn-primary">Create Project</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
