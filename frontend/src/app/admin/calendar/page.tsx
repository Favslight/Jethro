'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '../../../lib/api';
import { 
  ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, Lock, Unlock, 
  Loader2, Inbox, CheckCircle, RefreshCw, AlertCircle 
} from 'lucide-react';

export default function AdminCalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Events from backend
  const [appointments, setAppointments] = useState<any[]>([]);
  const [blockedDates, setBlockedDates] = useState<any[]>([]);
  const [blockedSlots, setBlockedSlots] = useState<any[]>([]);

  // Selected Day Details
  const [selectedDateStr, setSelectedDateStr] = useState<string>('');
  const [selectedDayEvents, setSelectedDayEvents] = useState<any[]>([]);
  const [isDayBlocked, setIsDayBlocked] = useState(false);
  const [blockedDateId, setBlockedDateId] = useState<number | null>(null);

  // Load calendar events for current month range
  const loadCalendarEvents = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();

      // Start date: 1st of current month (go back 7 days for safety padding)
      const startDate = new Date(year, month, -7).toISOString().split('T')[0];
      // End date: end of current month (go forward 7 days for padding)
      const endDate = new Date(year, month + 1, 7).toISOString().split('T')[0];

      const res = await api.getDashboardCalendar(startDate, endDate);
      if (res.success) {
        setAppointments(res.appointments || []);
        setBlockedDates(res.blockedDates || []);
        setBlockedSlots(res.blockedTimeSlots || []);
      }
    } catch (err: any) {
      console.error('Failed to load calendar events:', err);
      setError('Failed to fetch calendar information.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadCalendarEvents();
  }, [currentDate]);

  // Sync selected day events when appointments/blocks change or date changes
  useEffect(() => {
    if (selectedDateStr) {
      updateSelectedDayDetails(selectedDateStr);
    }
  }, [appointments, blockedDates, blockedSlots, selectedDateStr]);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    setSelectedDateStr('');
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    setSelectedDateStr('');
  };

  const updateSelectedDayDetails = (dateStr: string) => {
    const dayApps = appointments.filter(a => a.date === dateStr);
    const blockRec = blockedDates.find(bd => bd.date === dateStr);

    setSelectedDateStr(dateStr);
    setSelectedDayEvents(dayApps);
    setIsDayBlocked(!!blockRec);
    setBlockedDateId(blockRec?.id || null);
  };

  const handleQuickBlockDate = async () => {
    if (!selectedDateStr) return;
    try {
      setRefreshing(true);
      const res = await api.blockDate(selectedDateStr, 'Quick block from calendar');
      if (res.success) {
        await loadCalendarEvents(true);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to block date.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleQuickUnblockDate = async () => {
    if (!blockedDateId) return;
    try {
      setRefreshing(true);
      const res = await api.unblockDate(blockedDateId);
      if (res.success) {
        await loadCalendarEvents(true);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to unblock date.');
    } finally {
      setRefreshing(false);
    }
  };

  // Build Month Calendar Day Grid
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay(); // 0 = Sunday, 6 = Saturday

  const calendarCells: any[] = [];
  
  // Padding cells for previous month days
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const prevDate = new Date(year, month, -i);
    calendarCells.push({ date: prevDate, isCurrentMonth: false });
  }

  // Current month days
  for (let i = 1; i <= daysInMonth; i++) {
    const currDate = new Date(year, month, i);
    calendarCells.push({ date: currDate, isCurrentMonth: true });
  }

  // Padding cells for next month days to complete 6-row grid (42 cells)
  const remainingCells = 42 - calendarCells.length;
  for (let i = 1; i <= remainingCells; i++) {
    const nextDate = new Date(year, month + 1, i);
    calendarCells.push({ date: nextDate, isCurrentMonth: false });
  }

  const getStatusDotColor = (status: string) => {
    switch (status.toUpperCase()) {
      case 'PENDING': return 'bg-amber-500';
      case 'APPROVED': return 'bg-green-500';
      case 'RESCHEDULED': return 'bg-blue-500';
      default: return 'bg-gray-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Calendar Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-serif font-bold text-navy-900">
            {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
          </h2>
          <div className="flex gap-1.5">
            <button
              onClick={handlePrevMonth}
              className="p-1 border border-gray-200 hover:border-gray-300 rounded-sm bg-white text-navy-900 transition-executive"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1 border border-gray-200 hover:border-gray-300 rounded-sm bg-white text-navy-900 transition-executive"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <button
          onClick={() => loadCalendarEvents(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 hover:border-gray-300 rounded-sm text-xs font-semibold text-navy-900 transition-executive bg-white"
        >
          <RefreshCw className={`h-3.5 w-3.5 text-gold-500 ${refreshing ? 'animate-spin' : ''}`} />
          Reload
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-sm">
          {error}
        </div>
      )}

      {/* Split Grid layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Month Grid Card */}
        <div className="lg:col-span-8 bg-white border border-gray-200/60 rounded-sm shadow-executive p-6 space-y-4">
          {/* Day of Week headers */}
          <div className="grid grid-cols-7 text-center text-[10px] font-mono font-bold uppercase tracking-wider text-gray-400 pb-2 border-b border-gray-100">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-40 space-y-3">
              <Loader2 className="h-8 w-8 text-gold-500 animate-spin" />
              <span className="text-xs text-gray-500 font-mono uppercase tracking-widest">Loading calendar mesh...</span>
            </div>
          ) : (
            <div className="grid grid-cols-7 gap-1.5">
              {calendarCells.map((cell, idx) => {
                const dateStr = cell.date.toISOString().split('T')[0];
                const isToday = new Date().toISOString().split('T')[0] === dateStr;
                const isSelected = selectedDateStr === dateStr;
                
                // Get events for this cell
                const cellBlocked = blockedDates.some(bd => bd.date === dateStr);
                const cellApps = appointments.filter(a => a.date === dateStr);
                const cellBlockedSlots = blockedSlots.filter(bs => bs.date === dateStr);

                return (
                  <button
                    key={idx}
                    onClick={() => updateSelectedDayDetails(dateStr)}
                    className={`aspect-square p-2 border rounded-sm flex flex-col justify-between text-left transition-executive outline-none relative group ${
                      !cell.isCurrentMonth
                        ? 'bg-slate-50/50 border-gray-100 text-gray-300'
                        : cellBlocked
                        ? 'bg-rose-50/20 border-rose-100 text-rose-800'
                        : 'bg-white border-gray-200 text-navy-900 hover:border-gold-500'
                    } ${isToday ? 'ring-2 ring-gold-500' : ''} ${
                      isSelected ? 'bg-navy-900/5 border-navy-900 ring-1 ring-navy-900' : ''
                    }`}
                  >
                    {/* Day number */}
                    <span className={`text-xs font-mono font-bold ${isToday ? 'text-gold-600' : ''}`}>
                      {cell.date.getDate()}
                    </span>

                    {/* Indicators bar */}
                    <div className="flex flex-wrap items-center gap-1 mt-1">
                      {cellBlocked ? (
                        <span className="text-[8px] uppercase font-mono font-bold text-rose-600 bg-rose-50 px-1 rounded-[2px] leading-tight">Blocked</span>
                      ) : (
                        <>
                          {cellApps.slice(0, 3).map((app, appIdx) => (
                            <span
                              key={appIdx}
                              className={`h-1.5 w-1.5 rounded-full ${getStatusDotColor(app.status)}`}
                              title={`${app.visitorName} (${app.status})`}
                            />
                          ))}
                          {cellBlockedSlots.length > 0 && (
                            <span className="h-1.5 w-1.5 rounded-sm bg-gray-400" title={`${cellBlockedSlots.length} slots blocked`} />
                          )}
                        </>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Side: Day Details & Quick Actions Panel */}
        <div className="lg:col-span-4 bg-white border border-gray-200/60 rounded-sm shadow-executive p-6 flex flex-col justify-between">
          <div className="space-y-6">
            <div className="border-b border-gray-100 pb-3">
              <h3 className="font-serif font-bold text-navy-900 text-base">Day Operations</h3>
              <p className="text-[10px] text-gray-500 font-mono mt-0.5">
                {selectedDateStr ? new Date(selectedDateStr).toLocaleDateString('default', { dateStyle: 'full' }) : 'Select a date on the calendar'}
              </p>
            </div>

            {selectedDateStr ? (
              <div className="space-y-6">
                {/* Block/Unblock Option */}
                <div className="bg-slate-50 border border-slate-100 p-4 rounded-sm space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-navy-900 flex items-center gap-1.5">
                      <Lock className="h-3.5 w-3.5 text-gold-500" /> Block Whole Day
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 border rounded-full ${isDayBlocked ? 'bg-red-50 text-red-700 border-red-200' : 'bg-green-50 text-green-700 border-green-200'}`}>
                      {isDayBlocked ? 'Blocked' : 'Available'}
                    </span>
                  </div>
                  
                  <p className="text-[11px] text-gray-400 leading-normal">
                    {isDayBlocked 
                      ? 'This day is blocked. Visitors cannot submit booking requests for this entire date.' 
                      : 'Block this entire date to prevent any appointments from being scheduled.'
                    }
                  </p>

                  <button
                    onClick={isDayBlocked ? handleQuickUnblockDate : handleQuickBlockDate}
                    disabled={refreshing}
                    className={`w-full inline-flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-wider py-2 rounded-sm border transition-executive ${
                      isDayBlocked 
                        ? 'border-green-200 hover:border-green-300 text-green-700 bg-white' 
                        : 'border-red-200 hover:border-red-300 text-red-700 bg-white'
                    }`}
                  >
                    {isDayBlocked ? (
                      <>
                        <Unlock className="h-3.5 w-3.5" /> Unblock Date
                      </>
                    ) : (
                      <>
                        <Lock className="h-3.5 w-3.5" /> Block Date
                      </>
                    )}
                  </button>
                </div>

                {/* Selected Day Bookings */}
                <div className="space-y-3">
                  <h4 className="text-xs uppercase font-mono tracking-widest text-gray-400 font-bold">Scheduled Meetings</h4>
                  {selectedDayEvents.length === 0 ? (
                    <p className="text-xs text-gray-400 italic">No appointments scheduled for this date.</p>
                  ) : (
                    <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                      {selectedDayEvents.map((app) => (
                        <div
                          key={app.id}
                          className="p-3 border border-gray-150 rounded-sm hover:border-gold-500/30 bg-white flex flex-col gap-1.5"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <Link href={`/admin/appointments/${app.id}`} className="font-mono font-bold text-navy-900 hover:text-gold-600">
                              {app.bookingId}
                            </Link>
                            <span className="text-[10px] font-semibold text-slate-500 flex items-center gap-1">
                              <Clock className="h-3 w-3 text-gold-500" /> {app.timeSlot.split(' - ')[0]}
                            </span>
                          </div>
                          <div className="text-xs">
                            <p className="font-bold text-navy-900">{app.visitorName}</p>
                            <p className="text-[10px] text-gray-400">{app.categoryName}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-20 text-xs text-gray-400 space-y-1">
                <CalendarIcon className="h-8 w-8 text-gray-300 mx-auto" />
                <p>Select a date to audit availability coordinates.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
