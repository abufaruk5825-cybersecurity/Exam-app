import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

interface DashStats {
  myExams: number;
  totalAttempts: number;
  pendingGrading: number;
  avgScore: number;
  passRate: number;
  totalResults: number;
}

interface ExamStat {
  id: string;
  title: string;
  totalAttempts: number;
  averageScore: number;
  passRate: number;
}

const StatBox: React.FC<{ label: string; value: string | number; sub?: string; color?: string }> = ({ label, value, sub, color = 'text-gray-900' }) => (
  <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
    <p className="text-xs font-medium text-gray-500 mb-2">{label}</p>
    <p className={`text-3xl font-bold ${color}`}>{value}</p>
    {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
  </div>
);

const Analytics: React.FC = () => {
  const [stats, setStats]     = useState<DashStats | null>(null);
  const [exams, setExams]     = useState<ExamStat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.allSettled([
      api.get('/analytics/dashboard'),
      api.get('/analytics/exams'),
    ]).then(([sRes, eRes]) => {
      if (sRes.status === 'fulfilled') {
        const d = sRes.value.data?.data ?? {};
        setStats({
          myExams:       d.myExams ?? d.totalExams ?? 0,
          totalAttempts: d.totalAttempts ?? 0,
          pendingGrading:d.pendingGrading ?? 0,
          avgScore:      d.avgScore ?? d.averageScore ?? 0,
          passRate:      d.passRate ?? 0,
          totalResults:  d.totalResults ?? 0,
        });
      }
      if (eRes.status === 'fulfilled') {
        const d = eRes.value.data?.data;
        setExams(Array.isArray(d) ? d : []);
      }
    }).catch(() => toast.error('Failed to load analytics'))
      .finally(() => setLoading(false));
  }, []);

  const fmt = (n: number) => Number.isFinite(n) ? n.toFixed(1) : '0.0';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-gray-900">Analytics & Reports</h1>
        <p className="text-sm text-gray-500 mt-0.5">Performance overview of your examinations</p>
      </div>

      {/* Stat cards */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-gray-200 animate-pulse rounded-xl h-28" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatBox label="Total Exams"       value={stats?.myExams ?? 0}        sub="Created by you" />
          <StatBox label="Total Submissions" value={stats?.totalAttempts ?? 0}   sub="All attempts" />
          <StatBox label="Average Score"     value={`${fmt(stats?.avgScore ?? 0)}%`} sub="Across all exams" color="text-blue-600" />
          <StatBox label="Pass Rate"         value={`${fmt(stats?.passRate ?? 0)}%`} sub="Of graded results" color="text-green-600" />
        </div>
      )}

      {/* Two-column section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Exam performance table */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="text-base font-semibold text-gray-900">Exam Performance</h2>
            <p className="text-xs text-gray-400 mt-0.5">Average score and pass rate per exam</p>
          </div>
          {loading ? (
            <div className="p-6 space-y-3">
              {[...Array(4)].map((_, i) => <div key={i} className="bg-gray-200 animate-pulse h-8 rounded-lg" />)}
            </div>
          ) : exams.length === 0 ? (
            <div className="p-10 text-center text-gray-400 text-sm">
              No exam data available yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-xs text-gray-500 font-semibold uppercase tracking-wide">
                    <th className="px-5 py-3 text-left">Exam</th>
                    <th className="px-4 py-3 text-right">Submissions</th>
                    <th className="px-4 py-3 text-right">Avg Score</th>
                    <th className="px-4 py-3 text-right">Pass Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {exams.map(e => (
                    <tr key={e.id} className="hover:bg-gray-50 transition">
                      <td className="px-5 py-3 font-medium text-gray-900 max-w-[180px] truncate">{e.title}</td>
                      <td className="px-4 py-3 text-right text-gray-600">{e.totalAttempts}</td>
                      <td className="px-4 py-3 text-right">
                        <span className={`font-semibold ${e.averageScore >= 60 ? 'text-green-600' : 'text-red-500'}`}>
                          {fmt(e.averageScore)}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className={`font-semibold ${e.passRate >= 60 ? 'text-green-600' : 'text-red-500'}`}>
                          {fmt(e.passRate)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Summary + grading */}
        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-4">Grading Status</h2>
            {loading ? (
              <div className="animate-pulse space-y-3">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  {[
                    { label: 'Graded',         value: (stats?.totalResults ?? 0) - (stats?.pendingGrading ?? 0), color: 'bg-blue-500' },
                    { label: 'Pending Grading', value: stats?.pendingGrading ?? 0, color: 'bg-orange-400' },
                  ].map(item => {
                    const total = stats?.totalResults ?? 1;
                    const pct   = total > 0 ? Math.round((item.value / total) * 100) : 0;
                    return (
                      <div key={item.label}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600">{item.label}</span>
                          <span className="font-semibold text-gray-900">{item.value} ({pct}%)</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                          <div className={`${item.color} h-2 rounded-full`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <p className="text-xs text-gray-400 mt-4">Total results: {stats?.totalResults ?? 0}</p>
              </>
            )}
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-1">Export Reports</h2>
            <p className="text-xs text-gray-400 mb-4">Download examination data in various formats</p>
            <div className="grid grid-cols-3 gap-3">
              {['PDF', 'Excel', 'CSV'].map(fmt => (
                <button
                  key={fmt}
                  onClick={() => toast('Export coming soon', { icon: '📄' })}
                  className="flex flex-col items-center gap-2 p-3 border border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition"
                >
                  <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
                      d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span className="text-xs font-medium text-gray-700">{fmt}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
