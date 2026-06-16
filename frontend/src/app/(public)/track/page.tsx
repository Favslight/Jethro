'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { api } from '../../../lib/api';
import { formatDateOnly } from '../../../lib/dates';
import { Search, Mail, ShieldCheck, Calendar, Clock, Loader2, ArrowLeft, RefreshCw, AlertCircle } from 'lucide-react';

function TrackContent() {
  const searchParams = useSearchParams();
  const queryBookingId = searchParams.get('bookingId') || '';

  // App States
  const [bookingId, setBookingId] = useState(queryBookingId);
  const [otpCode, setOtpCode] = useState('');
  const [step, setStep] = useState(1); // 1 = Enter ID, 2 = Enter OTP, 3 = Show Details
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // Results State
  const [appointment, setAppointment] = useState<any | null>(null);

  // Sync Booking ID from query params on mount/change
  useEffect(() => {
    if (queryBookingId) {
      setBookingId(queryBookingId);
    }
  }, [queryBookingId]);

  // Handle Requesting OTP
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      if (!bookingId.trim()) throw new Error('Please enter a valid Booking ID.');
      
      const res = await api.sendTrackingOtp(bookingId.trim().toUpperCase());
      if (res.success) {
        setMessage(res.message);
        setStep(2);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to dispatch verification code.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Verifying OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      if (otpCode.trim().length !== 6) throw new Error('Verification code must be exactly 6 digits.');

      const res = await api.verifyTrackingOtp(bookingId.trim().toUpperCase(), otpCode.trim());
      if (res.success) {
        setAppointment(res.appointment);
        setStep(3);
      }
    } catch (err: any) {
      setError(err?.message || 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setBookingId('');
    setOtpCode('');
    setAppointment(null);
    setError(null);
    setMessage(null);
    setStep(1);
    // Clear tokens
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('tracker_token');
      sessionStorage.removeItem('active_booking_id');
    }
  };

  const getStatusBadgeClass = (status: string) => {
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
    <div className="flex-grow bg-slate-50 py-16 px-4 md:py-24 flex items-center justify-center">
      <div className="max-w-xl w-full">
        {/* Step 1: Input Booking ID */}
        {step === 1 && (
          <div className="bg-white border border-gray-200/60 p-8 rounded-sm shadow-executive space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-2">
                <span className="w-6 h-[1px] bg-gold-500" />
                <span className="text-[10px] uppercase tracking-widest font-mono text-gold-600 font-bold">Secure Portal</span>
              </div>
              <h2 className="font-serif text-2xl font-bold text-navy-900">Track Appointment Status</h2>
              <p className="text-xs text-gray-500 leading-relaxed max-w-sm mx-auto">
                Enter your unique Booking ID. We will dispatch a 6-digit OTP code to the registered email address to verify your identity.
              </p>
            </div>

            <form onSubmit={handleSendOtp} className="space-y-4">
              {error && (
                <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-sm flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="bookingId" className="text-xs font-bold uppercase tracking-wider text-navy-900">
                  Booking ID
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400 font-mono text-sm">
                    JMD-
                  </span>
                  <input
                    type="text"
                    id="bookingId"
                    value={bookingId.toUpperCase().replace('JMD-', '')}
                    onChange={(e) => setBookingId(e.target.value)}
                    placeholder="XXXX-XXXX"
                    required
                    className="w-full pl-14 pr-4 py-3 bg-slate-50 border border-gray-200 rounded-sm text-sm font-mono tracking-wider focus:outline-none focus:border-gold-500 uppercase transition-executive"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 bg-navy-900 hover:bg-navy-950 text-white font-bold text-xs uppercase tracking-widest py-3.5 rounded-sm border border-gold-500/20 transition-executive"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4.5 w-4.5 animate-spin" /> Fetching details...
                  </>
                ) : (
                  <>
                    <Mail className="h-4 w-4 text-gold-500" /> Request Verification Code
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* Step 2: Input OTP */}
        {step === 2 && (
          <div className="bg-white border border-gray-200/60 p-8 rounded-sm shadow-executive space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-navy-50 text-gold-600 border border-gold-500/20 mb-2">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h2 className="font-serif text-2xl font-bold text-navy-900">Verify Identity</h2>
              <p className="text-xs text-gray-500 leading-relaxed max-w-sm mx-auto">
                A 6-digit code has been sent to your email. Enter it below to unlock status coordinates.
              </p>
            </div>

            <form onSubmit={handleVerifyOtp} className="space-y-4">
              {error && (
                <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-sm flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  <span>{error}</span>
                </div>
              )}

              {message && (
                <div className="p-4 bg-green-50 border border-green-200 text-green-700 text-xs rounded-sm">
                  {message}
                </div>
              )}

              <div className="space-y-1.5 text-center">
                <label htmlFor="otpCode" className="text-xs font-bold uppercase tracking-wider text-navy-900">
                  Verification Code
                </label>
                <input
                  type="text"
                  id="otpCode"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter 6-digit OTP"
                  maxLength={6}
                  required
                  className="w-full text-center px-4 py-3 bg-slate-50 border border-gray-200 rounded-sm text-lg font-mono tracking-[8px] focus:outline-none focus:border-gold-500 transition-executive"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-1/3 inline-flex items-center justify-center gap-1.5 border border-gray-200 hover:border-gray-300 text-navy-900 text-xs uppercase tracking-wider font-bold py-3.5 rounded-sm transition-executive"
                >
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-2/3 inline-flex items-center justify-center gap-2 bg-navy-900 hover:bg-navy-950 text-white font-bold text-xs uppercase tracking-widest py-3.5 rounded-sm border border-gold-500/20 transition-executive"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4.5 w-4.5 animate-spin" /> Verifying...
                    </>
                  ) : (
                    <>Verify Code</>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Step 3: Show Details */}
        {step === 3 && appointment && (
          <div className="bg-white border border-gray-200/60 p-8 rounded-sm shadow-executive space-y-6">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div>
                <span className="text-[10px] font-mono tracking-widest text-gold-600 font-bold uppercase">Appointment Status</span>
                <h2 className="font-mono text-xl font-bold text-navy-900 mt-1">{appointment.booking_id}</h2>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadgeClass(appointment.status)}`}>
                {appointment.status}
              </span>
            </div>

            {/* Core details */}
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-3 gap-2 py-2 border-b border-slate-50">
                <span className="text-gray-400 font-medium">Visitor</span>
                <span className="col-span-2 text-navy-900 font-semibold">{appointment.visitor_name}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 py-2 border-b border-slate-50">
                <span className="text-gray-400 font-medium">Category</span>
                <span className="col-span-2 text-navy-900 font-semibold">{appointment.category_name}</span>
              </div>

              {/* Status Specific Outputs */}
              {appointment.status.toUpperCase() === 'PENDING' && (
                <div className="space-y-3 p-4 bg-amber-50/50 border border-amber-200/50 rounded-sm">
                  <p className="text-xs text-amber-800 leading-relaxed">
                    Your request is in queue. Jethro's executive staff will review the requested date and time details. You will receive an email once approved or rescheduled.
                  </p>
                  <div className="space-y-1 text-xs font-mono text-amber-700">
                    <p className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> Preferred Date: {formatDateOnly(appointment.preferred_date)}</p>
                    <p className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> Preferred Slot: {appointment.preferred_time_slot}</p>
                  </div>
                </div>
              )}

              {(appointment.status.toUpperCase() === 'APPROVED' || appointment.status.toUpperCase() === 'COMPLETED') && (
                <div className="space-y-3 p-4 bg-green-50/50 border border-green-200/50 rounded-sm">
                  <p className="text-xs text-green-800 leading-relaxed font-semibold">
                    Your meeting has been confirmed. Please find coordinates below:
                  </p>
                  <div className="space-y-1 text-xs font-mono text-green-700">
                    <p className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> Confirmed Date: {appointment.approved_date ? formatDateOnly(appointment.approved_date) : formatDateOnly(appointment.preferred_date)}</p>
                    <p className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> Confirmed Slot: {appointment.approved_time_slot || appointment.preferred_time_slot}</p>
                  </div>
                </div>
              )}

              {appointment.status.toUpperCase() === 'RESCHEDULED' && (
                <div className="space-y-3 p-4 bg-blue-50/50 border border-blue-200/50 rounded-sm">
                  <p className="text-xs text-blue-800 leading-relaxed">
                    The administrative desk has rescheduled your slot. Please note the updated details below:
                  </p>
                  <div className="space-y-1 text-xs font-mono text-blue-700">
                    <p className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> New Scheduled Date: {formatDateOnly(appointment.approved_date)}</p>
                    <p className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> New Scheduled Slot: {appointment.approved_time_slot}</p>
                  </div>
                </div>
              )}

              {appointment.status.toUpperCase() === 'REJECTED' && (
                <div className="space-y-3 p-4 bg-rose-50/50 border border-rose-200/50 rounded-sm">
                  <p className="text-xs text-rose-800 leading-relaxed">
                    Unfortunately, your scheduling request could not be approved due to scheduling conflicts.
                  </p>
                  <div className="text-xs text-rose-900 border-t border-rose-200/30 pt-2.5">
                    <span className="font-semibold">Reason for Declining:</span>
                    <p className="italic mt-1">"{appointment.rejection_reason || 'No specific reason provided.'}"</p>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-4">
              <button
                onClick={handleReset}
                className="w-full inline-flex items-center justify-center gap-2 border border-gray-200 hover:border-gray-300 text-navy-900 font-bold text-xs uppercase tracking-widest py-3.5 rounded-sm transition-executive"
              >
                <RefreshCw className="h-4 w-4" /> Check Another ID
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TrackAppointmentPage() {
  return (
    <Suspense fallback={
      <div className="flex-grow bg-slate-50 flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 text-gold-500 animate-spin" />
      </div>
    }>
      <TrackContent />
    </Suspense>
  );
}
