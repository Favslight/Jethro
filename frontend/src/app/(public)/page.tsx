'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import HeroSlider from '../../components/HeroSlider';
import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Bot,
  Network,
  ShoppingBag,
} from 'lucide-react';

const categories = [
  {
    name: 'AI Strategy Session',
    duration: '45 Minutes',
    desc: 'For AI product direction, automation ideas, and builder ecosystem conversations.',
    icon: Bot,
  },
  {
    name: 'Digital Commerce',
    duration: '60 Minutes',
    desc: 'For marketplace, smart commerce, and platform growth discussions.',
    icon: ShoppingBag,
  },
  {
    name: 'Blockchain & Fintech',
    duration: '30 Minutes',
    desc: 'For exchange, network, digital finance, and infrastructure inquiries.',
    icon: Network,
  },
  {
    name: 'Ecosystem Partnership',
    duration: '90 Minutes',
    desc: 'For NAB, CBRILLIANCE, and Africa-focused innovation partnerships.',
    icon: BriefcaseBusiness,
  },
];

const principles = [
  'AI-builder ecosystem',
  'African digital commerce',
  'Blockchain infrastructure',
  'Secure appointment flow',
];

export default function LandingPage() {
  return (
    <div className="flex-grow bg-[#f7f9f8] font-sans text-navy-900 dark:bg-[#050b12]">
      <HeroSlider />

      <section className="relative overflow-hidden py-20 md:py-28">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_12%,rgba(6,182,212,0.14),transparent_30%),radial-gradient(circle_at_88%_8%,rgba(124,58,237,0.12),transparent_28%)] dark:opacity-80" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-500/40 to-transparent" />
        <div className="relative mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <div className="sticky top-28 space-y-5">
              <span className="inline-flex rounded-full bg-gold-50 px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-gold-700">
                Technology Ecosystem
              </span>
              <h2 className="font-serif text-3xl font-bold leading-tight text-navy-950 md:text-5xl">
                A builder-led platform for Africa&apos;s next digital economy.
              </h2>
              <p className="max-w-xl text-sm leading-7 text-navy-500 md:text-base">
                JMD&apos;s work sits across artificial intelligence, digital commerce, blockchain infrastructure, fintech, and ecosystem development, with a focus on African ownership of emerging technology.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-sm border border-navy-100 bg-white/80 p-5 shadow-executive backdrop-blur-md dark:border-white/10 dark:bg-white/7 md:p-8">
              <div className="mb-6 grid grid-cols-1 overflow-hidden rounded-sm border border-navy-100 bg-white shadow-executive dark:border-white/10 dark:bg-white/8 md:grid-cols-12">
                <div className="relative min-h-[260px] md:col-span-5">
                  <Image
                    src="/jethro-nab.jpg"
                    alt="Jethro Mark Da'ar representing Nigerian AI Builders"
                    fill
                    sizes="(max-width: 768px) 100vw, 360px"
                    className="object-cover object-top"
                  />
                </div>
                <div className="flex flex-col justify-center p-5 md:col-span-7">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-cyan-700 dark:text-cyan-300">
                    Builder Profile
                  </p>
                  <h3 className="mt-3 font-serif text-2xl font-bold text-navy-950">
                    Championing African AI builders and digital infrastructure.
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-navy-500">
                    JMD&apos;s ecosystem work connects AI advocacy, smart commerce, blockchain rails, and practical technology ownership for African markets.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {principles.map((item) => (
                  <div
                    key={item}
                    className="flex min-h-24 items-start gap-3 rounded-sm border border-navy-100 bg-gradient-to-br from-white to-cyan-50/70 p-5 dark:border-white/10 dark:from-white/8 dark:to-cyan-400/10"
                  >
                    <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-gold-600" />
                    <div>
                      <h3 className="font-serif text-base font-bold text-navy-950">{item}</h3>
                      <p className="mt-1 text-xs leading-5 text-navy-500">
                        Built around practical technology ownership, platform thinking, and professional access.
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-sm bg-[linear-gradient(135deg,#08111f_0%,#164e63_40%,#2f9a86_72%,#7c3aed_100%)] p-6 text-white md:p-8">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                  <div>
                    <p className="font-serif text-3xl font-bold">AI</p>
                    <p className="mt-1 text-xs uppercase tracking-widest text-white/65">Product Direction</p>
                  </div>
                  <div>
                    <p className="font-serif text-3xl font-bold">NAB</p>
                    <p className="mt-1 text-xs uppercase tracking-widest text-white/65">Builder Network</p>
                  </div>
                  <div>
                    <p className="font-serif text-3xl font-bold">Web3</p>
                    <p className="mt-1 text-xs uppercase tracking-widest text-white/65">Digital Rails</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-20 md:py-28 dark:bg-[#071411]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-14 max-w-3xl text-center">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.25em] text-gold-700">
              Meeting Channels
            </span>
            <h2 className="mt-4 font-serif text-3xl font-bold text-navy-950 md:text-5xl">
              Choose the technology conversation you want to start.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-navy-500">
              Appointment requests are organized around JMD&apos;s work in AI, commerce, blockchain, fintech, and African innovation ecosystems.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {categories.map((cat) => {
              const Icon = cat.icon;
              return (
                <article
                  key={cat.name}
                  className="group flex min-h-72 flex-col justify-between rounded-sm border border-navy-100 bg-[#fbfcfb] p-6 transition-executive hover:-translate-y-1 hover:border-cyan-400/60 hover:bg-gradient-to-br hover:from-white hover:to-cyan-50 dark:border-white/10 dark:bg-white/7 dark:hover:from-white/10 dark:hover:to-cyan-400/10"
                >
                  <div>
                    <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-sm bg-[linear-gradient(135deg,#06b6d4,#2f9a86)] text-white transition-executive group-hover:scale-105">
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
        <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(6,182,212,0.32),transparent_40%),radial-gradient(circle_at_82%_14%,rgba(124,58,237,0.22),transparent_32%)]" />
        <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.25em] text-gold-100">
              Appointment Access
            </span>
            <h2 className="mt-4 font-serif text-3xl font-bold leading-tight md:text-5xl">
              Connect with a technology builder shaping practical African innovation.
            </h2>
          </div>

          <div className="lg:col-span-7">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <div className="rounded-sm border border-white/10 bg-white/8 p-5 backdrop-blur-md">
                <MapPin className="h-5 w-5 text-gold-100" />
                <p className="mt-4 text-sm font-semibold">Office Location</p>
                <p className="mt-2 text-xs leading-5 text-white/62">Opposite Peace Island, Kwang Rayfield, Jos</p>
              </div>
              <div className="rounded-sm border border-white/10 bg-white/8 p-5 backdrop-blur-md">
                <Phone className="h-5 w-5 text-gold-100" />
                <p className="mt-4 text-sm font-semibold">Direct Dial</p>
                <p className="mt-2 text-xs leading-5 text-white/62">+1 (555) 890-4821</p>
              </div>
              <div className="rounded-sm border border-white/10 bg-white/8 p-5 backdrop-blur-md">
                <Mail className="h-5 w-5 text-gold-100" />
                <p className="mt-4 text-sm font-semibold">Secure Email</p>
                <p className="mt-2 text-xs leading-5 text-white/62">cbrillianceai@gmail.com</p>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 rounded-sm border border-white/10 bg-white p-5 text-navy-950 shadow-2xl shadow-black/20 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 flex-shrink-0 text-gold-600" />
                <div>
                  <p className="font-serif text-lg font-bold">Submit a secure technology request</p>
                  <p className="mt-1 text-xs leading-5 text-navy-500">
                    Receive a booking ID and track review updates through email verification.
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
