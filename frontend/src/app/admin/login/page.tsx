'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../../../lib/api';
import { ShieldAlert, User, Lock, Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function AdminLoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (!formData.username || !formData.password) {
        throw new Error('Please fill in all credentials fields.');
      }

      const res = await api.adminLogin(formData);
      if (res.success) {
        // Save simple admin session flag in sessionStorage (not the token itself, cookie holds JWT)
        if (typeof window !== 'undefined') {
          sessionStorage.setItem('admin_session', 'active');
        }
        router.push('/admin/dashboard');
      }
    } catch (err: any) {
      setError(err?.message || 'Login failed. Invalid administrative credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-950 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative">
      {/* Background Accent Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#000000_1px,transparent_1px),linear-gradient(to_bottom,#000000_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-10" />

      {/* Floating Home Back Button */}
      <div className="absolute top-6 left-6 z-20">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-white transition-executive"
        >
          <ArrowLeft className="h-4 w-4 text-gold-500" /> Back to Website
        </Link>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 space-y-3">
        <div className="mx-auto h-12 w-12 rounded-sm bg-gradient-to-br from-gold-500 to-gold-600 flex items-center justify-center border border-gold-200/20 shadow-md">
          <ShieldAlert className="h-6 w-6 text-navy-900" />
        </div>
        <h2 className="text-center font-serif text-2xl font-bold tracking-wide text-white">
          ADMIN SECURITY GATEWAY
        </h2>
        <p className="text-center text-[10px] uppercase tracking-widest text-gold-500 font-mono">
          Jethro Mark Da'ar | Appointment Suite
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-navy-900/80 backdrop-blur-md py-8 px-6 border border-gold-500/10 shadow-2xl rounded-sm sm:px-10">
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-4 bg-red-950/40 border border-red-500/20 text-red-200 text-xs font-semibold rounded-sm">
                ⚠️ {error}
              </div>
            )}

            {/* Username/Email Input */}
            <div className="space-y-1.5">
              <label htmlFor="username" className="text-[10px] font-mono uppercase tracking-widest text-gray-400 font-semibold flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-gold-500" /> Username or Email
              </label>
              <input
                id="username"
                name="username"
                type="text"
                required
                value={formData.username}
                onChange={handleChange}
                placeholder="Enter admin identifier"
                className="w-full px-4 py-2.5 bg-navy-950 border border-gold-500/10 text-white rounded-sm text-sm focus:outline-none focus:border-gold-500 transition-executive"
              />
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label htmlFor="password" className="text-[10px] font-mono uppercase tracking-widest text-gray-400 font-semibold flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-gold-500" /> Passphrase
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter security passphrase"
                className="w-full px-4 py-2.5 bg-navy-950 border border-gold-500/10 text-white rounded-sm text-sm focus:outline-none focus:border-gold-500 transition-executive"
              />
            </div>

            {/* Submit button */}
            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-gold-500 to-gold-600 hover:from-gold-600 hover:to-gold-700 text-navy-900 font-bold text-xs uppercase tracking-widest py-3.5 rounded-sm border border-gold-200/15 transition-executive"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4.5 w-4.5 animate-spin" /> Authenticating...
                  </>
                ) : (
                  <>Authorize Session</>
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 border-t border-gold-500/10 pt-4 text-center">
            <p className="text-[10px] text-gray-500 leading-normal">
              Unauthorized access attempts are audited, IP-logged, and subject to automatic rate limits.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
