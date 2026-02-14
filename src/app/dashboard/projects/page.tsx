'use client';

import { useState } from 'react';
import {
  FolderOpen,
  Plus,
  Search,
  Filter,
  MoreVertical,
  MapPin,
  Calendar,
  DollarSign,
  Eye,
  Edit,
  Trash2,
  ArrowUpDown,
} from 'lucide-react';
import { formatCurrency, formatDate, cn } from '@/lib/utils';
import Modal from '@/components/Modal';
import StatusBadge from '@/components/StatusBadge';

interface Project {
  id: string;
  name: string;
  client: string;
  clientEmail: string;
  eventDate: string;
  eventEndDate?: string;
  venue: string;
  venueAddress: string;
  status: string;
  total: number;
  salesPerson: string;
  notes?: string;
}

const projects: Project[] = [
  { id: '1', name: 'Morrison Wedding Reception', client: 'Sarah Morrison', clientEmail: 'sarah@email.com', eventDate: '2026-02-18', venue: 'Grand Ballroom', venueAddress: '123 Main St, Boston, MA', status: 'confirmed', total: 12500, salesPerson: 'John Munro' },
  { id: '2', name: 'TechCorp Annual Gala', client: 'TechCorp Inc.', clientEmail: 'events@techcorp.com', eventDate: '2026-02-22', venue: 'Convention Center', venueAddress: '500 Congress Ave, Austin, TX', status: 'confirmed', total: 28900, salesPerson: 'John Munro' },
  { id: '3', name: 'Johnson Birthday Party', client: 'Mike Johnson', clientEmail: 'mike.j@email.com', eventDate: '2026-02-25', venue: 'Lakeside Pavilion', venueAddress: '45 Lake Dr, Portland, OR', status: 'proposal', total: 4200, salesPerson: 'Jane Smith' },
  { id: '4', name: 'Spring Fundraiser', client: 'Hearts Foundation', clientEmail: 'info@hearts.org', eventDate: '2026-03-01', venue: 'City Park', venueAddress: '200 Park Lane, Denver, CO', status: 'inquiry', total: 8700, salesPerson: 'John Munro' },
  { id: '5', name: 'Rivera Quinceañera', client: 'Elena Rivera', clientEmail: 'elena.r@email.com', eventDate: '2026-03-05', venue: 'Rosa Hall', venueAddress: '78 Rosa Blvd, Miami, FL', status: 'confirmed', total: 6800, salesPerson: 'Jane Smith' },
  { id: '6', name: 'Corporate Team Building', client: 'Apex Solutions', clientEmail: 'hr@apex.com', eventDate: '2026-03-10', venue: 'Mountain Lodge', venueAddress: '900 Summit Rd, Aspen, CO', status: 'inquiry', total: 15200, salesPerson: 'John Munro' },
  { id: '7', name: 'Garcia Anniversary Dinner', client: 'Maria Garcia', clientEmail: 'maria.g@email.com', eventDate: '2026-03-15', venue: 'The Vineyard', venueAddress: '332 Wine Valley Rd, Napa, CA', status: 'proposal', total: 5400, salesPerson: 'Jane Smith' },
  { id: '8', name: 'Charity Auction Night', client: 'Hope Alliance', clientEmail: 'events@hopealliance.org', eventDate: '2026-03-20', venue: 'Grand Hyatt Ballroom', venueAddress: '1000 Grand Ave, NYC, NY', status: 'confirmed', total: 22300, salesPerson: 'John Munro' },
  { id: '9', name: 'Summer Music Festival', client: 'SoundWave Events', clientEmail: 'book@soundwave.com', eventDate: '2026-06-15', eventEndDate: '2026-06-17', venue: 'Riverside Amphitheater', venueAddress: '1 River Rd, Nashville, TN', status: 'inquiry', total: 45000, salesPerson: 'John Munro' },
  { id: '10', name: 'Adams Retirement Party', client: 'Adams Corp', clientEmail: 'events@adams.com', eventDate: '2026-02-10', venue: 'Country Club', venueAddress: '55 Club Dr, Scottsdale, AZ', status: 'completed', total: 3800, salesPerson: 'Jane Smith' },
];

const statusFilters = ['all', 'inquiry', 'proposal', 'confirmed', 'in_progress', 'completed', 'cancelled'];

