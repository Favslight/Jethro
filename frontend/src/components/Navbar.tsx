'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CalendarDays, Menu, Search, X } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

const navLinks = [
  { name: 'Home', href: '/' },
  { name: 'Socials', href: '/socials' },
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
      <div className="mx-auto max-w-7xl rounded-sm border border-white/40 bg-white/[0.68] text-navy-950 shadow-xl shadow-navy-950/8 backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/55 dark:text-white dark:shadow-black/30">
        <div className="flex h-[68px] items-center justify-between px-4 sm:px-5 lg:px-6">
          <Link href="/" className="flex min-w-0 items-center gap-3" onClick={() => setIsOpen(false)}>
            <span className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-sm border border-white/60 bg-white shadow-sm dark:border-white/10 dark:bg-white/10">
              <Image
                src="/jethro-boss.jpg"
                alt="Jethro Mark Da'ar"
                fill
                sizes="40px"
                className="object-cover object-[center_30%]"
              />
            </span>
            <span className="min-w-0">
              <span className="block truncate font-serif text-base font-bold tracking-wide sm:text-lg">
                Jethro Mark Da&apos;ar
              </span>
              <span className="hidden font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-300 sm:block">
                AI Builder | Tech Entrepreneur
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 rounded-sm border border-white/60 bg-white/45 p-1 backdrop-blur-xl dark:border-white/10 dark:bg-white/8 md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-sm px-3.5 py-2 text-sm font-semibold transition-executive ${
                  isActive(link.href)
                    ? 'bg-navy-950 text-white shadow-sm dark:bg-white dark:text-navy-950'
                    : 'text-navy-600 hover:bg-white/80 hover:text-navy-950 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <ThemeToggle />
            <Link
              href="/track"
              className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-white/60 bg-white/45 text-navy-700 transition-executive hover:border-cyan-400 hover:text-cyan-700 dark:border-white/10 dark:bg-white/10 dark:text-white dark:hover:border-cyan-300 dark:hover:text-cyan-200"
              aria-label="Track booking"
            >
              <Search className="h-4 w-4" />
            </Link>
            <Link
              href="/book"
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-sm bg-[linear-gradient(135deg,#06b6d4,#2f9a86)] px-4 py-2 text-xs font-bold uppercase tracking-widest text-white transition-executive hover:-translate-y-0.5"
            >
              <CalendarDays className="h-4 w-4" />
              Reserve
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen((open) => !open)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-white/60 bg-white/45 text-navy-950 transition-executive hover:border-cyan-400 hover:text-cyan-700 dark:border-white/10 dark:bg-white/10 dark:text-white md:hidden"
            aria-expanded={isOpen}
            aria-label="Toggle navigation"
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <div className={`border-t border-white/50 bg-white/75 backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/75 md:hidden ${isOpen ? 'block' : 'hidden'}`}>
          <nav className="flex flex-col gap-1 p-3">
            <div className="mb-2 flex justify-end">
              <ThemeToggle />
            </div>
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={`rounded-sm px-4 py-3 text-sm font-semibold transition-executive ${
                  isActive(link.href)
                    ? 'bg-navy-950 text-white dark:bg-white dark:text-navy-950'
                    : 'bg-white/55 text-navy-700 hover:bg-cyan-50 hover:text-cyan-700 dark:bg-white/8 dark:text-slate-200 dark:hover:bg-white/12'
                }`}
              >
                {link.name}
              </Link>
            ))}
            <Link
              href="/book"
              onClick={() => setIsOpen(false)}
              className="mt-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-sm bg-[linear-gradient(135deg,#06b6d4,#2f9a86)] px-4 py-3 text-xs font-bold uppercase tracking-widest text-white transition-executive"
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
