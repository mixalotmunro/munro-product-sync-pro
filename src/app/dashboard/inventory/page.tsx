'use client';

import { useState } from 'react';
import {
  Package,
  Plus,
  Search,
  Filter,
  Grid3X3,
  List,
  MoreVertical,
  Edit,
  Trash2,
  Eye,
  AlertTriangle,
  Download,
  Upload,
  Barcode,
} from 'lucide-react';
import { formatCurrency, cn } from '@/lib/utils';
import Modal from '@/components/Modal';
import StatusBadge from '@/components/StatusBadge';

interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  categoryColor: string;
  quantity: number;
  available: number;
  price: number;
  image: string;
  condition: string;
  status: string;
}

const categories = [
  { id: 'all', name: 'All Categories', count: 48 },
  { id: 'tables', name: 'Tables', count: 12, color: '#3b82f6' },
  { id: 'chairs', name: 'Chairs', count: 15, color: '#8b5cf6' },
  { id: 'linens', name: 'Linens', count: 8, color: '#f59e0b' },
  { id: 'lighting', name: 'Lighting', count: 6, color: '#10b981' },
  { id: 'tents', name: 'Tents', count: 4, color: '#ef4444' },
  { id: 'decor', name: 'Decor', count: 3, color: '#ec4899' },
];

const inventoryItems: InventoryItem[] = [
  { id: '1', name: 'Gold Chiavari Chair', sku: 'CHR-001', category: 'Chairs', categoryColor: '#8b5cf6', quantity: 200, available: 156, price: 8.50, image: '', condition: 'excellent', status: 'available' },
  { id: '2', name: 'Round Table 60"', sku: 'TBL-001', category: 'Tables', categoryColor: '#3b82f6', quantity: 50, available: 38, price: 25.00, image: '', condition: 'excellent', status: 'available' },
  { id: '3', name: 'White Linen Tablecloth 120"', sku: 'LIN-001', category: 'Linens', categoryColor: '#f59e0b', quantity: 100, available: 72, price: 12.00, image: '', condition: 'good', status: 'available' },
  { id: '4', name: 'LED Uplighting Kit', sku: 'LGT-001', category: 'Lighting', categoryColor: '#10b981', quantity: 30, available: 24, price: 45.00, image: '', condition: 'excellent', status: 'available' },
  { id: '5', name: 'Premium White Tent 40x60', sku: 'TNT-001', category: 'Tents', categoryColor: '#ef4444', quantity: 3, available: 1, price: 2500.00, image: '', condition: 'good', status: 'available' },
  { id: '6', name: 'Rustic Farm Table 8ft', sku: 'TBL-002', category: 'Tables', categoryColor: '#3b82f6', quantity: 20, available: 14, price: 75.00, image: '', condition: 'excellent', status: 'available' },
  { id: '7', name: 'Crystal Chandelier', sku: 'LGT-002', category: 'Lighting', categoryColor: '#10b981', quantity: 8, available: 5, price: 150.00, image: '', condition: 'excellent', status: 'available' },
  { id: '8', name: 'Navy Satin Napkins', sku: 'LIN-002', category: 'Linens', categoryColor: '#f59e0b', quantity: 500, available: 420, price: 2.50, image: '', condition: 'excellent', status: 'available' },
  { id: '9', name: 'White Folding Chair', sku: 'CHR-002', category: 'Chairs', categoryColor: '#8b5cf6', quantity: 300, available: 245, price: 4.00, image: '', condition: 'good', status: 'available' },
  { id: '10', name: 'Glass Votive Holders', sku: 'DEC-001', category: 'Decor', categoryColor: '#ec4899', quantity: 200, available: 180, price: 3.00, image: '', condition: 'excellent', status: 'available' },
  { id: '11', name: 'Cocktail Table 30"', sku: 'TBL-003', category: 'Tables', categoryColor: '#3b82f6', quantity: 25, available: 18, price: 35.00, image: '', condition: 'excellent', status: 'available' },
  { id: '12', name: 'String Light Strand 50ft', sku: 'LGT-003', category: 'Lighting', categoryColor: '#10b981', quantity: 40, available: 32, price: 25.00, image: '', condition: 'good', status: 'available' },
];

