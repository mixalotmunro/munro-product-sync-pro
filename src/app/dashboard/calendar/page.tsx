'use client';

import { useState, useMemo } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Clock,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import StatusBadge from '@/components/StatusBadge';

interface CalendarEvent {
  id: string;
  name: string;
  client: string;
  date: string;
  endDate?: string;
  venue: string;
  status: string;
  color: string;
}

const events: CalendarEvent[] = [
  { id: '1', name: 'Morrison Wedding', client: 'Sarah Morrison', date: '2026-02-18', venue: 'Grand Ballroom', status: 'confirmed', color: 'bg-blue-500' },
  { id: '2', name: 'TechCorp Gala', client: 'TechCorp Inc.', date: '2026-02-22', venue: 'Convention Center', status: 'confirmed', color: 'bg-purple-500' },
  { id: '3', name: 'Johnson Birthday', client: 'Mike Johnson', date: '2026-02-25', venue: 'Lakeside Pavilion', status: 'proposal', color: 'bg-yellow-500' },
  { id: '4', name: 'Spring Fundraiser', client: 'Hearts Foundation', date: '2026-03-01', venue: 'City Park', status: 'inquiry', color: 'bg-green-500' },
  { id: '5', name: 'Rivera Quinceañera', client: 'Elena Rivera', date: '2026-03-05', venue: 'Rosa Hall', status: 'confirmed', color: 'bg-pink-500' },
  { id: '6', name: 'Corporate Team Building', client: 'Apex Solutions', date: '2026-03-10', venue: 'Mountain Lodge', status: 'inquiry', color: 'bg-orange-500' },
  { id: '7', name: 'Garcia Anniversary', client: 'Maria Garcia', date: '2026-03-15', venue: 'The Vineyard', status: 'proposal', color: 'bg-teal-500' },
  { id: '8', name: 'Charity Auction', client: 'Hope Alliance', date: '2026-03-20', venue: 'Grand Hyatt', status: 'confirmed', color: 'bg-indigo-500' },
  { id: '9', name: 'Summer Music Fest', client: 'SoundWave Events', date: '2026-06-15', endDate: '2026-06-17', venue: 'Riverside Amphitheater', status: 'inquiry', color: 'bg-red-500' },
];

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 1, 1)); // Feb 2026
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [view, setView] = useState<'month' | 'list'>('month');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();

  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  const calendarDays = useMemo(() => {
    const days: { day: number; date: string; isCurrentMonth: boolean }[] = [];

    // Previous month days
    const prevMonthDays = new Date(year, month, 0).getDate();
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const d = prevMonthDays - i;
      const m = month === 0 ? 12 : month;
      const y = month === 0 ? year - 1 : year;
      days.push({ day: d, date: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`, isCurrentMonth: false });
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      days.push({ day: d, date: `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`, isCurrentMonth: true });
    }

    // Fill remaining
    const remaining = 42 - days.length;
    for (let d = 1; d <= remaining; d++) {
      const m = month + 2 > 12 ? 1 : month + 2;
      const y = month + 2 > 12 ? year + 1 : year;
      days.push({ day: d, date: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`, isCurrentMonth: false });
    }

    return days;
  }, [year, month, daysInMonth, firstDayOfWeek]);

  const getEventsForDate = (date: string) => events.filter((e) => e.date === date);

  const selectedDateEvents = selectedDate ? getEventsForDate(selectedDate) : [];

  const today = '2026-02-14';

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Calendar</h1>
          <p className="page-subtitle">View upcoming events and manage your schedule.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setView('month')}
              className={cn('px-3 py-1.5 rounded-md text-sm font-medium transition-colors', view === 'month' ? 'bg-white shadow-sm' : 'text-gray-500')}
            >
              Month
            </button>
            <button
              onClick={() => setView('list')}
              className={cn('px-3 py-1.5 rounded-md text-sm font-medium transition-colors', view === 'list' ? 'bg-white shadow-sm' : 'text-gray-500')}
            >
              List
            </button>
          </div>
        </div>
      </div>

      {view === 'month' ? (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Calendar Grid */}
          <div className="lg:col-span-3 card">
            <div className="card-header flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">{monthName}</h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentDate(new Date(2026, 1, 1))}
                  className="px-3 py-1 text-sm font-medium hover:bg-gray-100 rounded-lg"
                >
                  Today
                </button>
                <button
                  onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-4">
              {/* Day Headers */}
              <div className="grid grid-cols-7 mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                  <div key={day} className="text-center text-xs font-semibold text-gray-500 py-2">
                    {day}
                  </div>
                ))}
              </div>

              {/* Day Cells */}
              <div className="grid grid-cols-7 border-t border-l border-gray-200">
                {calendarDays.map((day, i) => {
                  const dayEvents = getEventsForDate(day.date);
                  const isToday = day.date === today;
                  const isSelected = day.date === selectedDate;
                  return (
                    <button
                      key={i}
                      onClick={() => setSelectedDate(day.date)}
                      className={cn(
                        'min-h-[80px] p-1.5 border-b border-r border-gray-200 text-left transition-colors',
                        day.isCurrentMonth ? 'bg-white hover:bg-gray-50' : 'bg-gray-50/50',
                        isSelected && 'bg-primary-50 ring-2 ring-primary-500 ring-inset'
                      )}
                    >
                      <span className={cn(
                        'inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-medium',
                        isToday ? 'bg-primary-600 text-white' : day.isCurrentMonth ? 'text-gray-900' : 'text-gray-400'
                      )}>
                        {day.day}
                      </span>
                      <div className="mt-1 space-y-0.5">
                        {dayEvents.slice(0, 2).map((event) => (
                          <div key={event.id} className={cn('text-[10px] text-white px-1 py-0.5 rounded truncate', event.color)}>
                            {event.name}
                          </div>
                        ))}
                        {dayEvents.length > 2 && (
                          <div className="text-[10px] text-gray-500 px-1">+{dayEvents.length - 2} more</div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="card p-4">
              <h3 className="font-semibold text-gray-900 mb-3">
                {selectedDate ? new Date(selectedDate + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) : 'Select a date'}
              </h3>
              {selectedDateEvents.length > 0 ? (
                <div className="space-y-3">
                  {selectedDateEvents.map((event) => (
                    <div key={event.id} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <div className={cn('w-2 h-2 rounded-full', event.color)} />
                        <span className="font-medium text-sm">{event.name}</span>
                      </div>
                      <p className="text-xs text-gray-500">{event.client}</p>
                      <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                        <MapPin className="w-3 h-3" /> {event.venue}
                      </p>
                      <StatusBadge status={event.status} className="mt-2" />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No events on this date.</p>
              )}
            </div>

            {/* Upcoming */}
            <div className="card p-4">
              <h3 className="font-semibold text-gray-900 mb-3">Upcoming Events</h3>
              <div className="space-y-3">
                {events.filter(e => e.date >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5).map((event) => (
                  <div key={event.id} className="flex items-center gap-3">
                    <div className={cn('w-2 h-8 rounded-full', event.color)} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{event.name}</p>
                      <p className="text-xs text-gray-500">{new Date(event.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* List View */
        <div className="space-y-4">
          {events.filter(e => e.date >= today).sort((a, b) => a.date.localeCompare(b.date)).map((event) => (
            <div key={event.id} className="card p-4 flex items-center gap-4">
              <div className={cn('w-1 h-12 rounded-full', event.color)} />
              <div className="w-14 h-14 bg-gray-50 rounded-xl flex flex-col items-center justify-center flex-shrink-0">
                <span className="text-[10px] text-gray-500 font-semibold uppercase">
                  {new Date(event.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'short' })}
                </span>
                <span className="text-xl font-bold text-gray-900 leading-tight">
                  {new Date(event.date + 'T12:00:00').getDate()}
                </span>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-gray-900">{event.name}</h3>
                  <StatusBadge status={event.status} />
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-500">
                  <span>{event.client}</span>
                  <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {event.venue}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
