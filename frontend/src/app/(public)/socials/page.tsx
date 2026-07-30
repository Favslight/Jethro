'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, AtSign, CalendarDays, ExternalLink, Loader2, Share2 } from 'lucide-react';
import { api } from '../../../lib/api';

type SocialLink = {
  platform: 'facebook' | 'instagram' | 'x' | 'tiktok';
  url: string;
  is_active: boolean;
};

const platformMeta = {
  facebook: { label: 'Facebook', handle: 'Community updates', accent: 'from-[#1877f2] to-[#0ea5e9]', mark: 'f' },
  instagram: { label: 'Instagram', handle: 'Photos, reels, and moments', accent: 'from-[#f97316] via-[#e11d48] to-[#7c3aed]', mark: 'ig' },
  x: { label: 'X', handle: 'Thoughts and public notes', accent: 'from-[#111827] to-[#475569]', mark: 'x' },
  tiktok: { label: 'TikTok', handle: 'Short videos and clips', accent: 'from-[#111827] via-[#06b6d4] to-[#e11d48]', mark: 'tt' },
};

export default function SocialsPage() {
  const [links, setLinks] = useState<SocialLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getSocialLinks()
      .then((res) => {
        if (res.success) setLinks(res.links || []);
      })
      .catch((err) => {
        console.error('Failed to load social links:', err);
        setError('Social links are temporarily unavailable.');
      })
      .finally(() => setLoading(false));
  }, []);

  const availableLinks = useMemo(() => links.filter((link) => link.url), [links]);

  return (
    <div className="bg-[#f7f9f8] text-navy-950 dark:bg-[#050b12] dark:text-white">
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div className="absolute inset-0">
          <Image
            src="/about/jethro-cbc-event.jpeg"
            alt="Jethro Mark Da'ar at a public technology event"
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-32"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,#050b12_0%,rgba(5,11,18,0.88)_42%,rgba(5,11,18,0.52)_100%)]" />
        </div>

        <div className="relative z-10 mx-auto grid min-h-[72vh] max-w-7xl grid-cols-1 items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.26em] text-cyan-100">
              Official Social Channels
            </p>
            <h1 className="mt-5 max-w-4xl font-serif text-4xl font-bold leading-tight md:text-6xl">
              Follow Jethro Mark Da&apos;ar across the platforms where the work continues.
            </h1>
            <p className="mt-6 max-w-2xl text-sm leading-7 text-white/74 md:text-base">
              Connect with updates on AI, technology entrepreneurship, builder communities, digital commerce, and public conversations across Africa&apos;s innovation space.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="border border-white/15 bg-white/10 p-5 shadow-2xl shadow-black/25 backdrop-blur-md">
              <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-sm bg-[linear-gradient(135deg,#06b6d4,#2f9a86,#7c3aed)]">
                  <Share2 className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-serif text-lg font-bold">JMD Social Desk</h2>
                  <p className="text-xs text-white/55">Links managed from the admin workspace</p>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {loading ? (
                  <div className="flex items-center gap-3 py-8 text-sm text-white/65">
                    <Loader2 className="h-5 w-5 animate-spin text-cyan-200" />
                    Loading social channels...
                  </div>
                ) : error ? (
                  <p className="py-8 text-sm text-rose-100">{error}</p>
                ) : availableLinks.length === 0 ? (
                  <p className="py-8 text-sm leading-6 text-white/65">No social channels have been published yet.</p>
                ) : (
                  availableLinks.map((link) => {
                    const meta = platformMeta[link.platform];
                    return (
                      <a
                        key={link.platform}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="group flex min-h-16 items-center justify-between gap-4 rounded-sm border border-white/10 bg-white/8 px-4 py-3 transition-executive hover:-translate-y-0.5 hover:border-cyan-300/70 hover:bg-white/12"
                      >
                        <span className="flex items-center gap-3">
                          <span className={`flex h-10 w-10 items-center justify-center rounded-sm bg-gradient-to-br ${meta.accent} font-mono text-xs font-black uppercase text-white`}>
                            {meta.mark}
                          </span>
                          <span>
                            <span className="block font-serif text-base font-bold">{meta.label}</span>
                            <span className="text-xs text-white/55">{meta.handle}</span>
                          </span>
                        </span>
                        <ExternalLink className="h-4 w-4 text-cyan-200 transition-executive group-hover:translate-x-0.5" />
                      </a>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.25em] text-gold-700">Stay Connected</p>
            <h2 className="mt-3 font-serif text-3xl font-bold md:text-4xl">For appointments, partnerships, and deeper conversations, use the booking desk.</h2>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
            <Link href="/book" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-sm bg-[linear-gradient(135deg,#06b6d4,#2f9a86)] px-6 py-3 text-xs font-bold uppercase tracking-widest text-white transition-executive hover:-translate-y-0.5">
              <CalendarDays className="h-4 w-4" />
              Book Appointment
            </Link>
            <Link href="/" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-sm border border-navy-200 bg-white px-6 py-3 text-xs font-bold uppercase tracking-widest text-navy-950 transition-executive hover:border-cyan-400 hover:text-cyan-700 dark:border-white/10 dark:bg-white/8 dark:text-white">
              <AtSign className="h-4 w-4" />
              Main Site
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
