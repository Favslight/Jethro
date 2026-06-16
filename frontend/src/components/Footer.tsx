'use client';

import React from 'react';
import Link from 'next/link';
import { Cpu, Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-cyan-400/10 bg-[linear-gradient(135deg,#050b12,#071411_45%,#10231f)] text-slate-400 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-sm bg-[linear-gradient(135deg,#06b6d4,#2f9a86,#7c3aed)] text-white">
                <Cpu className="h-5 w-5" />
              </span>
              <h3 className="font-serif text-white font-bold tracking-wider text-base">
                JETHRO MARK DA&apos;AR
              </h3>
            </div>
            <p className="text-sm text-slate-400 max-w-xs leading-relaxed">
              Technology entrepreneur, AI advocate, and ecosystem builder advancing African innovation through AI, commerce, blockchain, and digital finance.
            </p>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs uppercase tracking-widest font-mono text-gold-500 font-semibold">
              Office Access
            </h4>
            <div className="text-sm space-y-1.5 text-slate-400">
              <p>Innovation, advisory, and partnership meetings</p>
              <p>By confirmed appointment only</p>
              <p className="text-xs text-slate-500 italic">Secure booking ID required for tracking</p>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs uppercase tracking-widest font-mono text-gold-500 font-semibold">
              Contact
            </h4>
            <ul className="text-sm space-y-3">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-cyan-300 flex-shrink-0 mt-0.5" />
                <span>Executive Suites, Level 12, Financial Center, NY</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-cyan-300 flex-shrink-0" />
                <span>+1 (555) 890-4821</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-cyan-300 flex-shrink-0" />
                <span>office@jethromarkdaar.com</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="bg-black/20 py-6 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-center sm:text-left">
          <p className="text-slate-500 leading-relaxed">
            &copy; {new Date().getFullYear()} Jethro Mark Da&apos;ar. All rights reserved. Authorized office staff may use the{' '}
            <Link
              href="/admin/login"
              className="text-slate-300 underline decoration-cyan-300/40 underline-offset-4 hover:text-cyan-200 transition-executive"
            >
              secure administration portal
            </Link>
            .
          </p>
          <div className="flex items-center gap-6 text-slate-500">
            <span>Privacy Protocol</span>
            <span>Terms of Engagement</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
