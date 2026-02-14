'use client';

import { useState } from 'react';
import {
  Truck,
  Plus,
  MapPin,
  Clock,
  Users,
  Calendar,
  ChevronRight,
  GripVertical,
  Navigation,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { formatDate, cn } from '@/lib/utils';
import Modal from '@/components/Modal';
import StatusBadge from '@/components/StatusBadge';

interface Route {
  id: string;
  date: string;
  vehicle: string;
  crew: string[];
  status: string;
  stops: Stop[];
}

interface Stop {
  id: string;
  project: string;
  type: string;
  address: string;
  timeSlot: string;
  status: string;
  notes?: string;
}

const routes: Route[] = [
  {
    id: '1',
    date: '2026-02-18',
    vehicle: 'Truck #1 - Ford F-650',
    crew: ['Dave Wilson', 'Tom Baker'],
    status: 'scheduled',
    stops: [
      { id: '1', project: 'Morrison Wedding Reception', type: 'delivery', address: '123 Main St, Boston, MA', timeSlot: '8:00 AM - 10:00 AM', status: 'scheduled' },
      { id: '2', project: 'Morrison Wedding Reception', type: 'setup', address: '123 Main St, Boston, MA', timeSlot: '10:00 AM - 12:00 PM', status: 'scheduled', notes: 'Tent needs to be up before chairs arrive' },
    ],
  },
  {
    id: '2',
    date: '2026-02-19',
    vehicle: 'Truck #1 - Ford F-650',
    crew: ['Dave Wilson', 'Mike Chen'],
    status: 'scheduled',
    stops: [
      { id: '3', project: 'Morrison Wedding Reception', type: 'teardown', address: '123 Main St, Boston, MA', timeSlot: '8:00 AM - 10:00 AM', status: 'scheduled' },
      { id: '4', project: 'Morrison Wedding Reception', type: 'pickup', address: '123 Main St, Boston, MA', timeSlot: '10:00 AM - 12:00 PM', status: 'scheduled' },
    ],
  },
  {
    id: '3',
    date: '2026-02-22',
    vehicle: 'Truck #2 - Sprinter Van',
    crew: ['Tom Baker', 'Alex Martinez'],
    status: 'scheduled',
    stops: [
      { id: '5', project: 'TechCorp Annual Gala', type: 'delivery', address: '500 Congress Ave, Austin, TX', timeSlot: '7:00 AM - 9:00 AM', status: 'scheduled' },
      { id: '6', project: 'TechCorp Annual Gala', type: 'setup', address: '500 Congress Ave, Austin, TX', timeSlot: '9:00 AM - 1:00 PM', status: 'scheduled', notes: 'A/V setup required - coordinate with venue' },
    ],
  },
  {
    id: '4',
    date: '2026-02-10',
    vehicle: 'Truck #1 - Ford F-650',
    crew: ['Dave Wilson'],
    status: 'completed',
    stops: [
      { id: '7', project: 'Adams Retirement Party', type: 'pickup', address: '55 Club Dr, Scottsdale, AZ', timeSlot: '9:00 AM - 11:00 AM', status: 'completed' },
    ],
  },
];

const vehicles = ['Truck #1 - Ford F-650', 'Truck #2 - Sprinter Van', 'Truck #3 - Box Truck', 'Personal Vehicle'];
const crewMembers = ['Dave Wilson', 'Tom Baker', 'Mike Chen', 'Alex Martinez', 'Lisa Park'];

export default function LogisticsPage() {
  const [selectedDate, setSelectedDate] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [expandedRoute, setExpandedRoute] = useState<string | null>('1');

  const filteredRoutes = selectedDate
    ? routes.filter((r) => r.date === selectedDate)
    : routes;

  const upcomingCount = routes.filter((r) => r.status === 'scheduled').length;
  const totalStops = routes.reduce((sum, r) => sum + r.stops.length, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Logistics</h1>
          <p className="page-subtitle">Plan delivery routes, assign crews, and track deliveries.</p>
        </div>
        <button onClick={() => setShowCreateModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> New Route
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-blue-500" />
            <p className="text-sm text-gray-500">Upcoming Routes</p>
          </div>
          <p className="text-2xl font-bold">{upcomingCount}</p>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-purple-500" />
            <p className="text-sm text-gray-500">Total Stops</p>
          </div>
          <p className="text-2xl font-bold">{totalStops}</p>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-green-500" />
            <p className="text-sm text-gray-500">Active Crew</p>
          </div>
          <p className="text-2xl font-bold">{crewMembers.length}</p>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-2">
            <Navigation className="w-4 h-4 text-orange-500" />
            <p className="text-sm text-gray-500">Vehicles</p>
          </div>
          <p className="text-2xl font-bold">{vehicles.length}</p>
        </div>
      </div>

      {/* Date Filter */}
      <div className="flex items-center gap-3">
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="input-field w-auto"
        />
        {selectedDate && (
          <button onClick={() => setSelectedDate('')} className="btn-ghost text-sm">
            Clear filter
          </button>
        )}
      </div>

      {/* Routes */}
      <div className="space-y-4">
        {filteredRoutes.map((route) => (
          <div key={route.id} className="card">
            <button
              onClick={() => setExpandedRoute(expandedRoute === route.id ? null : route.id)}
              className="w-full p-5 flex items-center gap-4 hover:bg-gray-50 transition-colors"
            >
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex flex-col items-center justify-center flex-shrink-0">
                <span className="text-[10px] text-blue-600 font-semibold uppercase">
                  {new Date(route.date).toLocaleDateString('en-US', { month: 'short' })}
                </span>
                <span className="text-lg font-bold text-blue-700 leading-tight">
                  {new Date(route.date).getDate()}
                </span>
              </div>
              <div className="flex-1 text-left">
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="font-semibold text-gray-900">{route.vehicle}</h3>
                  <StatusBadge status={route.status} />
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {route.crew.join(', ')}</span>
                  <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {route.stops.length} stops</span>
                </div>
              </div>
              <ChevronRight className={cn(
                'w-5 h-5 text-gray-400 transition-transform',
                expandedRoute === route.id && 'rotate-90'
              )} />
            </button>

            {expandedRoute === route.id && (
              <div className="px-5 pb-5 border-t border-gray-100">
                <div className="ml-6 mt-4 space-y-0">
                  {route.stops.map((stop, i) => (
                    <div key={stop.id} className="flex gap-4">
                      {/* Timeline */}
                      <div className="flex flex-col items-center">
                        <div className={cn(
                          'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
                          stop.status === 'completed' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'
                        )}>
                          {stop.status === 'completed' ? (
                            <CheckCircle className="w-4 h-4" />
                          ) : (
                            <span className="text-xs font-bold">{i + 1}</span>
                          )}
                        </div>
                        {i < route.stops.length - 1 && (
                          <div className="w-0.5 h-full min-h-[40px] bg-gray-200" />
                        )}
                      </div>

                      {/* Stop Details */}
                      <div className="pb-6 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <StatusBadge status={stop.type} />
                          <span className="text-xs text-gray-500">{stop.timeSlot}</span>
                        </div>
                        <p className="font-medium text-gray-900">{stop.project}</p>
                        <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5" /> {stop.address}
                        </p>
                        {stop.notes && (
                          <div className="mt-2 flex items-start gap-2 text-sm text-amber-700 bg-amber-50 rounded-lg p-2">
                            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                            {stop.notes}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {filteredRoutes.length === 0 && (
        <div className="text-center py-12">
          <Truck className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No routes found for the selected date.</p>
        </div>
      )}

      {/* Create Route Modal */}
      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Create Delivery Route" size="lg">
        <form className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Date</label>
              <input type="date" className="input-field" />
            </div>
            <div>
              <label className="label">Vehicle</label>
              <select className="select-field">
                <option value="">Select vehicle</option>
                {vehicles.map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Crew Members</label>
            <div className="flex flex-wrap gap-2">
              {crewMembers.map((member) => (
                <label key={member} className="flex items-center gap-2 px-3 py-2 border rounded-lg cursor-pointer hover:bg-gray-50">
                  <input type="checkbox" className="rounded" />
                  <span className="text-sm">{member}</span>
                </label>
              ))}
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="label mb-0">Stops</label>
              <button type="button" className="btn-ghost text-primary-600 text-sm">
                <Plus className="w-4 h-4" /> Add Stop
              </button>
            </div>
            <div className="border rounded-lg p-4 space-y-3">
              <div className="flex items-center gap-3">
                <GripVertical className="w-4 h-4 text-gray-300" />
                <select className="select-field flex-1"><option>Select project</option></select>
                <select className="select-field w-32"><option>Delivery</option><option>Pickup</option><option>Setup</option><option>Teardown</option></select>
                <input type="text" className="input-field w-40" placeholder="Time slot" />
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button type="button" onClick={() => setShowCreateModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Create Route</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
