'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { api } from '../../lib/api';
import { LayoutDashboard, Calendar, Users, Clock, LogOut, Loader2, Menu, X, Mail, ShieldCheck, Share2 } from 'lucide-react';
import ThemeToggle from '../../components/ThemeToggle';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [admin, setAdmin] = useState<any | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLoginPage = pathname === '/admin/login';

  // Check admin session on mount / route change
  useEffect(() => {
    async function checkSession() {
      if (isLoginPage) {
        setLoading(false);
        return;
      }
      try {
        const data = await api.adminMe();
        if (data.success) {
          setAdmin(data.admin);
        } else {
          router.push('/admin/login');
        }
      } catch (error) {
        console.error('Admin auth check failed:', error);
        router.push('/admin/login');
      } finally {
        setLoading(false);
      }
    }
    checkSession();
  }, [pathname, isLoginPage, router]);

  const handleLogout = async () => {
    try {
      await api.adminLogout();
      router.push('/admin/login');
    } catch (err) {
      console.error('Logout error:', err);
      // Force redirect
      router.push('/admin/login');
    }
  };

  const menuItems = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Appointments', href: '/admin/appointments', icon: Users },
    { name: 'Calendar View', href: '/admin/calendar', icon: Calendar },
    { name: 'Schedule Blocks', href: '/admin/availability', icon: Clock },
    { name: 'Social Links', href: '/admin/socials', icon: Share2 },
    { name: 'Email Logs', href: '/admin/email-logs', icon: Mail },
    { name: 'Audit Logs', href: '/admin/audit-logs', icon: ShieldCheck },
  ];

  const isActive = (href: string) => {
    if (href === '/admin/dashboard') {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  // If loading session validation, display spinner
  if (loading && !isLoginPage) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center space-y-3">
        <Loader2 className="h-8 w-8 text-gold-500 animate-spin" />
        <span className="text-xs text-gray-500 font-mono uppercase tracking-widest">Validating Administrative Token...</span>
      </div>
    );
  }

  // If on login page, render child component directly (login page handles own layout)
  if (isLoginPage) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      
      {/* 1. Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-navy-900 text-white border-r border-gold-500/10 flex-shrink-0">
        {/* Brand Banner */}
        <div className="h-20 flex items-center px-6 border-b border-gold-500/20">
          <Link href="/admin/dashboard" className="flex items-center gap-3">
            <div className="relative h-9 w-9 overflow-hidden rounded-sm border border-gold-200/20 bg-white/10">
              <Image
                src="/jethro-boss.jpg"
                alt="Jethro Mark Da'ar"
                fill
                sizes="36px"
                className="object-cover"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-sm font-semibold tracking-wider">ADMIN CONTROL</span>
              <span className="text-[9px] text-gold-500 uppercase tracking-widest font-mono">Jethro Mark Da'ar</span>
            </div>
          </Link>
        </div>

        {/* Navigation Options */}
        <nav className="flex-grow py-6 px-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 text-xs font-semibold uppercase tracking-wider rounded-sm transition-executive ${
                  active
                    ? 'bg-navy-950 text-gold-500 border-l-4 border-gold-500'
                    : 'text-gray-300 hover:bg-navy-800 hover:text-white'
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Panel: Admin details & Logout */}
        <div className="p-4 border-t border-gold-500/10 bg-navy-950/40">
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-semibold text-white truncate">{admin?.username || 'Administrator'}</span>
              <span className="text-[10px] text-gray-500 truncate">{admin?.email || 'office@daar.com'}</span>
            </div>
            <ThemeToggle />
            <button
              onClick={handleLogout}
              className="p-2 rounded-sm text-gray-400 hover:text-rose-500 hover:bg-navy-800 transition-executive"
              title="Logout Administrative Session"
            >
              <LogOut className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* 2. Mobile Nav Header */}
      <div className="lg:hidden flex flex-col w-full min-h-screen">
        <header className="h-16 bg-navy-900 border-b border-gold-500/20 text-white flex items-center justify-between px-4 z-40">
          <Link href="/admin/dashboard" className="flex items-center gap-2">
            <div className="relative h-8 w-8 overflow-hidden rounded-sm border border-gold-200/20 bg-white/10">
              <Image
                src="/jethro-boss.jpg"
                alt="Jethro Mark Da'ar"
                fill
                sizes="32px"
                className="object-cover"
              />
            </div>
            <span className="font-serif text-xs font-semibold tracking-wider uppercase">JMD ADMIN</span>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-1 rounded-md text-gray-300 hover:text-white"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </header>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <nav className="absolute top-16 left-0 w-full bg-navy-950 border-b border-gold-500/20 py-4 px-2 space-y-1 z-30 shadow-xl">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3.5 text-xs font-semibold uppercase tracking-wider rounded-sm transition-executive ${
                    active
                      ? 'bg-navy-900 text-gold-500 border-l-4 border-gold-500'
                      : 'text-gray-300 hover:bg-navy-850 hover:text-white'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                  {item.name}
                </Link>
              );
            })}
            <button
              onClick={() => {
                setMobileOpen(false);
                handleLogout();
              }}
              className="w-full flex items-center gap-3 px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-rose-400 hover:bg-navy-850 transition-executive rounded-sm"
            >
              <LogOut className="h-4.5 w-4.5" />
              Sign Out
            </button>
          </nav>
        )}

        <main className="flex-grow p-4 md:p-8 overflow-y-auto">
          {children}
        </main>
      </div>

      {/* Desktop Main Content container */}
      <div className="hidden lg:flex flex-col flex-grow min-h-screen overflow-y-auto">
        {/* Main top bar placeholder */}
        <header className="h-20 bg-white border-b border-gray-200/50 flex items-center justify-between px-8">
          <h1 className="font-serif text-lg font-bold text-navy-900 tracking-wide">
            {menuItems.find((item) => isActive(item.href))?.name || 'System Panel'}
          </h1>
          <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-gold-600 bg-gold-50 px-2.5 py-1.5 border border-gold-500/10 rounded-sm">
            Secure Session Active
          </span>
          <ThemeToggle />
        </header>
        <main className="flex-grow p-8">
          {children}
        </main>
      </div>

    </div>
  );
}
