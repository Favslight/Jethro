'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CalendarDays, Menu, Search, X } from 'lucide-react';

const navLinks = [
  { name: 'Home', href: '/' },
  { name: 'About', href: '/about' },
  { name: 'Book', href: '/book' },
  { name: 'Track', href: '/track' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const isAdminPath = pathname.startsWith('/admin') && pathname !== '/admin/login';

  if (isAdminPath) {
    return null;
  }

  const isActive = (href: string) => pathname === href;

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5">
      <div className="mx-auto max-w-7xl rounded-sm border border-white/35 bg-white/[0.72] text-navy-950 shadow-xl shadow-navy-950/8 backdrop-blur-2xl">
        <div className="flex h-[68px] items-center justify-between px-4 sm:px-5 lg:px-6">
          <Link href="/" className="flex min-w-0 items-center gap-3" onClick={() => setIsOpen(false)}>
            <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-sm bg-navy-950 font-serif text-lg font-bold text-white shadow-sm">
              J
            </span>
            <span className="min-w-0">
              <span className="block truncate font-serif text-base font-bold tracking-wide sm:text-lg">
                Jethro Mark Da&apos;ar
              </span>
              <span className="hidden font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-gold-700 sm:block">
                Executive Appointments
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 rounded-sm border border-white/60 bg-white/45 p-1 backdrop-blur-xl md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-sm px-3.5 py-2 text-sm font-semibold transition-executive ${
                  isActive(link.href)
                    ? 'bg-navy-950 text-white shadow-sm'
                    : 'text-navy-600 hover:bg-white/80 hover:text-navy-950'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <Link
              href="/track"
              className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-white/60 bg-white/45 text-navy-700 transition-executive hover:border-gold-500 hover:text-gold-700"
              aria-label="Track booking"
            >
              <Search className="h-4 w-4" />
            </Link>
            <Link
              href="/book"
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-sm bg-navy-950 px-4 py-2 text-xs font-bold uppercase tracking-widest text-white transition-executive hover:bg-gold-600"
            >
              <CalendarDays className="h-4 w-4" />
              Reserve
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen((open) => !open)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-white/60 bg-white/45 text-navy-950 transition-executive hover:border-gold-500 hover:text-gold-700 md:hidden"
            aria-expanded={isOpen}
            aria-label="Toggle navigation"
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <div className={`border-t border-white/50 bg-white/65 backdrop-blur-2xl md:hidden ${isOpen ? 'block' : 'hidden'}`}>
          <nav className="flex flex-col gap-1 p-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={`rounded-sm px-4 py-3 text-sm font-semibold transition-executive ${
                  isActive(link.href)
                    ? 'bg-navy-950 text-white'
                    : 'bg-white/55 text-navy-700 hover:bg-gold-50 hover:text-gold-700'
                }`}
              >
                {link.name}
              </Link>
            ))}
            <Link
              href="/book"
              onClick={() => setIsOpen(false)}
              className="mt-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-sm bg-gold-600 px-4 py-3 text-xs font-bold uppercase tracking-widest text-white transition-executive hover:bg-gold-700"
            >
              <CalendarDays className="h-4 w-4" />
              Reserve Appointment
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