export default function InventoryPage() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const filteredItems = inventoryItems.filter((item) => {
    const matchesCategory = selectedCategory === 'all' || item.category.toLowerCase() === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const totalValue = inventoryItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalItems = inventoryItems.reduce((sum, item) => sum + item.quantity, 0);
  const utilizationRate = Math.round(
    ((totalItems - inventoryItems.reduce((sum, item) => sum + item.available, 0)) / totalItems) * 100
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Inventory</h1>
          <p className="page-subtitle">Manage your rental inventory, track availability, and detect conflicts.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn-secondary">
            <Upload className="w-4 h-4" />
            Import
          </button>
          <button className="btn-secondary">
            <Download className="w-4 h-4" />
            Export
          </button>
          <button onClick={() => setShowAddModal(true)} className="btn-primary">
            <Plus className="w-4 h-4" />
            Add Item
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="stat-card">
          <p className="text-sm text-gray-500">Total Items</p>
          <p className="text-2xl font-bold text-gray-900">{totalItems.toLocaleString()}</p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-gray-500">Total Value</p>
          <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalValue)}</p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-gray-500">Utilization Rate</p>
          <p className="text-2xl font-bold text-gray-900">{utilizationRate}%</p>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-yellow-500" />
            <p className="text-sm text-gray-500">Conflicts</p>
          </div>
          <p className="text-2xl font-bold text-yellow-600">2</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search inventory..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="select-field w-auto"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name} ({cat.count})
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setViewMode('list')}
            className={cn(
              'p-2 rounded-md transition-colors',
              viewMode === 'list' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'
            )}
          >
            <List className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('grid')}
            className={cn(
              'p-2 rounded-md transition-colors',
              viewMode === 'grid' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'
            )}
          >
            <Grid3X3 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Inventory List/Grid */}
      {viewMode === 'list' ? (
        <div className="card table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Qty</th>
                <th>Available</th>
                <th>Price</th>
                <th>Condition</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                        <Package className="w-5 h-5 text-gray-400" />
                      </div>
                      <span className="font-medium text-gray-900">{item.name}</span>
                    </div>
                  </td>
                  <td className="text-gray-500 font-mono text-xs">{item.sku}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.categoryColor }} />
                      <span className="text-gray-700">{item.category}</span>
                    </div>
                  </td>
                  <td className="font-medium">{item.quantity}</td>
                  <td>
                    <span className={cn('font-medium', item.available < item.quantity * 0.2 ? 'text-red-600' : 'text-green-600')}>
                      {item.available}
                    </span>
                  </td>
                  <td className="font-medium">{formatCurrency(item.price)}</td>
                  <td>
                    <span className="capitalize text-gray-600 text-sm">{item.condition}</span>
                  </td>
                  <td>
                    <StatusBadge status={item.status} />
                  </td>
                  <td>
                    <div className="relative">
                      <button
                        onClick={() => setOpenMenuId(openMenuId === item.id ? null : item.id)}
                        className="p-1 hover:bg-gray-100 rounded"
                      >
                        <MoreVertical className="w-4 h-4 text-gray-400" />
                      </button>
                      {openMenuId === item.id && (
                        <div className="absolute right-0 top-8 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-10 w-40 animate-slide-in">
                          <button
                            onClick={() => { setSelectedItem(item); setShowDetailModal(true); setOpenMenuId(null); }}
                            className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                          >
                            <Eye className="w-4 h-4" /> View Details
                          </button>
                          <button className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                            <Edit className="w-4 h-4" /> Edit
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
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredItems.map((item) => (
            <div key={item.id} className="card hover:shadow-md transition-shadow cursor-pointer" onClick={() => { setSelectedItem(item); setShowDetailModal(true); }}>
              <div className="aspect-square bg-gray-100 rounded-t-xl flex items-center justify-center">
                <Package className="w-12 h-12 text-gray-300" />
              </div>
              <div className="p-4">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.categoryColor }} />
                  <span className="text-xs text-gray-500">{item.category}</span>
                </div>
                <h3 className="font-medium text-gray-900 mb-2">{item.name}</h3>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold text-gray-900">{formatCurrency(item.price)}</span>
                  <span className="text-sm text-gray-500">{item.available}/{item.quantity} avail</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Item Modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Inventory Item" size="lg">
        <form className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Item Name</label>
              <input type="text" className="input-field" placeholder="e.g. Gold Chiavari Chair" />
            </div>
            <div>
              <label className="label">SKU</label>
              <input type="text" className="input-field" placeholder="e.g. CHR-001" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Category</label>
              <select className="select-field">
                <option value="">Select category</option>
                {categories.filter((c) => c.id !== 'all').map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Condition</label>
              <select className="select-field">
                <option value="excellent">Excellent</option>
                <option value="good">Good</option>
                <option value="fair">Fair</option>
                <option value="poor">Poor</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label">Quantity</label>
              <input type="number" className="input-field" placeholder="0" min="0" />
            </div>
            <div>
              <label className="label">Rental Price</label>
              <input type="number" className="input-field" placeholder="0.00" step="0.01" />
            </div>
            <div>
              <label className="label">Replacement Cost</label>
              <input type="number" className="input-field" placeholder="0.00" step="0.01" />
            </div>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input-field" rows={3} placeholder="Describe this item..." />
          </div>
          <div>
            <label className="label">Image</label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <Package className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-500">Drag and drop or click to upload</p>
              <p className="text-xs text-gray-400 mt-1">PNG, JPG up to 10MB</p>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button type="button" onClick={() => setShowAddModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Add Item</button>
          </div>
        </form>
      </Modal>

      {/* Detail Modal */}
      <Modal isOpen={showDetailModal} onClose={() => { setShowDetailModal(false); setSelectedItem(null); }} title={selectedItem?.name || ''} size="lg">
        {selectedItem && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div className="aspect-square bg-gray-100 rounded-xl flex items-center justify-center">
                <Package className="w-16 h-16 text-gray-300" />
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">SKU</p>
                  <p className="font-mono text-sm">{selectedItem.sku}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Category</p>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: selectedItem.categoryColor }} />
                    <span>{selectedItem.category}</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Rental Price</p>
                  <p className="text-2xl font-bold">{formatCurrency(selectedItem.price)}</p>
                </div>
                <div className="flex gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Total Qty</p>
                    <p className="text-lg font-semibold">{selectedItem.quantity}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Available</p>
                    <p className="text-lg font-semibold text-green-600">{selectedItem.available}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Rented</p>
                    <p className="text-lg font-semibold text-blue-600">{selectedItem.quantity - selectedItem.available}</p>
                  </div>
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Availability Calendar</h4>
              <div className="bg-gray-50 rounded-lg p-4 text-center text-sm text-gray-500">
                Availability calendar will show booking conflicts across dates
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t">
              <button className="btn-secondary">
                <Edit className="w-4 h-4" /> Edit Item
              </button>
              <button className="btn-danger">
                <Trash2 className="w-4 h-4" /> Delete
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
