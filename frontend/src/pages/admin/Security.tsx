import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const Security: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'logs' | 'sessions'>('logs');

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get('/security/logs').catch(() => ({ data: { data: [] } })),
      api.get('/security/sessions').catch(() => ({ data: { data: [] } })),
    ]).then(([logsRes, sessionsRes]) => {
      setLogs(logsRes.data.data?.logs || logsRes.data.data || []);
      setSessions(sessionsRes.data.data?.sessions || sessionsRes.data.data || []);
    }).finally(() => setLoading(false));
  }, []);

  const revokeSession = async (id: string) => {
    try { await api.delete(`/security/sessions/${id}`); toast.success('Session revoked'); setSessions(s => s.filter(x => x.id !== id)); }
    catch { toast.error('Failed to revoke'); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full" /></div>;

  return (
    <div className="space-y-4">
      {/* Tab switcher */}
      <div className="flex gap-1 bg-gray-100 rounded-lg p-1 w-fit">
        {(['logs', 'sessions'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition capitalize ${tab === t ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}>
            {t === 'logs' ? '📋 Audit Logs' : '🔗 Active Sessions'}
          </button>
        ))}
      </div>

      {tab === 'logs' && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['Time', 'User', 'Action', 'IP Address', 'Details'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {logs.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-gray-400">No audit logs</td></tr>
              ) : logs.slice(0, 50).map((log: any) => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">{new Date(log.createdAt).toLocaleString()}</td>
                  <td className="px-4 py-3 text-gray-700">{log.user ? `${log.user.firstName} ${log.user.lastName}` : 'System'}</td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs font-mono">{log.action}</span></td>
                  <td className="px-4 py-3 text-gray-500 font-mono text-xs">{log.ipAddress || '—'}</td>
                  <td className="px-4 py-3 text-gray-400 text-xs max-w-xs truncate">{log.details || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'sessions' && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {['User', 'Device', 'IP', 'Last Active', 'Action'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {sessions.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-gray-400">No active sessions</td></tr>
              ) : sessions.map((s: any) => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{s.user ? `${s.user.firstName} ${s.user.lastName}` : '—'}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs max-w-xs truncate">{s.userAgent || '—'}</td>
                  <td className="px-4 py-3 text-gray-500 font-mono text-xs">{s.ipAddress || '—'}</td>
                  <td className="px-4 py-3 text-gray-400 text-xs">{s.lastActivityAt ? new Date(s.lastActivityAt).toLocaleString() : '—'}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => revokeSession(s.id)} className="px-3 py-1 border border-red-200 text-red-600 text-xs rounded-lg hover:bg-red-50">Revoke</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Security;
