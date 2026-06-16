'use client';

import React, { useState, useEffect } from 'react';
import { api } from '../../../lib/api';
import { toDateKey } from '../../../lib/dates';
import { 
  Lock, Unlock, Calendar, Clock, Trash2, Plus, Loader2, RefreshCw, AlertCircle, HelpCircle
} from 'lucide-react';

const STANDARD_TIME_SLOTS = [
  '09:00 - 09:45',
  '10:00 - 10:45',
  '11:00 - 11:45',
  '13:00 - 13:45',
  '14:00 - 14:45',
  '15:00 - 15:45',
  '16:00 - 16:45'
];

export default function AdminAvailabilityPage() {
  // Lists State
  const [blockedDates, setBlockedDates] = useState<any[]>([]);
  const [blockedSlots, setBlockedSlots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Forms State
  const [dateToBlock, setDateToBlock] = useState('');
  const [dateBlockReason, setDateBlockReason] = useState('');
  
  const [slotDate, setSlotDate] = useState('');
  const [slotToBlock, setSlotToBlock] = useState('');
  const [slotBlockReason, setSlotBlockReason] = useState('');

  const loadBlocks = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const res = await api.getAvailability();
      if (res.success) {
        setBlockedDates(res.blockedDates || []);
        setBlockedSlots(res.blockedTimeSlots || []);
      }
    } catch (err: any) {
      console.error('Failed to load availability blocks:', err);
      setError('Failed to load blocked schedules lists.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadBlocks();
  }, []);

  const handleBlockDate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dateToBlock) return;
    setError(null);
    setRefreshing(true);

    try {
      const res = await api.blockDate(dateToBlock, dateBlockReason || null);
      if (res.success) {
        setDateToBlock('');
        setDateBlockReason('');
        await loadBlocks(true);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to block date.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleBlockSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slotDate || !slotToBlock) return;
    setError(null);
    setRefreshing(true);

    try {
      const res = await api.blockTimeSlot(slotDate, slotToBlock, slotBlockReason || null);
      if (res.success) {
        setSlotDate('');
        setSlotToBlock('');
        setSlotBlockReason('');
        await loadBlocks(true);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to block time slot.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleUnblockDate = async (id: number) => {
    setError(null);
    setRefreshing(true);
    try {
      const res = await api.unblockDate(id);
      if (res.success) {
        await loadBlocks(true);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to unblock date.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleUnblockSlot = async (id: number) => {
    setError(null);
    setRefreshing(true);
    try {
      const res = await api.unblockTimeSlot(id);
      if (res.success) {
        await loadBlocks(true);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to unblock time slot.');
    } finally {
      setRefreshing(false);
    }
  };

  // Get tomorrow's date for datepicker min value
  const getMinDateString = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return toDateKey(tomorrow);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-serif font-bold text-navy-900">Schedule Exclusions</h2>
          <p className="text-xs text-gray-500 mt-0.5">Define unavailable dates and block specific hour slots across Jethro's office schedule.</p>
        </div>
        <button
          onClick={() => loadBlocks(true)}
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

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Exclusion Forms */}
        <div className="lg:col-span-5 space-y-8">
          
          {/* Form 1: Block Date */}
          <div className="bg-white border border-gray-200/60 p-6 rounded-sm shadow-executive space-y-4">
            <h3 className="font-serif font-bold text-navy-900 text-sm flex items-center gap-2 border-b border-gray-100 pb-2.5">
              <Calendar className="h-4.5 w-4.5 text-gold-500" /> Block Entire Date
            </h3>
            
            <form onSubmit={handleBlockDate} className="space-y-4">
              <div className="space-y-1.5 text-xs">
                <label className="font-bold uppercase tracking-wider text-navy-900">Select Date</label>
                <input
                  type="date"
                  required
                  min={getMinDateString()}
                  value={dateToBlock}
                  onChange={(e) => setDateToBlock(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-gray-200 rounded-sm focus:outline-none focus:border-gold-500"
                />
              </div>

              <div className="space-y-1.5 text-xs">
                <label className="font-bold uppercase tracking-wider text-navy-900">Exclusion Reason</label>
                <input
                  type="text"
                  value={dateBlockReason}
                  onChange={(e) => setDateBlockReason(e.target.value)}
                  placeholder="E.g., Out of office / Travel"
                  className="w-full px-3 py-2 bg-slate-50 border border-gray-200 rounded-sm focus:outline-none focus:border-gold-500"
                />
              </div>

              <button
                type="submit"
                disabled={refreshing || !dateToBlock}
                className="w-full inline-flex items-center justify-center gap-1.5 bg-navy-900 hover:bg-navy-950 text-white font-bold text-xs uppercase tracking-widest py-2.5 rounded-sm border border-gold-500/20 transition-executive disabled:bg-gray-100 disabled:text-gray-400"
              >
                <Plus className="h-4 w-4 text-gold-500" /> Block Date
              </button>
            </form>
          </div>

          {/* Form 2: Block Time Slot */}
          <div className="bg-white border border-gray-200/60 p-6 rounded-sm shadow-executive space-y-4">
            <h3 className="font-serif font-bold text-navy-900 text-sm flex items-center gap-2 border-b border-gray-100 pb-2.5">
              <Clock className="h-4.5 w-4.5 text-gold-500" /> Block Specific Hour
            </h3>
            
            <form onSubmit={handleBlockSlot} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1.5">
                  <label className="font-bold uppercase tracking-wider text-navy-900">Select Date</label>
                  <input
                    type="date"
                    required
                    min={getMinDateString()}
                    value={slotDate}
                    onChange={(e) => setSlotDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-gray-200 rounded-sm focus:outline-none focus:border-gold-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold uppercase tracking-wider text-navy-900">Time Slot</label>
                  <select
                    required
                    value={slotToBlock}
                    onChange={(e) => setSlotToBlock(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-gray-200 rounded-sm focus:outline-none focus:border-gold-500 appearance-none"
                  >
                    <option value="">Choose slot...</option>
                    {STANDARD_TIME_SLOTS.map(slot => (
                      <option key={slot} value={slot}>{slot}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5 text-xs">
                <label className="font-bold uppercase tracking-wider text-navy-900">Exclusion Reason</label>
                <input
                  type="text"
                  value={slotBlockReason}
                  onChange={(e) => setSlotBlockReason(e.target.value)}
                  placeholder="E.g., Board commitments"
                  className="w-full px-3 py-2 bg-slate-50 border border-gray-200 rounded-sm focus:outline-none focus:border-gold-500"
                />
              </div>

              <button
                type="submit"
                disabled={refreshing || !slotDate || !slotToBlock}
                className="w-full inline-flex items-center justify-center gap-1.5 bg-navy-900 hover:bg-navy-950 text-white font-bold text-xs uppercase tracking-widest py-2.5 rounded-sm border border-gold-500/20 transition-executive disabled:bg-gray-100 disabled:text-gray-400"
              >
                <Plus className="h-4 w-4 text-gold-500" /> Block Time Slot
              </button>
            </form>
          </div>

        </div>

        {/* Right Column: Exclusion Lists */}
        <div className="lg:col-span-7 space-y-8">
          {/* Blocked Dates List */}
          <div className="bg-white border border-gray-200/60 rounded-sm shadow-executive p-6 space-y-4">
            <h3 className="font-serif font-bold text-navy-900 text-sm border-b border-gray-100 pb-2">Blocked Dates List</h3>
            
            {loading ? (
              <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 text-gold-500 animate-spin" /></div>
            ) : blockedDates.length === 0 ? (
              <p className="text-xs text-gray-400 italic font-mono">No dates currently blocked.</p>
            ) : (
              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {blockedDates.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between text-xs p-3 border border-slate-100 rounded-sm bg-slate-50/30"
                  >
                    <div className="space-y-0.5">
                      <span className="font-mono font-bold text-navy-900">{item.date}</span>
                      {item.reason && <p className="text-[10px] text-gray-400 font-sans">Reason: {item.reason}</p>}
                    </div>
                    <button
                      onClick={() => handleUnblockDate(item.id)}
                      className="p-1.5 rounded-sm text-gray-400 hover:text-rose-500 hover:bg-slate-150 transition-executive"
                      title="Unblock this date"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Blocked Slots List */}
          <div className="bg-white border border-gray-200/60 rounded-sm shadow-executive p-6 space-y-4">
            <h3 className="font-serif font-bold text-navy-900 text-sm border-b border-gray-100 pb-2">Blocked Time Slots List</h3>
            
            {loading ? (
              <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 text-gold-500 animate-spin" /></div>
            ) : blockedSlots.length === 0 ? (
              <p className="text-xs text-gray-400 italic font-mono">No specific hour slots blocked.</p>
            ) : (
              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {blockedSlots.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between text-xs p-3 border border-slate-100 rounded-sm bg-slate-50/30"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5 font-mono">
                        <span className="font-bold text-navy-900">{item.date}</span>
                        <span className="text-[10px] text-gray-400 font-semibold">{item.timeSlot}</span>
                      </div>
                      {item.reason && <p className="text-[10px] text-gray-400 font-sans">Reason: {item.reason}</p>}
                    </div>
                    <button
                      onClick={() => handleUnblockSlot(item.id)}
                      className="p-1.5 rounded-sm text-gray-400 hover:text-rose-500 hover:bg-slate-150 transition-executive"
                      title="Unblock this time slot"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
