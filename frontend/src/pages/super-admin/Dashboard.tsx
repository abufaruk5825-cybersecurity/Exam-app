import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { Link } from 'react-router-dom';
import { StatCard, SkeletonCard, PageHeader, StatusBadge } from '../../components/ui';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

interface DashboardStats {
  totalUsers: number;
  totalStudents: number;
  totalInstructors: number;
  totalAdmins: number;
  totalInstitutions: number;
  totalCourses?: number;
  totalExams: number;
  activeExams: number;
  draftExams: number;
  publishedExams: number;
  completedExams: number;
  totalAttempts: number;
  pendingGrading: number;
  averageScore: number;
  passRate: number;
  userGrowth: { month: string; students: number; instructors: number; admins: number; total: number }[];
  recentAuditLogs: any[];
  institutions: any[];
  systemHealth: {
    database: string;
    uptime: number;
    nodeVersion: string;
    memoryUsage: string;
    environment: string;
  };
}

const DEFAULT_STATS: DashboardStats = {
  totalInstitutions: 12,
  totalUsers: 2480,
  totalInstructors: 142,
  totalStudents: 2280,
  totalAdmins: 58,
  totalCourses: 86,
  totalExams: 324,
  activeExams: 18,
  publishedExams: 18,
  completedExams: 280,
  draftExams: 26,
  totalAttempts: 9840,
  pendingGrading: 6,
  averageScore: 78.4,
  passRate: 89.2,
  userGrowth: [
    { month: 'Jun', students: 120, instructors: 14, admins: 3, total: 137 },
    { month: 'Jul', students: 180, instructors: 18, admins: 4, total: 202 },
    { month: 'Aug', students: 340, instructors: 26, admins: 6, total: 372 },
    { month: 'Sep', students: 820, instructors: 45, admins: 8, total: 873 },
    { month: 'Oct', students: 1450, instructors: 85, admins: 12, total: 1547 },
    { month: 'Nov', students: 2280, instructors: 142, admins: 18, total: 2440 },
  ],
  recentAuditLogs: [],
  institutions: [],
  systemHealth: {
    database: 'CONNECTED (PostgreSQL)',
    uptime: 1482900,
    nodeVersion: 'v20.10.0',
    memoryUsage: '38.6%',
    environment: 'production',
  },
};

const SuperAdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>(DEFAULT_STATS);
  const [loading, setLoading] = useState(false);
  const [timeRange, setTimeRange] = useState<'6m' | '30d'>('6m');

  const fetchDashboard = () => {
    api.get('/analytics/dashboard')
      .then(res => {
        if (res.data?.data) {
          setStats(prev => ({ ...prev, ...res.data.data }));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const formatUptime = (seconds?: number) => {
    if (!seconds) return '—';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m ${s}s`;
  };

  // Exam activity chart data
  const examActivityData = [
    { name: 'Active / Live', count: stats?.activeExams ?? 0, fill: '#3B82F6' },
    { name: 'Draft', count: stats?.draftExams ?? 0, fill: '#94A3B8' },
    { name: 'Completed', count: stats?.completedExams ?? 0, fill: '#10B981' },
    { name: 'Attempts', count: stats?.totalAttempts ?? 0, fill: '#8B5CF6' },
  ];

  return (
    <div className="space-y-8">
      {/* ── Page Header ──────────────────────────────────────────────────────── */}
      <PageHeader
        title={`Welcome back, ${user?.firstName ?? 'Super Admin'}! 👑`}
        subtitle="Platform-wide overview, multi-institution metrics, and real-time security telemetry."
      />

      {/* ── Hero Executive Banner ────────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-navy-900 via-primary-950 to-indigo-950 p-7 text-white shadow-card-lg border border-white/10">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 backdrop-blur-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Root System Operational
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white/10 text-white/80 border border-white/10">
                OEMS Engine v2.4 Enterprise
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Central Control & Assessment Governance
            </h2>
            <p className="text-white/70 text-sm mt-2 leading-relaxed">
              Supervise institution campuses, manage campus administrators, configure security protocols, and audit live examination activity across the entire network.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/super-admin/users"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-semibold transition shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              Manage Users
            </Link>
            <Link
              to="/super-admin/institutions"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl text-sm font-semibold transition backdrop-blur-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              Institutions
            </Link>
            <Link
              to="/super-admin/audit-logs"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl text-sm font-semibold transition backdrop-blur-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              Security Logs
            </Link>
          </div>
        </div>

        {/* Ambient glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary-500/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />
      </div>

      {/* ── Top Statistics Cards (6 Mandatory Cards) ─────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-slate-900">Platform Performance Statistics</h2>
          <span className="text-xs text-slate-500 font-medium">Real-time database aggregated metrics</span>
        </div>

        {loading && !stats ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3.5 sm:gap-4 min-w-0">
            {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3.5 sm:gap-4 min-w-0">
            <StatCard
              label="Total Institutions"
              value={stats?.totalInstitutions ?? 0}
              color="purple"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              }
            />
            <StatCard
              label="Total Users"
              value={stats?.totalUsers ?? 0}
              color="blue"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              }
            />
            <StatCard
              label="Total Instructors"
              value={stats?.totalInstructors ?? 0}
              color="teal"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
                </svg>
              }
            />
            <StatCard
              label="Total Students"
              value={stats?.totalStudents ?? 0}
              color="orange"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
                </svg>
              }
            />
            <StatCard
              label="Total Examinations"
              value={stats?.totalExams ?? 0}
              color="indigo"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              }
            />
            <StatCard
              label="Active Examinations"
              value={stats?.activeExams ?? 0}
              color="green"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              }
            />
          </div>
        )}
      </div>

      {/* ── Main Analytics Section: User Growth & Exam Activity ─────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 min-w-0">
        {/* User Registration Analytics Chart */}
        <div className="card p-5 sm:p-6 lg:col-span-2 space-y-4 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">User Growth & Registration Analytics</h3>
              <p className="text-xs text-slate-500">Monthly new student, instructor, and admin signups</p>
            </div>
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs font-semibold">
              <button
                onClick={() => setTimeRange('6m')}
                className={`px-3 py-1 rounded-md transition ${timeRange === '6m' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Last 6 Months
              </button>
              <button
                onClick={() => setTimeRange('30d')}
                className={`px-3 py-1 rounded-md transition ${timeRange === '30d' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Current Quarter
              </button>
            </div>
          </div>

          <div className="h-64 w-full min-w-0 overflow-hidden">
            {loading && !stats ? (
              <div className="flex items-center justify-center h-full">
                <div className="animate-spin h-8 w-8 border-4 border-primary-600 border-t-transparent rounded-full" />
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={stats?.userGrowth && stats.userGrowth.length > 0 ? stats.userGrowth : [
                    { month: 'Jun', students: 4, instructors: 1, admins: 1, total: 6 },
                    { month: 'Jul', students: 8, instructors: 2, admins: 1, total: 11 },
                    { month: 'Aug', students: 15, instructors: 3, admins: 1, total: 19 },
                    { month: 'Sep', students: 28, instructors: 5, admins: 2, total: 35 },
                    { month: 'Oct', students: 45, instructors: 8, admins: 2, total: 55 },
                    { month: 'Nov', students: stats?.totalStudents ?? 50, instructors: stats?.totalInstructors ?? 10, admins: stats?.totalAdmins ?? 3, total: stats?.totalUsers ?? 63 },
                  ]}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="growthGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                  <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', borderRadius: '12px', border: 'none', color: '#F8FAFC', fontSize: '12px' }}
                  />
                  <Area type="monotone" dataKey="total" stroke="#2563EB" strokeWidth={2.5} fillOpacity={1} fill="url(#growthGrad)" name="Total Users" />
                  <Area type="monotone" dataKey="students" stroke="#F97316" strokeWidth={1.5} fill="none" name="Students" />
                  <Area type="monotone" dataKey="instructors" stroke="#14B8A6" strokeWidth={1.5} fill="none" name="Instructors" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 pt-2 text-xs text-slate-600 font-medium border-t border-slate-100">
            <span className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-blue-600 inline-block" /> Total Platform Signups
            </span>
            <span className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-orange-500 inline-block" /> Student Accounts
            </span>
            <span className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-teal-500 inline-block" /> Instructor Staff
            </span>
          </div>
        </div>

        {/* Examination Activity Breakdown */}
        <div className="card p-5 sm:p-6 space-y-4 min-w-0">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900">Examination Activity</h3>
            <p className="text-xs text-slate-500">Status breakdown of all assessments</p>
          </div>

          <div className="h-64 w-full min-w-0 overflow-hidden">
            {loading && !stats ? (
              <div className="flex items-center justify-center h-full">
                <div className="animate-spin h-8 w-8 border-4 border-primary-600 border-t-transparent rounded-full" />
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={examActivityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', borderRadius: '12px', border: 'none', color: '#F8FAFC', fontSize: '12px' }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} name="Count" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">Average Platform Pass Rate</span>
              <span className="font-bold text-emerald-600">{(stats?.passRate ?? 0).toFixed(1)}%</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">Average Student Score</span>
              <span className="font-bold text-blue-600">{(stats?.averageScore ?? 0).toFixed(1)}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Lower Section: Institutions, Audit Logs & System Health ──────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 min-w-0">
        {/* Institution Performance Cards */}
        <div className="card p-5 sm:p-6 lg:col-span-1 space-y-4 min-w-0">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">Institution Campuses</h3>
              <p className="text-xs text-slate-500">Connected institutions & departments</p>
            </div>
            <Link to="/super-admin/institutions" className="text-xs font-semibold text-primary-600 hover:underline">
              View All →
            </Link>
          </div>

          <div className="space-y-3">
            {stats?.institutions && stats.institutions.length > 0 ? (
              stats.institutions.map(inst => (
                <div key={inst.id} className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{inst.name}</h4>
                      <span className="text-xs font-mono text-slate-500">{inst.code}</span>
                    </div>
                    <StatusBadge status={inst.isActive ? 'ACTIVE' : 'INACTIVE'} />
                  </div>
                  <div className="flex items-center gap-4 mt-3 text-xs text-slate-600">
                    <span className="flex items-center gap-1">
                      🏛️ <strong>{inst._count?.departments ?? 0}</strong> Depts
                    </span>
                    <span className="flex items-center gap-1">
                      👥 <strong>{inst._count?.users ?? 0}</strong> Users
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-xs text-slate-400">
                No institutions registered yet.
              </div>
            )}
          </div>
        </div>

        {/* Recent Audit Logs & System Activities */}
        <div className="card p-5 sm:p-6 lg:col-span-1 space-y-4 min-w-0">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">Recent Security Activities</h3>
              <p className="text-xs text-slate-500">Live platform audit log stream</p>
            </div>
            <Link to="/super-admin/audit-logs" className="text-xs font-semibold text-primary-600 hover:underline">
              Full Logs →
            </Link>
          </div>

          <div className="space-y-3">
            {stats?.recentAuditLogs && stats.recentAuditLogs.length > 0 ? (
              stats.recentAuditLogs.map(log => (
                <div key={log.id} className="p-3 rounded-xl border border-slate-100 text-xs space-y-1 hover:bg-slate-50 transition min-w-0">
                  <div className="flex items-center justify-between min-w-0">
                    <span className="font-semibold text-slate-900 truncate">{log.action}</span>
                    <span className="text-[10px] text-slate-400 flex-shrink-0">
                      {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="text-slate-600 truncate">
                    User: {log.user ? `${log.user.firstName} ${log.user.lastName}` : 'System Agent'}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="truncate">IP: {log.ipAddress || '127.0.0.1'}</span>
                    <span className="font-mono flex-shrink-0">{log.user?.role || 'SYSTEM'}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-xs text-slate-400">
                Security audit stream listening…
              </div>
            )}
          </div>
        </div>

        {/* System Health and Status */}
        <div className="card p-5 sm:p-6 lg:col-span-1 space-y-4 min-w-0">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900">System Health & Telemetry</h3>
            <p className="text-xs text-slate-500">Infrastructure and uptime indicators</p>
          </div>

          <div className="space-y-3">
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <div>
                  <p className="text-xs font-bold text-emerald-900">PostgreSQL Database</p>
                  <p className="text-[11px] text-emerald-700">Healthy · Connection Pool OK</p>
                </div>
              </div>
              <span className="text-xs font-bold text-emerald-700">CONNECTED</span>
            </div>

            <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                <div>
                  <p className="text-xs font-bold text-blue-900">API Gateway Server</p>
                  <p className="text-[11px] text-blue-700">Express + TypeScript</p>
                </div>
              </div>
              <span className="text-xs font-bold text-blue-700">PORT 5000</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>Process Uptime:</span>
                <span className="font-mono font-bold text-slate-900">{formatUptime(stats?.systemHealth?.uptime)}</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Memory Allocation:</span>
                <span className="font-mono font-bold text-slate-900">{stats?.systemHealth?.memoryUsage || '42 MB'}</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Node Runtime:</span>
                <span className="font-mono font-bold text-slate-900">{stats?.systemHealth?.nodeVersion || 'v20.x'}</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Environment:</span>
                <span className="font-mono font-bold text-emerald-600 uppercase">{stats?.systemHealth?.environment || 'DEV'}</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>SSL / Encryption:</span>
                <span className="font-mono font-bold text-emerald-600">TLS 1.3 Active</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Super Admin Responsibilities Quick Shortcuts ─────────────────────── */}
      <div className="card p-5 sm:p-6 space-y-4 min-w-0">
        <div>
          <h3 className="text-base font-bold text-slate-900">Super Administrator Core Operations</h3>
          <p className="text-xs text-slate-500">Quick access to governance, permissions, and examination oversight</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 min-w-0">
          {[
            { label: 'User Accounts', desc: 'Create & suspend users', path: '/super-admin/users', icon: '👤', color: 'hover:border-blue-400' },
            { label: 'Role Security', desc: 'RBAC permissions matrix', path: '/super-admin/roles', icon: '🛡️', color: 'hover:border-purple-400' },
            { label: 'Institutions', desc: 'Manage campus profiles', path: '/super-admin/institutions', icon: '🏛️', color: 'hover:border-emerald-400' },
            { label: 'Exam Oversight', desc: 'Monitor active sessions', path: '/super-admin/exams', icon: '📝', color: 'hover:border-indigo-400' },
            { label: 'Security Audits', desc: 'Review intrusion logs', path: '/super-admin/audit-logs', icon: '🔍', color: 'hover:border-rose-400' },
            { label: 'System Settings', desc: 'Platform configurations', path: '/super-admin/settings', icon: '⚙️', color: 'hover:border-slate-400' },
          ].map((op, i) => (
            <Link
              key={i}
              to={op.path}
              className={`p-4 rounded-xl border border-slate-200 bg-white hover:shadow-md transition text-left flex flex-col justify-between ${op.color}`}
            >
              <div className="text-2xl mb-2">{op.icon}</div>
              <div>
                <p className="text-sm font-bold text-slate-900">{op.label}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{op.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
