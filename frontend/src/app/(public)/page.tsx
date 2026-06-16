'use client';

import React from 'react';
import Link from 'next/link';
import HeroSlider from '../../components/HeroSlider';
import {
  ArrowRight,
  Award,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Clock,
  Compass,
  FileText,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react';

const categories = [
  {
    name: 'Initial Consultation',
    duration: '45 Minutes',
    desc: 'For exploratory discussions, project fit, and advisory scope.',
    icon: Compass,
  },
  {
    name: 'Strategy Advisory',
    duration: '60 Minutes',
    desc: 'For operational strategy, governance reviews, and decision support.',
    icon: Award,
  },
  {
    name: 'Business Inquiry',
    duration: '30 Minutes',
    desc: 'For focused introductions, formal requests, and brief coordination.',
    icon: FileText,
  },
  {
    name: 'Advisory Board',
    duration: '90 Minutes',
    desc: 'For structured board commitments and executive-level engagements.',
    icon: BriefcaseBusiness,
  },
];

const principles = [
  'Private request review',
  'OTP-protected tracking',
  'Clear status updates',
  'Structured time allocation',
];

export default function LandingPage() {
  return (
    <div className="flex-grow bg-[#f7f9f8] font-sans text-navy-900">
      <HeroSlider />

      <section className="relative overflow-hidden py-20 md:py-28">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-500/40 to-transparent" />
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <div className="sticky top-28 space-y-5">
              <span className="inline-flex rounded-full bg-gold-50 px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-gold-700">
                Executive Office
              </span>
              <h2 className="font-serif text-3xl font-bold leading-tight text-navy-950 md:text-5xl">
                A refined appointment flow for high-value conversations.
              </h2>
              <p className="max-w-xl text-sm leading-7 text-navy-500 md:text-base">
                The booking experience is designed for discreet executive access: request the right meeting format, wait for review, and keep your status visible through secure verification.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-sm border border-navy-100 bg-white/80 p-5 shadow-executive backdrop-blur-md md:p-8">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {principles.map((item) => (
                  <div
                    key={item}
                    className="flex min-h-24 items-start gap-3 rounded-sm border border-navy-100 bg-gradient-to-br from-white to-gold-50/50 p-5"
                  >
                    <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-gold-600" />
                    <div>
                      <h3 className="font-serif text-base font-bold text-navy-950">{item}</h3>
                      <p className="mt-1 text-xs leading-5 text-navy-500">
                        Built to keep the process orderly, legible, and appropriate for executive scheduling.
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-sm bg-[linear-gradient(135deg,#10231f_0%,#203b34_54%,#2f9a86_100%)] p-6 text-white md:p-8">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                  <div>
                    <p className="font-serif text-3xl font-bold">4</p>
                    <p className="mt-1 text-xs uppercase tracking-widest text-white/65">Session Formats</p>
                  </div>
                  <div>
                    <p className="font-serif text-3xl font-bold">OTP</p>
                    <p className="mt-1 text-xs uppercase tracking-widest text-white/65">Secure Tracking</p>
                  </div>
                  <div>
                    <p className="font-serif text-3xl font-bold">24h</p>
                    <p className="mt-1 text-xs uppercase tracking-widest text-white/65">Admin Session</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-14 max-w-3xl text-center">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.25em] text-gold-700">
              Appointment Categories
            </span>
            <h2 className="mt-4 font-serif text-3xl font-bold text-navy-950 md:text-5xl">
              Choose the format that fits the conversation.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-navy-500">
              Each appointment type is structured to help the office understand urgency, scope, and the right time allocation before approval.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {categories.map((cat) => {
              const Icon = cat.icon;
              return (
                <article
                  key={cat.name}
                  className="group flex min-h-72 flex-col justify-between rounded-sm border border-navy-100 bg-[#fbfcfb] p-6 transition-executive hover:-translate-y-1 hover:border-gold-500/50 hover:bg-gradient-to-br hover:from-white hover:to-gold-50"
                >
                  <div>
                    <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-sm bg-navy-900 text-white transition-executive group-hover:bg-gold-600">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-serif text-lg font-bold text-navy-950">{cat.name}</h3>
                    <p className="mt-3 text-sm leading-6 text-navy-500">{cat.desc}</p>
                  </div>
                  <div className="mt-8 flex items-center gap-2 border-t border-navy-100 pt-4 font-mono text-xs font-bold uppercase tracking-widest text-gold-700">
                    <Clock className="h-4 w-4" />
                    {cat.duration}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-navy-950 py-20 text-white md:py-28">
        <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(47,154,134,0.32),transparent_44%),radial-gradient(circle_at_82%_14%,rgba(255,255,255,0.12),transparent_32%)]" />
        <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.25em] text-gold-100">
              Office Coordination
            </span>
            <h2 className="mt-4 font-serif text-3xl font-bold leading-tight md:text-5xl">
              Ready when the request needs a formal channel.
            </h2>
          </div>

          <div className="lg:col-span-7">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <div className="rounded-sm border border-white/10 bg-white/8 p-5 backdrop-blur-md">
                <MapPin className="h-5 w-5 text-gold-100" />
                <p className="mt-4 text-sm font-semibold">Office Location</p>
                <p className="mt-2 text-xs leading-5 text-white/62">Executive Suites, Level 12, Financial Center, NY</p>
              </div>
              <div className="rounded-sm border border-white/10 bg-white/8 p-5 backdrop-blur-md">
                <Phone className="h-5 w-5 text-gold-100" />
                <p className="mt-4 text-sm font-semibold">Direct Dial</p>
                <p className="mt-2 text-xs leading-5 text-white/62">+1 (555) 890-4821</p>
              </div>
              <div className="rounded-sm border border-white/10 bg-white/8 p-5 backdrop-blur-md">
                <Mail className="h-5 w-5 text-gold-100" />
                <p className="mt-4 text-sm font-semibold">Secure Email</p>
                <p className="mt-2 text-xs leading-5 text-white/62">office@jethromarkdaar.com</p>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 rounded-sm border border-white/10 bg-white p-5 text-navy-950 shadow-2xl shadow-black/20 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 flex-shrink-0 text-gold-600" />
                <div>
                  <p className="font-serif text-lg font-bold">Submit a secure request</p>
                  <p className="mt-1 text-xs leading-5 text-navy-500">
                    Receive a booking ID and track the administrative review through email verification.
                  </p>
                </div>
              </div>
              <Link
                href="/book"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-sm bg-navy-900 px-5 py-3 text-xs font-bold uppercase tracking-widest text-white transition-executive hover:bg-gold-600"
              >
                Start Booking
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#f7f9f8] py-16">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-4 text-center sm:px-6 md:flex-row md:text-left lg:px-8">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.25em] text-gold-700">
              Request Status
            </p>
            <h2 className="mt-2 font-serif text-2xl font-bold text-navy-950">
              Already submitted a request?
            </h2>
          </div>
          <Link
            href="/track"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-sm border border-navy-200 bg-white px-6 py-3 text-xs font-bold uppercase tracking-widest text-navy-950 shadow-executive transition-executive hover:-translate-y-0.5 hover:border-gold-500 hover:text-gold-700"
          >
            Track Appointment
            <CalendarDays className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
