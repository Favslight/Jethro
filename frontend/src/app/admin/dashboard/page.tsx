'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '../../../lib/api';
import { formatDateOnly } from '../../../lib/dates';
import { 
  Users, Inbox, CheckSquare, AlertTriangle, Calendar, XOctagon, Loader2, ArrowRight, RefreshCw, Clock
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<any | null>(null);
  const [recent, setRecent] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      
      const res = await api.getDashboardStats();
      if (res.success) {
        setStats(res.stats);
        setRecent(res.recentAppointments || []);
      }
    } catch (err: any) {
      console.error('Failed to load dashboard statistics:', err);
      setError('Failed to fetch dashboard metrics. Please reload.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status.toUpperCase()) {
      case 'PENDING':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'APPROVED':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'REJECTED':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'RESCHEDULED':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'COMPLETED':
        return 'bg-slate-100 text-slate-700 border-slate-300';
      case 'MISSED':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-3">
        <Loader2 className="h-8 w-8 text-gold-500 animate-spin" />
        <span className="text-xs text-gray-500 font-mono uppercase tracking-widest">Compiling Administrative Metrics...</span>
      </div>
    );
  }

  const cards = [
    { name: 'Total Requests', value: stats?.total || 0, icon: Users, color: 'text-navy-900 bg-navy-50' },
    { name: 'Pending Review', value: stats?.pending || 0, icon: Inbox, color: 'text-amber-600 bg-amber-50' },
    { name: 'Confirmed Meetings', value: stats?.approved || 0, icon: CheckSquare, color: 'text-green-600 bg-green-50' },
    { name: 'Rescheduled Slots', value: stats?.rescheduled || 0, icon: Calendar, color: 'text-blue-600 bg-blue-50' },
    { name: 'Declined Requests', value: stats?.rejected || 0, icon: XOctagon, color: 'text-rose-600 bg-rose-50' },
    { name: 'Missed Meetings', value: stats?.missed || 0, icon: AlertTriangle, color: 'text-purple-600 bg-purple-50' },
  ];

  return (
    <div className="space-y-8">
      {/* Header bar actions */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-serif font-bold text-navy-900">Workspace Summary</h2>
          <p className="text-xs text-gray-500 mt-0.5">Overview of active schedules, client records, and appointment pipelines.</p>
        </div>
        <button
          onClick={() => loadData(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 hover:border-gray-300 rounded-sm text-xs font-semibold text-navy-900 transition-executive bg-white"
        >
          <RefreshCw className={`h-3.5 w-3.5 text-gold-500 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-sm">
          {error}
        </div>
      )}

      {/* Grid Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="bg-white border border-gray-200/60 p-6 rounded-sm shadow-executive flex items-center justify-between"
            >
              <div className="space-y-1">
                <span className="text-xs font-semibold text-gray-500">{card.name}</span>
                <p className="text-3xl font-bold text-navy-900">{card.value}</p>
              </div>
              <div className={`h-12 w-12 rounded-sm flex items-center justify-center border border-gray-100 ${card.color}`}>
                <Icon className="h-6 w-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Split layout: Recent bookings & Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Recent Submissions table */}
        <div className="lg:col-span-8 bg-white border border-gray-200/60 rounded-sm shadow-executive p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h3 className="font-serif font-bold text-navy-900 text-base">Recent Scheduling Requests</h3>
            <Link
              href="/admin/appointments"
              className="text-xs font-semibold text-gold-600 hover:text-gold-700 flex items-center gap-1 transition-executive"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            {recent.length === 0 ? (
              <p className="text-center py-8 text-xs text-gray-400 font-mono">No recent submissions found.</p>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider font-mono">
                    <th className="pb-3 font-semibold">Booking ID</th>
                    <th className="pb-3 font-semibold">Visitor</th>
                    <th className="pb-3 font-semibold">Category</th>
                    <th className="pb-3 font-semibold">Preferred Slot</th>
                    <th className="pb-3 font-semibold text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {recent.map((item) => (
                    <tr key={item.id} className="group hover:bg-slate-50/50">
                      <td className="py-3.5 font-mono font-bold text-navy-900">
                        <Link href={`/admin/appointments/${item.id}`} className="hover:text-gold-600">
                          {item.booking_id}
                        </Link>
                      </td>
                      <td className="py-3.5 font-medium text-slate-700">
                        <div>
                          <p className="font-bold">{item.visitor_name}</p>
                          <p className="text-[10px] text-gray-400">{item.visitor_email}</p>
                        </div>
                      </td>
                      <td className="py-3.5 text-gray-500">{item.category_name}</td>
                      <td className="py-3.5 text-gray-500">
                        <div className="space-y-0.5 font-mono text-[10px]">
                          <p>{formatDateOnly(item.preferred_date)}</p>
                          <p className="text-gray-400">{item.preferred_time_slot.split(' - ')[0]}</p>
                        </div>
                      </td>
                      <td className="py-3.5 text-right">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(item.status)}`}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Right Column: Pending Approvals Quick View */}
        <div className="lg:col-span-4 bg-white border border-gray-200/60 rounded-sm shadow-executive p-6 space-y-4">
          <div className="border-b border-gray-100 pb-3">
            <h3 className="font-serif font-bold text-navy-900 text-base flex items-center gap-2">
              <Inbox className="h-5 w-5 text-amber-500" /> Pending Queue
            </h3>
          </div>

          <div className="space-y-3.5">
            {recent.filter(r => r.status.toUpperCase() === 'PENDING').length === 0 ? (
              <div className="text-center py-10 space-y-2">
                <p className="text-xs text-gray-400">Queue empty.</p>
                <p className="text-[10px] text-gray-400 leading-normal max-w-[180px] mx-auto">No pending appointment submissions require immediate action.</p>
              </div>
            ) : (
              recent.filter(r => r.status.toUpperCase() === 'PENDING').slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 border border-amber-100 bg-amber-50/20 rounded-sm space-y-2.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-navy-900">{item.booking_id}</span>
                    <span className="text-[10px] text-gray-500 font-mono">{formatDateOnly(item.preferred_date)}</span>
                  </div>
                  <div>
                    <h5 className="font-serif font-semibold text-navy-900 text-sm">{item.visitor_name}</h5>
                    <p className="text-[10px] text-gray-500 mt-0.5">{item.category_name}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-amber-100/50 pt-2 text-[10px] font-mono text-gray-500">
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {item.preferred_time_slot.split(' - ')[0]}</span>
                    <Link
                      href={`/admin/appointments/${item.id}`}
                      className="text-gold-600 hover:text-gold-700 font-semibold uppercase tracking-wider flex items-center gap-0.5"
                    >
                      Review
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
