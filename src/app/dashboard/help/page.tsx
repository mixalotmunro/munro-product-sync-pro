'use client';

import {
  HelpCircle,
  Book,
  MessageCircle,
  Video,
  Mail,
  Phone,
  ExternalLink,
  ChevronRight,
  Search,
} from 'lucide-react';
import { useState } from 'react';

const articles = [
  { title: 'Getting Started with EventRental Pro', category: 'Basics', description: 'Learn the fundamentals of setting up your account and adding inventory.' },
  { title: 'Creating Your First Proposal', category: 'Proposals', description: 'Step-by-step guide to building and sending professional proposals.' },
  { title: 'Managing Inventory & Conflicts', category: 'Inventory', description: 'How to track availability and resolve scheduling conflicts.' },
  { title: 'Setting Up Delivery Routes', category: 'Logistics', description: 'Plan efficient delivery routes and assign crew members.' },
  { title: 'Processing Payments', category: 'Payments', description: 'Accept payments, send invoices, and manage deposits.' },
  { title: 'Integrating with QuickBooks', category: 'Integrations', description: 'Sync your financial data automatically with QuickBooks Online.' },
  { title: 'Using the Calendar View', category: 'Basics', description: 'Visualize your schedule and spot conflicts at a glance.' },
  { title: 'Generating Reports', category: 'Reports', description: 'Access revenue reports, inventory utilization, and sales analytics.' },
];

const faqs = [
  { q: 'How do I add inventory items?', a: 'Navigate to Inventory, click "Add Item", fill in the details including name, SKU, quantity, and price. You can also import items in bulk via CSV.' },
  { q: 'Can clients sign proposals online?', a: 'Yes! When you send a proposal, clients receive a unique link where they can review, sign, and pay their deposit - all from one page.' },
  { q: 'How does conflict detection work?', a: 'The system automatically checks inventory availability when you add items to proposals. If an item is already booked for the same date, you\'ll see a conflict warning.' },
  { q: 'Can I customize proposal templates?', a: 'Yes, you can customize the look and feel of your proposals in Settings > Company. Add your logo, colors, and default terms.' },
];

export default function HelpPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const filteredArticles = articles.filter((a) =>
    a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="page-title">Help & Support</h1>
        <p className="page-subtitle">Get help, browse guides, or contact our support team.</p>
      </div>

      {/* Search */}
      <div className="relative max-w-xl">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search for help articles..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-base
                     focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        />
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="card p-5 hover:shadow-md transition-shadow cursor-pointer text-center">
          <Book className="w-8 h-8 text-blue-500 mx-auto mb-3" />
          <h3 className="font-semibold text-gray-900 text-sm">Knowledge Base</h3>
          <p className="text-xs text-gray-500 mt-1">Browse all guides</p>
        </div>
        <div className="card p-5 hover:shadow-md transition-shadow cursor-pointer text-center">
          <Video className="w-8 h-8 text-purple-500 mx-auto mb-3" />
          <h3 className="font-semibold text-gray-900 text-sm">Video Tutorials</h3>
          <p className="text-xs text-gray-500 mt-1">Watch walkthroughs</p>
        </div>
        <div className="card p-5 hover:shadow-md transition-shadow cursor-pointer text-center">
          <MessageCircle className="w-8 h-8 text-green-500 mx-auto mb-3" />
          <h3 className="font-semibold text-gray-900 text-sm">Live Chat</h3>
          <p className="text-xs text-gray-500 mt-1">Chat with support</p>
        </div>
        <div className="card p-5 hover:shadow-md transition-shadow cursor-pointer text-center">
          <Mail className="w-8 h-8 text-orange-500 mx-auto mb-3" />
          <h3 className="font-semibold text-gray-900 text-sm">Email Support</h3>
          <p className="text-xs text-gray-500 mt-1">support@eventrental.pro</p>
        </div>
      </div>

      {/* Articles */}
      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold text-gray-900">Help Articles</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {filteredArticles.map((article) => (
            <div key={article.title} className="px-6 py-4 hover:bg-gray-50 transition-colors cursor-pointer flex items-center gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="badge-blue text-[10px]">{article.category}</span>
                  <h3 className="font-medium text-gray-900 text-sm">{article.title}</h3>
                </div>
                <p className="text-sm text-gray-500">{article.description}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </div>
          ))}
        </div>
      </div>

      {/* FAQs */}
      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold text-gray-900">Frequently Asked Questions</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {faqs.map((faq, i) => (
            <div key={i} className="px-6">
              <button
                onClick={() => setExpandedFaq(expandedFaq === i ? null : i)}
                className="w-full py-4 flex items-center justify-between text-left"
              >
                <span className="font-medium text-gray-900 text-sm">{faq.q}</span>
                <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform ${expandedFaq === i ? 'rotate-90' : ''}`} />
              </button>
              {expandedFaq === i && (
                <div className="pb-4 text-sm text-gray-600 animate-slide-in">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
