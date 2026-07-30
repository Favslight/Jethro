'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import { CheckCircle2, ExternalLink, Loader2, RefreshCw, Save, Share2 } from 'lucide-react';

type SocialLink = {
  platform: string;
  url: string;
  is_active: boolean;
};

const platformLabels: Record<string, string> = {
  facebook: 'Facebook',
  instagram: 'Instagram',
  x: 'X',
  tiktok: 'TikTok',
};

const defaultLinks: SocialLink[] = ['facebook', 'instagram', 'x', 'tiktok'].map((platform) => ({
  platform,
  url: '',
  is_active: true,
}));

export default function AdminSocialsPage() {
  const [links, setLinks] = useState<SocialLink[]>(defaultLinks);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadLinks = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.getAdminSocialLinks();
      if (res.success) setLinks(res.links || defaultLinks);
    } catch (err: any) {
      console.error('Failed to load social links:', err);
      setError('Failed to load social link settings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLinks();
  }, []);

  const updateLink = (platform: string, changes: Partial<SocialLink>) => {
    setLinks((current) =>
      current.map((link) => (link.platform === platform ? { ...link, ...changes } : link))
    );
  };

  const saveLinks = async () => {
    try {
      setSaving(true);
      setError(null);
      setMessage(null);
      const res = await api.updateAdminSocialLinks(links);
      if (res.success) {
        setLinks(res.links || links);
        setMessage('Social links updated successfully.');
      }
    } catch (err: any) {
      console.error('Failed to save social links:', err);
      setError(err?.message || 'Failed to save social links.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-3">
        <Loader2 className="h-8 w-8 text-gold-500 animate-spin" />
        <span className="text-xs text-gray-500 font-mono uppercase tracking-widest">Loading Social Settings...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-serif font-bold text-navy-900">Social Links</h2>
          <p className="text-xs text-gray-500 mt-0.5">Manage the URLs shown on the public socials page.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={loadLinks}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-gray-200 hover:border-gray-300 rounded-sm text-xs font-semibold text-navy-900 transition-executive bg-white"
          >
            <RefreshCw className="h-3.5 w-3.5 text-gold-500" />
            Refresh
          </button>
          <button
            onClick={saveLinks}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-sm bg-navy-900 px-4 py-2 text-xs font-bold uppercase tracking-widest text-white transition-executive hover:bg-navy-950 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? 'Saving...' : 'Save Links'}
          </button>
        </div>
      </div>

      {error && <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-sm">{error}</div>}
      {message && <div className="flex items-center gap-2 p-4 bg-green-50 border border-green-200 text-green-700 text-xs font-semibold rounded-sm"><CheckCircle2 className="h-4 w-4" />{message}</div>}

      <div className="bg-white border border-gray-200/60 rounded-sm shadow-executive">
        <div className="flex items-center gap-3 border-b border-gray-100 p-6">
          <span className="flex h-11 w-11 items-center justify-center rounded-sm bg-gold-50 text-gold-600">
            <Share2 className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-serif font-bold text-navy-900 text-base">Published Channels</h3>
            <p className="text-xs text-gray-500">Empty or inactive links will not appear to visitors.</p>
          </div>
        </div>

        <div className="divide-y divide-gray-100">
          {links.map((link) => (
            <div key={link.platform} className="grid grid-cols-1 gap-4 p-5 md:grid-cols-12 md:items-center">
              <div className="md:col-span-2">
                <p className="font-serif text-sm font-bold text-navy-900">{platformLabels[link.platform] || link.platform}</p>
                <label className="mt-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                  <input
                    type="checkbox"
                    checked={link.is_active}
                    onChange={(event) => updateLink(link.platform, { is_active: event.target.checked })}
                    className="h-4 w-4 accent-gold-600"
                  />
                  Active
                </label>
              </div>
              <div className="md:col-span-9">
                <input
                  type="url"
                  value={link.url}
                  onChange={(event) => updateLink(link.platform, { url: event.target.value })}
                  placeholder={`https://${link.platform === 'x' ? 'x.com' : `${link.platform}.com`}/...`}
                  className="w-full rounded-sm border border-gray-200 bg-slate-50 px-4 py-3 text-sm text-navy-900 outline-none transition-executive focus:border-gold-500 focus:bg-white"
                />
              </div>
              <div className="md:col-span-1 md:text-right">
                {link.url ? (
                  <a href={link.url} target="_blank" rel="noreferrer" className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-gray-200 text-gray-500 hover:border-cyan-400 hover:text-cyan-700">
                    <ExternalLink className="h-4 w-4" />
                  </a>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
