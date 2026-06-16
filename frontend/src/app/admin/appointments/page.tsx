'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '../../../lib/api';
import { formatDateOnly } from '../../../lib/dates';
import { Search, Filter, Calendar, Clock, Loader2, ArrowRight, X, ChevronRight } from 'lucide-react';

export default function AdminAppointmentsPage() {
  // Data States
  const [appointments, setAppointments] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters State
  const [filters, setFilters] = useState({
    status: '',
    category: '',
    date: '',
    search: ''
  });

  const loadAppointments = async () => {
    try {
      setLoading(true);
      const res = await api.getAdminAppointments(filters);
      if (res.success) {
        setAppointments(res.appointments || []);
      }
    } catch (err: any) {
      console.error('Failed to load appointments list:', err);
      setError('Failed to fetch appointments. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const res = await api.getAvailability();
      if (res.success) {
        setCategories(res.categories || []);
      }
    } catch (err) {
      console.error('Failed to load categories list:', err);
    }
  };

  // Trigger load on filter change
  useEffect(() => {
    loadAppointments();
  }, [filters.status, filters.category, filters.date]);

  // Load categories list once on mount
  useEffect(() => {
    loadCategories();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadAppointments();
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const clearFilters = () => {
    setFilters({
      status: '',
      category: '',
      date: '',
      search: ''
    });
  };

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

  return (
    <div className="space-y-6">
      {/* Search and Filter Panel */}
      <div className="bg-white border border-gray-200/60 p-4 rounded-sm shadow-executive flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Search form */}
        <form onSubmit={handleSearchSubmit} className="relative flex-grow max-w-md w-full">
          <input
            type="text"
            name="search"
            value={filters.search}
            onChange={handleFilterChange}
            placeholder="Search visitor, email, organization, ID..."
            className="w-full pl-9 pr-16 py-2 bg-slate-50 border border-gray-200 rounded-sm text-xs focus:outline-none focus:border-gold-500 transition-executive"
          />
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <button
            type="submit"
            className="absolute right-1.5 top-1.5 bg-navy-900 text-gold-500 hover:bg-navy-950 px-2.5 py-1 text-[10px] uppercase font-mono font-bold tracking-wider rounded-sm transition-executive"
          >
            Find
          </button>
        </form>

        {/* Action Selects */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-navy-900">
            <Filter className="h-3.5 w-3.5 text-gold-500" />
            <select
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              className="bg-white border border-gray-200 rounded-sm py-1.5 px-2 text-xs focus:outline-none focus:border-gold-500"
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
              <option value="RESCHEDULED">Rescheduled</option>
              <option value="COMPLETED">Completed</option>
              <option value="MISSED">Missed</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-navy-900">
            <select
              name="category"
              value={filters.category}
              onChange={handleFilterChange}
              className="bg-white border border-gray-200 rounded-sm py-1.5 px-2 text-xs focus:outline-none focus:border-gold-500"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-navy-900">
            <input
              type="date"
              name="date"
              value={filters.date}
              onChange={handleFilterChange}
              className="bg-white border border-gray-200 rounded-sm py-1 px-2 text-xs focus:outline-none focus:border-gold-500"
            />
          </div>

          <button
            onClick={clearFilters}
            className="p-1.5 hover:bg-slate-50 border border-gray-200 hover:border-gray-300 rounded-sm text-xs font-semibold text-gray-500 flex items-center gap-1"
            title="Clear all filters"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-sm">
          {error}
        </div>
      )}

      {/* Main Data Table */}
      <div className="bg-white border border-gray-200/60 rounded-sm shadow-executive overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-3">
            <Loader2 className="h-8 w-8 text-gold-500 animate-spin" />
            <span className="text-xs text-gray-500 font-mono uppercase tracking-widest">Querying Appointments Database...</span>
          </div>
        ) : appointments.length === 0 ? (
          <div className="text-center py-24 space-y-3">
            <p className="text-xs text-gray-400 font-mono uppercase tracking-widest">No matching records found.</p>
            <p className="text-xs text-gray-400 max-w-xs mx-auto">Try clearing search parameters or adjusting active filter selectors.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/50 border-b border-gray-200/50 text-gray-400 uppercase tracking-widest font-mono text-[9px]">
                  <th className="py-4 px-6 font-bold">Booking ID</th>
                  <th className="py-4 px-6 font-bold">Client / Visitor</th>
                  <th className="py-4 px-6 font-bold">Organization</th>
                  <th className="py-4 px-6 font-bold">Session Category</th>
                  <th className="py-4 px-6 font-bold">Scheduled Time</th>
                  <th className="py-4 px-6 font-bold">Status</th>
                  <th className="py-4 px-6 font-bold text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {appointments.map((item) => (
                  <tr key={item.id} className="group hover:bg-slate-50/40 transition-executive">
                    <td className="py-4 px-6 font-mono font-bold text-navy-900 select-all">
                      {item.booking_id}
                    </td>
                    <td className="py-4 px-6">
                      <div className="space-y-0.5">
                        <p className="font-bold text-navy-900">{item.visitor_name}</p>
                        <p className="text-[10px] text-gray-400 font-medium">{item.visitor_email}</p>
                        <p className="text-[10px] text-gray-400 font-medium">{item.visitor_phone}</p>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-slate-700 font-medium">
                      {item.visitor_organization || <span className="text-gray-300 italic">—</span>}
                    </td>
                    <td className="py-4 px-6 text-slate-600 font-medium">
                      {item.category_name}
                    </td>
                    <td className="py-4 px-6 text-slate-600 font-mono">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-gold-500" />
                          <span>
                            {item.status.toUpperCase() === 'PENDING'
                              ? formatDateOnly(item.preferred_date)
                              : (item.approved_date ? formatDateOnly(item.approved_date) : formatDateOnly(item.preferred_date))}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-gray-400 text-[10px]">
                          <Clock className="h-3 w-3" />
                          <span>
                            {item.status.toUpperCase() === 'PENDING'
                              ? item.preferred_time_slot
                              : (item.approved_time_slot || item.preferred_time_slot)}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(item.status)}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-center">
                      <Link
                        href={`/admin/appointments/${item.id}`}
                        className="inline-flex items-center justify-center p-1.5 border border-gray-150 hover:border-gold-500/40 bg-white hover:bg-slate-50 text-navy-900 hover:text-gold-600 rounded-sm transition-executive"
                        title="Manage Appointment details"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
