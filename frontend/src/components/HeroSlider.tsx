'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Calendar, ShieldCheck } from 'lucide-react';

const SLIDES = [
  {
    eyebrow: 'Technology Entrepreneur | AI Advocate | Ecosystem Builder',
    title: "Jethro Mark Da'ar",
    description:
      'Building the future of African innovation through Artificial Intelligence, Digital Commerce, Blockchain Infrastructure, and Technology-Driven Economic Development.',
    image: '/about/jethro-panel.jpeg',
    imageAlt: "Jethro Mark Da'ar speaking during a technology panel",
    imagePosition: 'center center',
  },
  {
    eyebrow: 'Structured appointment review',
    title: 'Choose a session format and let the office coordinate the next step.',
    description:
      'Submit the context, select your preferred slot, and receive a booking ID for secure status tracking.',
    image: '/about/jethro-cage-experience.jpeg',
    imageAlt: "Jethro Mark Da'ar at The Cage Experience event",
    imagePosition: 'center center',
  },
  {
    eyebrow: 'No account required',
    title: 'Track every update with your booking ID and email verification.',
    description:
      'Keep the process simple, private, and transparent from submission to approval or rescheduling.',
    image: '/about/jethro-speaking-crowd-bw.jpg',
    imageAlt: "Jethro Mark Da'ar speaking into a microphone",
    imagePosition: 'center center',
  },
];

export default function HeroSlider() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrent((prev) => (prev + 1) % SLIDES.length);
    }, 5200);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="relative overflow-hidden bg-[#050b12] text-white">
      <div className="absolute inset-0 bg-[#050b12]" />
      {SLIDES.map((slide, idx) => (
        <div
          key={slide.image}
          className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
            idx === current ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden="true"
        >
          <Image
            src={slide.image}
            alt={slide.imageAlt}
            fill
            priority={idx === 0}
            sizes="100vw"
            className="object-cover brightness-[0.58] contrast-[1.12] grayscale saturate-0"
            style={{ objectPosition: slide.imagePosition }}
          />
        </div>
      ))}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(5,11,18,0.95)_0%,rgba(7,20,17,0.84)_47%,rgba(18,60,58,0.72)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(6,182,212,0.22)_0%,rgba(47,154,134,0.24)_48%,rgba(49,46,129,0.26)_100%)] mix-blend-screen" />
      <div className="absolute inset-0 opacity-[0.13] bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:52px_52px]" />
      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#f7f9f8] to-transparent dark:from-[#050b12]" />

      <div className="relative z-10 mx-auto flex min-h-[680px] max-w-7xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6 lg:px-8">
        <div className="mb-6 inline-flex max-w-full items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/85 backdrop-blur-md sm:text-[11px] sm:tracking-[0.24em]">
          <ShieldCheck className="h-3.5 w-3.5 flex-shrink-0 text-cyan-200" />
          <span className="truncate">African Innovation Leadership</span>
        </div>

        <div className="relative w-full max-w-5xl">
          <div className="min-h-[290px] sm:min-h-[320px]">
            {SLIDES.map((slide, idx) => (
              <div
                key={slide.title}
                className={`absolute inset-x-0 top-0 flex flex-col items-center transition-opacity duration-700 ease-out ${
                  idx === current ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
              >
                <p className="mx-auto max-w-3xl font-mono text-xs font-bold uppercase leading-6 tracking-[0.2em] text-cyan-100 sm:tracking-[0.24em]">
                  {slide.eyebrow}
                </p>
                <h1 className="mt-5 max-w-5xl font-serif text-4xl font-bold leading-[1.06] tracking-wide text-white sm:text-6xl lg:text-7xl">
                  {slide.title}
                </h1>
                <p className="mx-auto mt-7 max-w-3xl text-sm leading-7 text-white/76 sm:text-base">
                  {slide.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-center gap-2">
            {SLIDES.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrent(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === current ? 'w-9 bg-white' : 'w-2 bg-white/35 hover:bg-white/65'
                }`}
                aria-label={`Show hero message ${idx + 1}`}
              />
            ))}
          </div>
        </div>

        <div className="mt-9 flex w-full max-w-md flex-col items-stretch justify-center gap-3 sm:max-w-none sm:flex-row sm:items-center">
          <Link
            href="/book"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-sm bg-white px-6 py-3 text-xs font-bold uppercase tracking-widest text-navy-900 shadow-xl shadow-black/10 transition-executive hover:-translate-y-0.5 hover:bg-cyan-50"
          >
            <Calendar className="h-4 w-4 text-cyan-600" />
            Book Appointment
          </Link>
          <Link
            href="/track"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-sm border border-white/25 bg-white/10 px-6 py-3 text-xs font-bold uppercase tracking-widest text-white transition-executive hover:-translate-y-0.5 hover:border-cyan-100 hover:bg-white/15"
          >
            Track Request
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
