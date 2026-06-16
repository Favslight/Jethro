'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import { Loader2, RefreshCw, ShieldCheck } from 'lucide-react';

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLogs = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.getAuditLogs();
      if (res.success) setLogs(res.logs || []);
    } catch (err: any) {
      setError(err?.message || 'Failed to load audit logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-gold-500" />
        <span className="text-xs uppercase tracking-widest text-gray-500 font-mono">Loading audit logs...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl font-bold text-navy-900 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-gold-500" /> Audit Logs
          </h2>
          <p className="text-xs text-gray-500 mt-1">Recent administrative session and appointment actions.</p>
        </div>
        <button onClick={loadLogs} className="inline-flex items-center gap-2 rounded-sm border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-navy-900">
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {error && <div className="rounded-sm border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-700">{error}</div>}

      <div className="overflow-x-auto rounded-sm border border-gray-200/60 bg-white shadow-executive">
        <table className="w-full min-w-[900px] text-left text-xs">
          <thead className="border-b border-gray-100 bg-slate-50 text-gray-400 uppercase tracking-wider font-mono">
            <tr>
              <th className="px-4 py-3">Admin</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Details</th>
              <th className="px-4 py-3">IP Address</th>
              <th className="px-4 py-3">Created At</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {logs.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-10 text-center text-gray-400">No audit logs found.</td></tr>
            ) : logs.map((log) => (
              <tr key={log.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3 font-semibold text-navy-900">{log.admin_username || 'System'}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full border border-cyan-200 bg-cyan-50 px-2 py-0.5 text-[10px] font-bold text-cyan-700">
                    {log.action}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono text-[10px] text-gray-500 max-w-sm truncate">{JSON.stringify(log.details || {})}</td>
                <td className="px-4 py-3 font-mono text-gray-500">{log.ip_address || '-'}</td>
                <td className="px-4 py-3 font-mono text-gray-500">{new Date(log.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