export default function ProjectsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'total'>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const filteredProjects = projects
    .filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.client.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'date') cmp = new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime();
      else if (sortBy === 'name') cmp = a.name.localeCompare(b.name);
      else cmp = a.total - b.total;
      return sortDir === 'asc' ? cmp : -cmp;
    });

  const statusCounts = statusFilters.reduce((acc, s) => {
    acc[s] = s === 'all' ? projects.length : projects.filter((p) => p.status === s).length;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Projects</h1>
          <p className="page-subtitle">Manage your events from inquiry to completion.</p>
        </div>
        <button onClick={() => setShowCreateModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> New Project
        </button>
      </div>

      {/* Status Tabs */}
      <div className="flex items-center gap-1 border-b border-gray-200 overflow-x-auto">
        {statusFilters.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={cn(
              'px-4 py-3 text-sm font-medium capitalize whitespace-nowrap transition-colors border-b-2',
              statusFilter === s ? 'tab-active' : 'tab-inactive border-transparent'
            )}
          >
            {s === 'all' ? 'All' : s.replace('_', ' ')}
            <span className="ml-2 text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-full">
              {statusCounts[s]}
            </span>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search projects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field pl-10"
          />
        </div>
        <button
          onClick={() => { setSortDir(sortDir === 'asc' ? 'desc' : 'asc'); }}
          className="btn-secondary"
        >
          <ArrowUpDown className="w-4 h-4" />
          Sort: {sortBy} ({sortDir})
        </button>
      </div>

      {/* Project Cards */}
      <div className="grid grid-cols-1 gap-4">
        {filteredProjects.map((project) => (
          <div
            key={project.id}
            className="card hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => { setSelectedProject(project); setShowDetailModal(true); }}
          >
            <div className="p-5 flex items-center gap-6">
              <div className="w-14 h-14 bg-primary-50 rounded-xl flex flex-col items-center justify-center flex-shrink-0">
                <span className="text-[10px] text-primary-600 font-semibold uppercase">
                  {new Date(project.eventDate).toLocaleDateString('en-US', { month: 'short' })}
                </span>
                <span className="text-xl font-bold text-primary-700 leading-tight">
                  {new Date(project.eventDate).getDate()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="font-semibold text-gray-900 truncate">{project.name}</h3>
                  <StatusBadge status={project.status} />
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDate(project.eventDate)}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {project.venue}
                  </span>
                  <span>{project.client}</span>
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-xl font-bold text-gray-900">{formatCurrency(project.total)}</p>
                <p className="text-sm text-gray-500">{project.salesPerson}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredProjects.length === 0 && (
        <div className="text-center py-12">
          <FolderOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No projects found matching your criteria.</p>
        </div>
      )}

      {/* Create Project Modal */}
      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Create New Project" size="lg">
        <form className="space-y-4">
          <div>
            <label className="label">Project Name</label>
            <input type="text" className="input-field" placeholder="e.g. Smith Wedding Reception" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Client</label>
              <select className="select-field">
                <option value="">Select a client</option>
                <option>Sarah Morrison</option>
                <option>TechCorp Inc.</option>
                <option>Mike Johnson</option>
                <option>Hearts Foundation</option>
              </select>
            </div>
            <div>
              <label className="label">Sales Person</label>
              <select className="select-field">
                <option>John Munro</option>
                <option>Jane Smith</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Event Date</label>
              <input type="date" className="input-field" />
            </div>
            <div>
              <label className="label">End Date (optional)</label>
              <input type="date" className="input-field" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Venue</label>
              <input type="text" className="input-field" placeholder="Venue name" />
            </div>
            <div>
              <label className="label">Venue Address</label>
              <input type="text" className="input-field" placeholder="Full address" />
            </div>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input-field" rows={3} placeholder="Any special requirements..." />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button type="button" onClick={() => setShowCreateModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Create Project</button>
          </div>
        </form>
      </Modal>

      {/* Project Detail Modal */}
      <Modal
        isOpen={showDetailModal}
        onClose={() => { setShowDetailModal(false); setSelectedProject(null); }}
        title={selectedProject?.name || ''}
        size="xl"
      >
        {selectedProject && (
          <div className="space-y-6">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <StatusBadge status={selectedProject.status} />
                <p className="text-gray-500">{selectedProject.client} &middot; {selectedProject.clientEmail}</p>
              </div>
              <p className="text-3xl font-bold text-gray-900">{formatCurrency(selectedProject.total)}</p>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-500 mb-1">Event Date</p>
                <p className="font-semibold">{formatDate(selectedProject.eventDate)}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-500 mb-1">Venue</p>
                <p className="font-semibold">{selectedProject.venue}</p>
                <p className="text-xs text-gray-500">{selectedProject.venueAddress}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-500 mb-1">Sales Person</p>
                <p className="font-semibold">{selectedProject.salesPerson}</p>
              </div>
            </div>

            {/* Pipeline Progress */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Project Pipeline</h4>
              <div className="flex items-center gap-1">
                {['inquiry', 'proposal', 'confirmed', 'in_progress', 'completed'].map((step, i) => {
                  const steps = ['inquiry', 'proposal', 'confirmed', 'in_progress', 'completed'];
                  const currentIdx = steps.indexOf(selectedProject.status);
                  const isActive = i <= currentIdx;
                  return (
                    <div key={step} className="flex-1">
                      <div className={cn(
                        'h-2 rounded-full transition-colors',
                        isActive ? 'bg-primary-500' : 'bg-gray-200'
                      )} />
                      <p className={cn(
                        'text-xs mt-1 capitalize',
                        isActive ? 'text-primary-600 font-medium' : 'text-gray-400'
                      )}>
                        {step.replace('_', ' ')}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <button className="btn-secondary"><Edit className="w-4 h-4" /> Edit</button>
              <button className="btn-primary">Create Proposal</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
