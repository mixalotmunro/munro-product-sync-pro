'use client';

import { useState } from 'react';
import {
  Settings,
  Building2,
  Users,
  CreditCard,
  Bell,
  Palette,
  Link2,
  Shield,
  Save,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type SettingsTab = 'company' | 'team' | 'billing' | 'notifications' | 'integrations';

const tabs: { id: SettingsTab; label: string; icon: any }[] = [
  { id: 'company', label: 'Company', icon: Building2 },
  { id: 'team', label: 'Team', icon: Users },
  { id: 'billing', label: 'Billing', icon: CreditCard },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'integrations', label: 'Integrations', icon: Link2 },
];

const teamMembers = [
  { id: '1', name: 'John Munro', email: 'john@company.com', role: 'admin', status: 'active' },
  { id: '2', name: 'Jane Smith', email: 'jane@company.com', role: 'sales', status: 'active' },
  { id: '3', name: 'Dave Wilson', email: 'dave@company.com', role: 'warehouse', status: 'active' },
  { id: '4', name: 'Tom Baker', email: 'tom@company.com', role: 'warehouse', status: 'active' },
  { id: '5', name: 'Lisa Park', email: 'lisa@company.com', role: 'readonly', status: 'invited' },
];

const integrations = [
  { name: 'QuickBooks Online', description: 'Sync invoices and payments automatically', status: 'connected', icon: '📊' },
  { name: 'Google Calendar', description: 'Sync events to your Google Calendar', status: 'connected', icon: '📅' },
  { name: 'Stripe', description: 'Accept credit card payments online', status: 'connected', icon: '💳' },
  { name: 'Squarespace', description: 'Show inventory on your website', status: 'disconnected', icon: '🌐' },
  { name: 'Zapier', description: 'Connect with 5,000+ apps', status: 'disconnected', icon: '⚡' },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('company');

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Manage your company profile, team, billing, and integrations.</p>
      </div>

      <div className="flex gap-6">
        {/* Sidebar Tabs */}
        <div className="w-56 flex-shrink-0 space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                activeTab === tab.id
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              )}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Company Settings */}
          {activeTab === 'company' && (
            <div className="card">
              <div className="card-header">
                <h2 className="text-lg font-semibold">Company Profile</h2>
                <p className="text-sm text-gray-500 mt-0.5">Update your company information and preferences.</p>
              </div>
              <div className="p-6 space-y-6">
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 bg-gray-100 rounded-xl flex items-center justify-center border-2 border-dashed border-gray-300">
                    <Building2 className="w-8 h-8 text-gray-400" />
                  </div>
                  <div>
                    <button className="btn-secondary text-sm">Upload Logo</button>
                    <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 2MB. Shown on proposals.</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Company Name</label>
                    <input type="text" className="input-field" defaultValue="Munro Event Rentals" />
                  </div>
                  <div>
                    <label className="label">Website</label>
                    <input type="url" className="input-field" defaultValue="https://munrorentals.com" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Email</label>
                    <input type="email" className="input-field" defaultValue="info@munrorentals.com" />
                  </div>
                  <div>
                    <label className="label">Phone</label>
                    <input type="tel" className="input-field" defaultValue="(555) 000-1234" />
                  </div>
                </div>
                <div>
                  <label className="label">Address</label>
                  <input type="text" className="input-field" defaultValue="1234 Warehouse Blvd" />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="label">City</label>
                    <input type="text" className="input-field" defaultValue="Austin" />
                  </div>
                  <div>
                    <label className="label">State</label>
                    <input type="text" className="input-field" defaultValue="TX" />
                  </div>
                  <div>
                    <label className="label">ZIP</label>
                    <input type="text" className="input-field" defaultValue="78701" />
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h3 className="font-semibold mb-4">Business Defaults</h3>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="label">Default Tax Rate (%)</label>
                      <input type="number" className="input-field" defaultValue="8.25" step="0.01" />
                    </div>
                    <div>
                      <label className="label">Currency</label>
                      <select className="select-field">
                        <option value="USD">USD ($)</option>
                        <option value="CAD">CAD (C$)</option>
                      </select>
                    </div>
                    <div>
                      <label className="label">Timezone</label>
                      <select className="select-field">
                        <option>America/New_York</option>
                        <option>America/Chicago</option>
                        <option>America/Denver</option>
                        <option>America/Los_Angeles</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="label">Default Proposal Terms</label>
                  <textarea className="input-field" rows={4} defaultValue="Payment is due in full 7 days before the event date. A 50% deposit is required to confirm your booking. Cancellations within 30 days of the event are subject to a 25% cancellation fee." />
                </div>

                <div className="flex justify-end pt-4 border-t">
                  <button className="btn-primary">
                    <Save className="w-4 h-4" /> Save Changes
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Team */}
          {activeTab === 'team' && (
            <div className="card">
              <div className="card-header flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold">Team Members</h2>
                  <p className="text-sm text-gray-500 mt-0.5">Manage access and permissions for your team.</p>
                </div>
                <button className="btn-primary text-sm">
                  <Users className="w-4 h-4" /> Invite Member
                </button>
              </div>
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {teamMembers.map((member) => (
                      <tr key={member.id}>
                        <td className="font-medium text-gray-900">{member.name}</td>
                        <td className="text-gray-600">{member.email}</td>
                        <td>
                          <select className="select-field w-auto text-sm" defaultValue={member.role}>
                            <option value="admin">Admin</option>
                            <option value="sales">Sales</option>
                            <option value="warehouse">Warehouse</option>
                            <option value="readonly">Read Only</option>
                          </select>
                        </td>
                        <td>
                          <span className={cn(
                            'badge',
                            member.status === 'active' ? 'badge-green' : 'badge-yellow'
                          )}>
                            {member.status}
                          </span>
                        </td>
                        <td>
                          <button className="text-sm text-red-600 hover:text-red-700 font-medium">Remove</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Billing */}
          {activeTab === 'billing' && (
            <div className="space-y-6">
              <div className="card p-6">
                <h2 className="text-lg font-semibold mb-4">Current Plan</h2>
                <div className="flex items-center justify-between p-4 bg-primary-50 rounded-xl">
                  <div>
                    <h3 className="font-bold text-primary-900 text-lg">EventRental Pro</h3>
                    <p className="text-sm text-primary-700">Unlimited inventory, proposals, and team members</p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-primary-900">$139<span className="text-base font-normal">/mo</span></p>
                    <p className="text-xs text-primary-600">Next billing: Mar 1, 2026</p>
                  </div>
                </div>
              </div>

              <div className="card p-6">
                <h2 className="text-lg font-semibold mb-4">Payment Method</h2>
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                  <CreditCard className="w-8 h-8 text-gray-500" />
                  <div>
                    <p className="font-medium">Visa ending in 4242</p>
                    <p className="text-sm text-gray-500">Expires 12/2027</p>
                  </div>
                  <button className="ml-auto btn-secondary text-sm">Update</button>
                </div>
              </div>
            </div>
          )}

          {/* Notifications */}
          {activeTab === 'notifications' && (
            <div className="card">
              <div className="card-header">
                <h2 className="text-lg font-semibold">Notification Preferences</h2>
                <p className="text-sm text-gray-500 mt-0.5">Choose how you want to be notified.</p>
              </div>
              <div className="p-6 space-y-6">
                {[
                  { label: 'New project inquiry', description: 'When a new lead submits an inquiry', email: true, push: true },
                  { label: 'Proposal signed', description: 'When a client signs a proposal', email: true, push: true },
                  { label: 'Payment received', description: 'When a payment is processed', email: true, push: false },
                  { label: 'Inventory conflict', description: 'When a scheduling conflict is detected', email: true, push: true },
                  { label: 'Upcoming event reminder', description: '24 hours before an event', email: false, push: true },
                  { label: 'Overdue payment', description: 'When a payment passes its due date', email: true, push: true },
                ].map((notif) => (
                  <div key={notif.label} className="flex items-center justify-between py-3 border-b last:border-0">
                    <div>
                      <p className="font-medium text-gray-900">{notif.label}</p>
                      <p className="text-sm text-gray-500">{notif.description}</p>
                    </div>
                    <div className="flex items-center gap-6">
                      <label className="flex items-center gap-2">
                        <input type="checkbox" className="rounded" defaultChecked={notif.email} />
                        <span className="text-sm text-gray-600">Email</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input type="checkbox" className="rounded" defaultChecked={notif.push} />
                        <span className="text-sm text-gray-600">Push</span>
                      </label>
                    </div>
                  </div>
                ))}
                <div className="flex justify-end pt-4">
                  <button className="btn-primary"><Save className="w-4 h-4" /> Save Preferences</button>
                </div>
              </div>
            </div>
          )}

          {/* Integrations */}
          {activeTab === 'integrations' && (
            <div className="space-y-4">
              {integrations.map((integration) => (
                <div key={integration.name} className="card p-5 flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center text-2xl">
                    {integration.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{integration.name}</h3>
                    <p className="text-sm text-gray-500">{integration.description}</p>
                  </div>
                  <button className={cn(
                    'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                    integration.status === 'connected'
                      ? 'bg-green-50 text-green-700 hover:bg-green-100'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  )}>
                    {integration.status === 'connected' ? 'Connected' : 'Connect'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
