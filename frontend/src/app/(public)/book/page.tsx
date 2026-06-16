'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '../../../lib/api';
import { toDateKey } from '../../../lib/dates';
import { Calendar, Clock, User, Mail, Phone, Briefcase, MessageSquare, Clipboard, CheckCircle, ArrowRight, Loader2 } from 'lucide-react';

const STANDARD_TIME_SLOTS = [
  '09:00 - 09:45',
  '10:00 - 10:45',
  '11:00 - 11:45',
  '13:00 - 13:45',
  '14:00 - 14:45',
  '15:00 - 15:45',
  '16:00 - 16:45'
];

export default function BookAppointmentPage() {
  // Loading & Error States
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Configuration from Backend
  const [categories, setCategories] = useState<any[]>([]);
  const [blockedDates, setBlockedDates] = useState<any[]>([]);
  const [blockedSlots, setBlockedSlots] = useState<any[]>([]);

  // Form State
  const [formData, setFormData] = useState({
    visitor_name: '',
    visitor_email: '',
    visitor_phone: '',
    visitor_organization: '',
    category_id: '',
    preferred_date: '',
    preferred_time_slot: '',
    message: ''
  });

  // Success State
  const [successBooking, setSuccessBooking] = useState<any | null>(null);
  const [copied, setCopied] = useState(false);

  // Load Availability Config on Mount
  useEffect(() => {
    async function loadConfig() {
      try {
        setLoadingConfig(true);
        const data = await api.getAvailability();
        if (data.success) {
          setCategories(data.categories || []);
          setBlockedDates(data.blockedDates || []);
          setBlockedSlots(data.blockedTimeSlots || []);
        }
      } catch (err: any) {
        console.error('Failed to load availability configuration:', err);
        setError('Failed to connect to scheduling service. Please try again later.');
      } finally {
        setLoadingConfig(false);
      }
    }
    loadConfig();
  }, []);

  // Helper to check if a specific date is blocked
  const isDateBlocked = (dateStr: string) => {
    return blockedDates.some(bd => bd.date === dateStr);
  };

  // Helper to check if a specific time slot on a specific date is blocked
  const isSlotBlocked = (dateStr: string, slotStr: string) => {
    return blockedSlots.some(bs => bs.date === dateStr && bs.timeSlot === slotStr);
  };

  // Handle Input Changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
      // Reset time slot if date changes
      ...(name === 'preferred_date' ? { preferred_time_slot: '' } : {})
    }));
  };

  // Handle Submit Form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      // Basic validations
      if (!formData.category_id) throw new Error('Please select an appointment category.');
      if (!formData.preferred_date) throw new Error('Please select a preferred date.');
      if (!formData.preferred_time_slot) throw new Error('Please select a preferred time slot.');

      const payload = {
        ...formData,
        category_id: parseInt(formData.category_id),
        visitor_organization: formData.visitor_organization || null,
        message: formData.message || null
      };

      const response = await api.createBooking(payload);
      if (response.success) {
        setSuccessBooking(response.booking);
      }
    } catch (err: any) {
      setError(err?.message || 'An error occurred during submission.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyId = () => {
    if (successBooking) {
      navigator.clipboard.writeText(successBooking.booking_id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Get tomorrow's date for datepicker min value
  const getMinDateString = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return toDateKey(tomorrow);
  };

  // Show Success Screen
  if (successBooking) {
    return (
      <div className="flex-grow bg-slate-50 flex items-center justify-center py-20 px-4">
        <div className="max-w-md w-full bg-white border border-gray-200/80 rounded-sm shadow-xl p-8 text-center space-y-6">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-green-50 text-green-600 border border-green-200">
            <CheckCircle className="h-10 w-10" />
          </div>
          
          <div className="space-y-2">
            <h2 className="font-serif text-2xl font-bold text-navy-900">Booking Submitted</h2>
            <p className="text-sm text-gray-500">
              Your request has been received and is currently marked as <span className="font-semibold text-gold-600">PENDING</span> administrative review.
            </p>
          </div>

          {/* Booking ID box */}
          <div className="bg-navy-50 border border-gold-500/20 p-5 rounded-sm flex flex-col items-center justify-center space-y-3 relative group">
            <span className="text-[10px] uppercase font-mono tracking-widest text-gold-600 font-bold">Your Unique Booking ID</span>
            <span className="font-mono text-2xl font-bold tracking-widest text-navy-900">{successBooking.booking_id}</span>
            <button
              onClick={handleCopyId}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-navy-900 hover:text-gold-600 transition-executive pt-1"
            >
              <Clipboard className="h-3.5 w-3.5" />
              {copied ? 'Copied to Clipboard!' : 'Copy Booking ID'}
            </button>
          </div>

          <div className="text-xs text-gray-400 bg-slate-50 p-4 border border-gray-100 rounded-sm leading-relaxed text-left space-y-2">
            <p className="font-semibold text-navy-900">Important Notice:</p>
            <p>Please copy and save this Booking ID. You will need it to track your schedule status, review meeting details, or view rescheduling coordinates.</p>
            <p>A confirmation email containing this information has been dispatched to <span className="font-medium text-slate-700">{formData.visitor_email}</span>.</p>
          </div>

          <div className="pt-4 border-t border-gray-100">
            <Link
              href={`/track?bookingId=${successBooking.booking_id}`}
              className="w-full inline-flex items-center justify-center gap-2 bg-navy-900 hover:bg-navy-950 text-white font-bold text-xs uppercase tracking-widest py-3.5 rounded-sm transition-executive border border-gold-500/20"
            >
              Track Request Now
              <ArrowRight className="h-4.5 w-4.5 text-gold-500" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-grow bg-slate-50 py-16 px-4 md:py-24">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12">
        
        {/* Left Column: Guidelines */}
        <div className="lg:col-span-4 space-y-6">
          <div className="inline-flex items-center gap-2">
            <span className="w-8 h-[1px] bg-gold-500" />
            <span className="text-xs uppercase tracking-widest font-mono text-gold-600 font-bold">Scheduling Suite</span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-navy-900 tracking-wide">
            Reserve An Appointment
          </h1>
          <p className="text-gray-600 text-sm leading-relaxed">
            Please fill out the form in detail to request an advisory engagement, corporate consultation, or advisory board session.
          </p>

          <div className="space-y-4 pt-4 border-t border-gray-200">
            <div className="flex gap-3 text-sm">
              <div className="h-6 w-6 text-gold-500 flex-shrink-0 mt-0.5">📅</div>
              <div>
                <p className="font-semibold text-navy-900">discreet review</p>
                <p className="text-xs text-gray-500 mt-0.5">All booking submissions are audited and approved based on active corporate priority.</p>
              </div>
            </div>
            <div className="flex gap-3 text-sm">
              <div className="h-6 w-6 text-gold-500 flex-shrink-0 mt-0.5">✉️</div>
              <div>
                <p className="font-semibold text-navy-900">Email Tracking</p>
                <p className="text-xs text-gray-500 mt-0.5">No login credentials required. Track status and review rescheduling options using Booking ID + OTP email validation.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Booking Form */}
        <div className="lg:col-span-8 bg-white border border-gray-200/60 p-6 md:p-10 rounded-sm shadow-executive">
          {loadingConfig ? (
            <div className="flex flex-col items-center justify-center py-24 space-y-3">
              <Loader2 className="h-8 w-8 text-gold-500 animate-spin" />
              <span className="text-xs text-gray-500 font-mono uppercase tracking-widest">Loading calendar settings...</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-sm">
                  {error}
                </div>
              )}

              {/* Personal Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label htmlFor="visitor_name" className="text-xs font-bold uppercase tracking-wider text-navy-900 flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-gold-500" /> Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="visitor_name"
                    name="visitor_name"
                    required
                    value={formData.visitor_name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-gray-200 rounded-sm text-sm focus:outline-none focus:border-gold-500 transition-executive"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="visitor_email" className="text-xs font-bold uppercase tracking-wider text-navy-900 flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-gold-500" /> Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    id="visitor_email"
                    name="visitor_email"
                    required
                    value={formData.visitor_email}
                    onChange={handleChange}
                    placeholder="office@company.com"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-gray-200 rounded-sm text-sm focus:outline-none focus:border-gold-500 transition-executive"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label htmlFor="visitor_phone" className="text-xs font-bold uppercase tracking-wider text-navy-900 flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-gold-500" /> Phone Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    id="visitor_phone"
                    name="visitor_phone"
                    required
                    value={formData.visitor_phone}
                    onChange={handleChange}
                    placeholder="+1 (555) 000-0000"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-gray-200 rounded-sm text-sm focus:outline-none focus:border-gold-500 transition-executive"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="visitor_organization" className="text-xs font-bold uppercase tracking-wider text-navy-900 flex items-center gap-1.5">
                    <Briefcase className="h-3.5 w-3.5 text-gold-500" /> Organization / Company
                  </label>
                  <input
                    type="text"
                    id="visitor_organization"
                    name="visitor_organization"
                    value={formData.visitor_organization}
                    onChange={handleChange}
                    placeholder="E.g., Venture Partners LLC"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-gray-200 rounded-sm text-sm focus:outline-none focus:border-gold-500 transition-executive"
                  />
                </div>
              </div>

              {/* Category selector */}
              <div className="space-y-1.5">
                <label htmlFor="category_id" className="text-xs font-bold uppercase tracking-wider text-navy-900">
                  Appointment Category <span className="text-red-500">*</span>
                </label>
                <select
                  id="category_id"
                  name="category_id"
                  required
                  value={formData.category_id}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-gray-200 rounded-sm text-sm focus:outline-none focus:border-gold-500 transition-executive appearance-none"
                >
                  <option value="">Select category...</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name} ({cat.duration_minutes} mins)
                    </option>
                  ))}
                </select>
              </div>

              {/* Datepicker Selection */}
              <div className="space-y-1.5">
                <label htmlFor="preferred_date" className="text-xs font-bold uppercase tracking-wider text-navy-900 flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-gold-500" /> Preferred Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  id="preferred_date"
                  name="preferred_date"
                  required
                  min={getMinDateString()}
                  value={formData.preferred_date}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-gray-200 rounded-sm text-sm focus:outline-none focus:border-gold-500 transition-executive"
                />
                {formData.preferred_date && isDateBlocked(formData.preferred_date) && (
                  <p className="text-xs text-red-600 font-semibold mt-1">This entire date is currently blocked/unavailable.</p>
                )}
              </div>

              {/* Preferred Time Slot Grid */}
              {formData.preferred_date && !isDateBlocked(formData.preferred_date) && (
                <div className="space-y-2 border-t border-gray-100 pt-4">
                  <label className="text-xs font-bold uppercase tracking-wider text-navy-900 flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-gold-500" /> Preferred Time Slot <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {STANDARD_TIME_SLOTS.map((slot) => {
                      const blocked = isSlotBlocked(formData.preferred_date, slot);
                      const selected = formData.preferred_time_slot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={blocked}
                          onClick={() => setFormData(prev => ({ ...prev, preferred_time_slot: slot }))}
                          className={`py-2 px-3 border rounded-sm text-xs font-mono transition-executive text-center flex items-center justify-center ${
                            blocked
                              ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed line-through'
                              : selected
                              ? 'bg-navy-900 border-navy-900 text-gold-500 font-bold'
                              : 'bg-white border-gray-200 hover:border-gold-500 text-navy-900'
                          }`}
                        >
                          {slot.split(' - ')[0]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Message / Details */}
              <div className="space-y-1.5">
                <label htmlFor="message" className="text-xs font-bold uppercase tracking-wider text-navy-900 flex items-center gap-1.5">
                  <MessageSquare className="h-3.5 w-3.5 text-gold-500" /> Purpose of Visit
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Detail the agenda, business topics, or strategic board representation scope of the requested meeting..."
                  className="w-full px-4 py-2.5 bg-slate-50 border border-gray-200 rounded-sm text-sm focus:outline-none focus:border-gold-500 transition-executive resize-none"
                />
              </div>

              {/* Action Button */}
              <div className="pt-4 border-t border-gray-100">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-gold-500 to-gold-600 hover:from-gold-600 hover:to-gold-700 text-navy-900 font-bold text-xs uppercase tracking-widest py-4 rounded-sm border border-gold-200/10 shadow-lg shadow-gold-500/5 transition-executive"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4.5 w-4.5 animate-spin" /> Submitting Request...
                    </>
                  ) : (
                    <>Submit Booking Request</>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>

      </div>
    </div>
  );
}
