'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '../../../../lib/api';
import { formatDateOnly, toDateKey } from '../../../../lib/dates';
import { 
  ArrowLeft, Calendar, Clock, User, Mail, Phone, Briefcase, MessageSquare, 
  CheckCircle, XCircle, RefreshCw, AlertTriangle, Loader2, Clipboard, Trash, History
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

export default function AdminAppointmentDetailPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();

  // Data States
  const [appointment, setAppointment] = useState<any | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Reschedule Form State
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleSlot, setRescheduleSlot] = useState('');
  const [blockedDates, setBlockedDates] = useState<any[]>([]);
  const [blockedSlots, setBlockedSlots] = useState<any[]>([]);

  // Rejection Form State
  const [rejectReason, setRejectReason] = useState('');

  // Tab State for right panel
  const [activeTab, setActiveTab] = useState<'approve' | 'reschedule' | 'reject' | 'status'>('approve');

  const loadAppointmentDetails = async () => {
    try {
      setLoading(true);
      const res = await api.getAdminAppointmentDetail(id);
      if (res.success) {
        setAppointment(res.appointment);
        setHistory(res.history || []);
      }
    } catch (err: any) {
      console.error('Failed to load appointment details:', err);
      setError(err?.message || 'Failed to load appointment details.');
    } finally {
      setLoading(false);
    }
  };

  const loadAvailabilityConfig = async () => {
    try {
      const res = await api.getAvailability();
      if (res.success) {
        setBlockedDates(res.blockedDates || []);
        setBlockedSlots(res.blockedTimeSlots || []);
      }
    } catch (err) {
      console.error('Failed to load availability blocks:', err);
    }
  };

  useEffect(() => {
    if (id) {
      loadAppointmentDetails();
      loadAvailabilityConfig();
    }
  }, [id]);

  useEffect(() => {
    if (activeTab !== 'reschedule' || !appointment) return;

    setRescheduleDate(formatDateOnly(appointment.approved_date || appointment.preferred_date));
    setRescheduleSlot(appointment.approved_time_slot || appointment.preferred_time_slot || '');
  }, [activeTab, appointment]);

  // Actions handlers
  const handleApprove = async () => {
    setActionLoading(true);
    setError(null);
    setNotice(null);
    try {
      const res = await api.approveAppointment(id);
      if (res.success) {
        await loadAppointmentDetails();
        setNotice('Appointment approved and visitor notification queued.');
        setActiveTab('status');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to approve appointment.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectReason.trim()) return;
    setActionLoading(true);
    setError(null);
    setNotice(null);
    try {
      const res = await api.rejectAppointment(id, rejectReason.trim());
      if (res.success) {
        await loadAppointmentDetails();
        setRejectReason('');
        setNotice('Appointment rejected and visitor notification queued.');
        setActiveTab('status');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to reject appointment.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleDate || !rescheduleSlot) return;
    setActionLoading(true);
    setError(null);
    setNotice(null);
    try {
      const res = await api.rescheduleAppointment(id, rescheduleDate, rescheduleSlot);
      if (res.success) {
        await loadAppointmentDetails();
        setRescheduleDate('');
        setRescheduleSlot('');
        setNotice('Appointment rescheduled and visitor notification queued.');
        setActiveTab('status');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to reschedule appointment.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleComplete = async () => {
    setActionLoading(true);
    setError(null);
    setNotice(null);
    try {
      const res = await api.markCompleted(id);
      if (res.success) {
        await loadAppointmentDetails();
        setNotice('Appointment marked as completed.');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to complete appointment.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleMiss = async () => {
    setActionLoading(true);
    setError(null);
    setNotice(null);
    try {
      const res = await api.markMissed(id);
      if (res.success) {
        await loadAppointmentDetails();
        setNotice('Appointment marked as missed.');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to mark appointment missed.');
    } finally {
      setActionLoading(false);
    }
  };

  // Helper check for blocked schedules
  const isDateBlocked = (dateStr: string) => blockedDates.some(bd => bd.date === dateStr);
  const isSlotBlocked = (dateStr: string, slotStr: string) => blockedSlots.some(bs => bs.date === dateStr && bs.timeSlot === slotStr);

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

  // Get tomorrow's date for datepicker min value
  const getMinDateString = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return toDateKey(tomorrow);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-3">
        <Loader2 className="h-8 w-8 text-gold-500 animate-spin" />
        <span className="text-xs text-gray-500 font-mono uppercase tracking-widest">Retrieving Client Records...</span>
      </div>
    );
  }

  if (!appointment) {
    return (
      <div className="text-center py-24 space-y-4">
        <AlertTriangle className="h-12 w-12 text-rose-500 mx-auto" />
        <p className="text-sm text-gray-500">The requested appointment record could not be found.</p>
        <button onClick={() => router.push('/admin/appointments')} className="text-xs font-semibold text-gold-600 hover:underline">
          Back to list
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back to list */}
      <div>
        <button
          onClick={() => router.push('/admin/appointments')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-navy-900 transition-executive"
        >
          <ArrowLeft className="h-4 w-4 text-gold-500" /> Back to Appointments
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-sm">
          {error}
        </div>
      )}

      {notice && (
        <div className="p-4 bg-green-50 border border-green-200 text-green-700 text-xs font-semibold rounded-sm">
          {notice}
        </div>
      )}

      {/* Main split grid layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Bio Details, Message & History */}
        <div className="lg:col-span-7 space-y-8">
          {/* Visitor Card */}
          <div className="bg-white border border-gray-200/60 p-6 rounded-sm shadow-executive space-y-4">
            <div className="flex justify-between items-start border-b border-gray-100 pb-3">
              <div>
                <span className="text-[9px] font-mono tracking-widest text-gold-600 font-bold uppercase">Visitor Profile</span>
                <h3 className="font-serif font-bold text-navy-900 text-lg mt-1">{appointment.visitor_name}</h3>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(appointment.status)}`}>
                {appointment.status}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="flex items-center gap-2 text-slate-600">
                <Mail className="h-4 w-4 text-gold-500" />
                <span>{appointment.visitor_email}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Phone className="h-4 w-4 text-gold-500" />
                <span>{appointment.visitor_phone}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Briefcase className="h-4 w-4 text-gold-500" />
                <span>{appointment.visitor_organization || 'Independent/Private'}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <span className="font-mono text-gold-600 font-bold">ID:</span>
                <span className="font-mono font-semibold text-navy-900">{appointment.booking_id}</span>
              </div>
            </div>
          </div>

          {/* Appointment request coordinates */}
          <div className="bg-white border border-gray-200/60 p-6 rounded-sm shadow-executive space-y-4">
            <h4 className="font-serif font-bold text-navy-900 text-sm border-b border-gray-100 pb-2">Requested Session Details</h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono text-slate-600">
              <div className="p-3 bg-slate-50 border border-slate-100 rounded-sm">
                <span className="text-[9px] uppercase text-gray-400 font-bold">Category</span>
                <p className="font-sans font-bold text-navy-900 mt-1">{appointment.category_name}</p>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-100 rounded-sm">
                <span className="text-[9px] uppercase text-gray-400 font-bold">Preferred Time</span>
                <p className="text-navy-900 mt-1">{formatDateOnly(appointment.preferred_date)} @ {appointment.preferred_time_slot.split(' - ')[0]}</p>
              </div>

              {/* Approval status info */}
              {(appointment.approved_date || appointment.approved_time_slot) && (
                <div className="p-3 bg-green-50/20 border border-green-100 rounded-sm sm:col-span-2">
                  <span className="text-[9px] uppercase text-green-600 font-bold">Approved Coordinates</span>
                  <p className="text-green-800 font-bold mt-1">
                    {appointment.approved_date ? formatDateOnly(appointment.approved_date) : formatDateOnly(appointment.preferred_date)} @ {appointment.approved_time_slot || appointment.preferred_time_slot}
                  </p>
                </div>
              )}

              {appointment.status.toUpperCase() === 'REJECTED' && appointment.rejection_reason && (
                <div className="p-3 bg-rose-50/20 border border-rose-100 rounded-sm sm:col-span-2">
                  <span className="text-[9px] uppercase text-rose-600 font-bold">Reason for Rejection</span>
                  <p className="text-rose-800 font-sans italic mt-1">"{appointment.rejection_reason}"</p>
                </div>
              )}
            </div>

            {/* Purpose/Message */}
            <div className="space-y-1.5 pt-2">
              <h5 className="text-[10px] uppercase font-mono tracking-widest text-gray-400 font-bold">Purpose of Meeting</h5>
              <div className="p-4 bg-slate-50 border border-slate-100 rounded-sm text-xs text-slate-650 leading-relaxed max-h-48 overflow-y-auto font-sans">
                {appointment.message || <span className="text-gray-300 italic">No request details provided.</span>}
              </div>
            </div>
          </div>

          {/* Visitor History */}
          <div className="bg-white border border-gray-200/60 p-6 rounded-sm shadow-executive space-y-4">
            <h4 className="font-serif font-bold text-navy-900 text-sm border-b border-gray-100 pb-2 flex items-center gap-2">
              <History className="h-4.5 w-4.5 text-gold-500" /> Visitor Engagement History
            </h4>

            {history.length === 0 ? (
              <p className="text-xs text-gray-400 italic font-mono">No previous engagement records with this email address.</p>
            ) : (
              <div className="space-y-3.5 max-h-56 overflow-y-auto">
                {history.map((record) => (
                  <div key={record.id} className="flex items-center justify-between text-xs p-3 border border-slate-100 rounded-sm hover:bg-slate-50">
                    <div>
                      <span className="font-mono font-bold text-navy-900">{record.booking_id}</span>
                      <p className="text-gray-500 font-mono text-[10px] mt-0.5">{formatDateOnly(record.preferred_date)}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${getStatusBadge(record.status)}`}>
                      {record.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Admin Actions Console */}
        <div className="lg:col-span-5 bg-white border border-gray-200/60 rounded-sm shadow-executive overflow-hidden flex flex-col justify-between">
          
          {/* Action Tabs */}
          <div>
            <div className="flex bg-slate-50 border-b border-gray-200 text-xs text-gray-500 font-semibold uppercase tracking-wider font-mono">
              <button
                onClick={() => setActiveTab('approve')}
                className={`w-1/4 py-3 text-center border-r border-gray-200 ${activeTab === 'approve' ? 'bg-white text-navy-900 font-bold border-t-2 border-t-gold-500' : 'hover:bg-gray-100'}`}
              >
                Approve
              </button>
              <button
                onClick={() => setActiveTab('reschedule')}
                className={`w-1/4 py-3 text-center border-r border-gray-200 ${activeTab === 'reschedule' ? 'bg-white text-navy-900 font-bold border-t-2 border-t-gold-500' : 'hover:bg-gray-100'}`}
              >
                Reschedule
              </button>
              <button
                onClick={() => setActiveTab('reject')}
                className={`w-1/4 py-3 text-center border-r border-gray-200 ${activeTab === 'reject' ? 'bg-white text-navy-900 font-bold border-t-2 border-t-gold-500' : 'hover:bg-gray-100'}`}
              >
                Reject
              </button>
              <button
                onClick={() => setActiveTab('status')}
                className={`w-1/4 py-3 text-center ${activeTab === 'status' ? 'bg-white text-navy-900 font-bold border-t-2 border-t-gold-500' : 'hover:bg-gray-100'}`}
              >
                Status
              </button>
            </div>

            <div className="p-6">
              {/* Tab 1: Approval */}
              {activeTab === 'approve' && (
                <div className="space-y-4">
                  <h5 className="font-serif font-bold text-navy-900 text-sm">Approve Request</h5>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Confirming this appointment sets its status to <span className="font-semibold text-green-700">APPROVED</span> and seals the date/time slot coordinates. The visitor will be notified via email.
                  </p>
                  
                  <div className="p-4 bg-slate-50 border border-slate-100 rounded-sm font-mono text-xs space-y-1 text-slate-700">
                    <p><span className="font-bold text-navy-900">Requested Date:</span> {formatDateOnly(appointment.preferred_date)}</p>
                    <p><span className="font-bold text-navy-900">Requested Slot:</span> {appointment.preferred_time_slot}</p>
                  </div>

                  <button
                    onClick={handleApprove}
                    disabled={actionLoading || appointment.status === 'APPROVED'}
                    className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-gold-500 to-gold-600 hover:from-gold-600 hover:to-gold-700 text-navy-900 font-bold text-xs uppercase tracking-widest py-3 rounded-sm border border-gold-200/10 transition-executive disabled:bg-gray-100 disabled:text-gray-400 disabled:border-transparent disabled:cursor-not-allowed"
                  >
                    {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Confirm Appointment'}
                  </button>
                </div>
              )}

              {/* Tab 2: Reschedule */}
              {activeTab === 'reschedule' && (
                <form onSubmit={handleReschedule} className="space-y-4">
                  <h5 className="font-serif font-bold text-navy-900 text-sm">Reschedule Request</h5>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Move this meeting request to a different date and time. Setting this puts status to <span className="font-semibold text-blue-700">RESCHEDULED</span>.
                  </p>

                  <div className="space-y-3 text-xs">
                    <div className="space-y-1">
                      <label className="font-bold uppercase tracking-wider text-navy-900">New Date</label>
                      <input
                        type="date"
                        required
                        min={getMinDateString()}
                        value={rescheduleDate}
                        onChange={(e) => setRescheduleDate(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-gray-200 rounded-sm focus:outline-none focus:border-gold-500"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-bold uppercase tracking-wider text-navy-900">New Time</label>
                      <div className="grid grid-cols-2 gap-2">
                        {STANDARD_TIME_SLOTS.map((slot) => {
                          const blocked = !rescheduleDate || isDateBlocked(rescheduleDate) || isSlotBlocked(rescheduleDate, slot);
                          const selected = rescheduleSlot === slot;
                          return (
                            <button
                              key={slot}
                              type="button"
                              disabled={blocked}
                              onClick={() => setRescheduleSlot(slot)}
                              className={`py-2 px-2 border rounded-sm text-[10px] font-mono text-center transition-executive ${
                                blocked
                                  ? 'bg-gray-150 border-gray-200 text-gray-400 line-through cursor-not-allowed'
                                  : selected
                                  ? 'bg-navy-900 border-navy-900 text-gold-500 font-bold'
                                  : 'bg-white border-gray-200 text-navy-900 hover:border-gold-500'
                              }`}
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                      {!rescheduleDate && (
                        <p className="text-[10px] text-gray-400">Choose a date to view its available times.</p>
                      )}
                      {rescheduleDate && isDateBlocked(rescheduleDate) && (
                        <p className="text-[10px] font-semibold text-rose-600">This date is unavailable. Choose another date to select a time.</p>
                      )}
                    </div>

                    {rescheduleDate && rescheduleSlot && !isDateBlocked(rescheduleDate) && !isSlotBlocked(rescheduleDate, rescheduleSlot) && (
                      <div className="flex items-center gap-2 rounded-sm border border-blue-100 bg-blue-50/50 p-3 text-blue-800">
                        <Clock className="h-4 w-4 shrink-0" />
                        <p><span className="font-bold">New schedule:</span> {formatDateOnly(rescheduleDate)} at {rescheduleSlot}</p>
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={actionLoading || !rescheduleDate || !rescheduleSlot || isDateBlocked(rescheduleDate) || isSlotBlocked(rescheduleDate, rescheduleSlot)}
                    className="w-full inline-flex items-center justify-center gap-2 bg-navy-900 hover:bg-navy-950 text-white font-bold text-xs uppercase tracking-widest py-3 rounded-sm border border-gold-500/25 transition-executive disabled:bg-gray-100 disabled:text-gray-400 disabled:border-transparent"
                  >
                    {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Reschedule & Notify'}
                  </button>
                </form>
              )}

              {/* Tab 3: Rejection */}
              {activeTab === 'reject' && (
                <form onSubmit={handleReject} className="space-y-4">
                  <h5 className="font-serif font-bold text-navy-900 text-sm">Reject Appointment</h5>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Set appointment status to <span className="font-semibold text-rose-700">REJECTED</span>. You must state a valid reason which will be emailed to the visitor.
                  </p>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-navy-900">Rejection Reason</label>
                    <textarea
                      rows={3}
                      required
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="E.g., Scheduling conflict due to travel commitments. Please propose a date next week."
                      className="w-full px-3 py-2 bg-slate-50 border border-gray-200 rounded-sm text-xs focus:outline-none focus:border-gold-500 resize-none font-sans"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={actionLoading || !rejectReason.trim() || appointment.status === 'REJECTED'}
                    className="w-full inline-flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs uppercase tracking-widest py-3 rounded-sm transition-executive disabled:bg-gray-150 disabled:text-gray-400"
                  >
                    {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Reject Request'}
                  </button>
                </form>
              )}

              {/* Tab 4: Other Status updates (Complete/Missed) */}
              {activeTab === 'status' && (
                <div className="space-y-4">
                  <h5 className="font-serif font-bold text-navy-900 text-sm">Session Audits</h5>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Audit final outcomes for approved coordinates. You can mark this appointment completed or tag it missed if they did not attend.
                  </p>

                  <div className="flex flex-col gap-2.5 pt-2">
                    <button
                      onClick={handleComplete}
                      disabled={actionLoading || appointment.status === 'COMPLETED' || appointment.status === 'PENDING'}
                      className="w-full inline-flex items-center justify-center gap-2 bg-green-50 hover:bg-green-100 text-green-700 font-bold text-xs uppercase tracking-wider py-3 rounded-sm border border-green-200/50 transition-executive disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <CheckCircle className="h-4 w-4" /> Mark Completed
                    </button>
                    <button
                      onClick={handleMiss}
                      disabled={actionLoading || appointment.status === 'MISSED' || appointment.status === 'PENDING'}
                      className="w-full inline-flex items-center justify-center gap-2 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs uppercase tracking-wider py-3 rounded-sm border border-purple-200/50 transition-executive disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <AlertTriangle className="h-4 w-4" /> Mark As Missed
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Action Footer Audit Status */}
          <div className="bg-slate-50 border-t border-gray-150 p-4 font-mono text-[9px] text-gray-400 flex items-center justify-between">
            <span>Last Updated: {new Date(appointment.updated_at).toLocaleString()}</span>
            <span>Ref: {appointment.id.split('-')[0]}</span>
          </div>

        </div>

      </div>
    </div>
  );
}
