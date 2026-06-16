'use client';

import React from 'react';
import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-navy-950 text-gray-400 border-t border-gold-500/10 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
          <div className="space-y-4">
            <h3 className="font-serif text-white font-bold tracking-wider text-base">
              JETHRO MARK DA&apos;AR
            </h3>
            <p className="text-sm text-gray-500 max-w-xs leading-relaxed">
              Professional advisory, board representation, and strategic executive guidance for high-impact ventures.
            </p>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs uppercase tracking-widest font-mono text-gold-500 font-semibold">
              Office Hours
            </h4>
            <div className="text-sm space-y-1.5 text-gray-400">
              <p>Monday - Friday: 9:00 AM - 5:00 PM</p>
              <p>Saturday - Sunday: Closed</p>
              <p className="text-xs text-gray-500 italic">By confirmed appointment only</p>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs uppercase tracking-widest font-mono text-gold-500 font-semibold">
              Contact Details
            </h4>
            <ul className="text-sm space-y-3">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-gold-500 flex-shrink-0 mt-0.5" />
                <span>Executive Suites, Level 12, Financial Center, NY</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-gold-500 flex-shrink-0" />
                <span>+1 (555) 890-4821</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-gold-500 flex-shrink-0" />
                <span>office@jethromarkdaar.com</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="bg-navy-900 py-6 border-t border-gold-500/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-center sm:text-left">
          <p className="text-gray-500 leading-relaxed">
            &copy; {new Date().getFullYear()} Jethro Mark Da&apos;ar. All rights reserved. Authorized office staff may use the{' '}
            <Link
              href="/admin/login"
              className="text-gray-300 underline decoration-gold-500/40 underline-offset-4 hover:text-gold-500 transition-executive"
            >
              secure administration portal
            </Link>
            .
          </p>
          <div className="flex items-center gap-6 text-gray-500">
            <span>Privacy Protocol</span>
            <span>Terms of Engagement</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
