import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { PageHeader, StatCard, ChartCard } from '../../components/ui';
import {
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, AreaChart, Area
} from 'recharts';

const DEPT_PERFORMANCE_DATA = [
  { department: 'Computer Science', avgScore: 84.5, passRate: 91, candidates: 145 },
  { department: 'Software Eng.', avgScore: 81.2, passRate: 88, candidates: 98 },
  { department: 'Data Science', avgScore: 79.8, passRate: 85, candidates: 82 },
  { department: 'Cybersecurity', avgScore: 76.4, passRate: 82, candidates: 64 },
  { department: 'Information Tech', avgScore: 73.1, passRate: 78, candidates: 45 },
];

const GRADE_DISTRIBUTION_DATA = [
  { name: 'Grade A (85-100%)', count: 128, color: '#10B981' },
  { name: 'Grade B (70-84%)',  count: 142, color: '#3B82F6' },
  { name: 'Grade C (55-69%)',  count: 64,  color: '#F59E0B' },
  { name: 'Grade D (50-54%)',  count: 24,  color: '#8B5CF6' },
  { name: 'Grade F (<50%)',    count: 22,  color: '#EF4444' },
];

const MONTHLY_PROGRESSION_DATA = [
  { month: 'Jun', totalExams: 4,  passedPct: 82 },
  { month: 'Jul', totalExams: 7,  passedPct: 84 },
  { month: 'Aug', totalExams: 12, passedPct: 86 },
  { month: 'Sep', totalExams: 18, passedPct: 87 },
  { month: 'Oct', totalExams: 24, passedPct: 89 },
  { month: 'Nov', totalExams: 28, passedPct: 86 },
];

export const Reports: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [selectedTerm, setSelectedTerm] = useState('Fall 2026');

  useEffect(() => {
    // Optionally fetch live aggregation
    api.get('/analytics/dashboard').catch(() => {});
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleExportSummaryCSV = () => {
    const headers = ['Department', 'Average Score', 'Pass Rate (%)', 'Total Candidates'];
    const rows = DEPT_PERFORMANCE_DATA.map(d => [
      `"${d.department}"`,
      `${d.avgScore}%`,
      `${d.passRate}%`,
      d.candidates,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Academic_Performance_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Academic performance report downloaded.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Reports & Analytics"
          subtitle="Comprehensive institutional grade distributions, curriculum performance, and accreditation metrics"
          breadcrumb={[{ label: 'Admin' }, { label: 'Reports & Analytics' }]}
          className="mb-0"
        />
        <div className="flex items-center gap-2.5">
          <select
            value={selectedTerm}
            onChange={e => setSelectedTerm(e.target.value)}
            className="select text-xs sm:text-sm"
          >
            <option value="Fall 2026">Fall Term 2026</option>
            <option value="Spring 2026">Spring Term 2026</option>
            <option value="Academic Year 2025-2026">Full Year 2025-2026</option>
          </select>
          <button onClick={handleExportSummaryCSV} className="btn btn-secondary btn-sm flex items-center gap-1.5 shadow-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <span>Export CSV</span>
          </button>
          <button onClick={handlePrint} className="btn btn-primary btn-sm flex items-center gap-1.5 shadow-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard
          label="Overall Pass Rate"
          value="86.4%"
          color="green"
          trend="+2.1% vs last year"
          trendUp={true}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatCard
          label="Institutional Average"
          value="79.2%"
          color="blue"
          trend="Score across all tests"
          trendUp={true}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          }
        />
        <StatCard
          label="Honor Students (A)"
          value="128"
          color="purple"
          trend="33.6% of candidates"
          trendUp={true}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
          }
        />
        <StatCard
          label="Accredited Exams"
          value="28"
          color="teal"
          trend="Evaluated by board"
          trendUp={true}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          }
        />
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Department Performance Bar Chart */}
        <div className="lg:col-span-2">
          <ChartCard
            title="Departmental Pass Rate & Score Comparison"
            subtitle="Academic performance benchmarking by faculty division"
          >
            <div className="h-[280px] w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={DEPT_PERFORMANCE_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="department" stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', borderRadius: '8px', border: 'none', color: '#F8FAFC', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ paddingTop: 8, fontSize: '12px' }} />
                  <Bar dataKey="passRate" name="Pass Rate %" fill="#10B981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="avgScore" name="Avg Score %" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        {/* Grade Distribution Donut */}
        <div>
          <ChartCard
            title="Grade Distribution"
            subtitle="Letter grade dispersion across 380 examinees"
          >
            <div className="h-[200px] w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={GRADE_DISTRIBUTION_DATA}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="count"
                  >
                    {GRADE_DISTRIBUTION_DATA.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', borderRadius: '8px', border: 'none', color: '#F8FAFC', fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs">
              {GRADE_DISTRIBUTION_DATA.map(g => (
                <div key={g.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: g.color }} />
                    <span className="text-slate-600">{g.name}</span>
                  </div>
                  <span className="font-bold text-slate-800">{g.count}</span>
                </div>
              ))}
            </div>
          </ChartCard>
        </div>
      </div>

      {/* Monthly Exam Progression */}
      <ChartCard
        title="Term Progression & Success Trajectory"
        subtitle="Tracking total exam deliveries and monthly pass-rate stability"
      >
        <div className="h-[220px] w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={MONTHLY_PROGRESSION_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="passRateGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis dataKey="month" stroke="#94A3B8" fontSize={12} tickLine={false} />
              <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0F172A', borderRadius: '8px', border: 'none', color: '#F8FAFC', fontSize: '12px' }}
              />
              <Legend wrapperStyle={{ paddingTop: 8, fontSize: '12px' }} />
              <Area type="monotone" dataKey="passedPct" name="Passing Rate %" stroke="#10B981" strokeWidth={2.5} fillOpacity={1} fill="url(#passRateGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      {/* Department Breakdown Table */}
      <div className="card overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Academic Division Scoreboard</h3>
            <p className="text-xs text-slate-500 mt-0.5">Summary metrics audited for institutional accreditation</p>
          </div>
          <span className="badge badge-primary text-xs">Official Audit</span>
        </div>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Department</th>
                <th>Candidate Count</th>
                <th>Average Score</th>
                <th>Passing Rate</th>
                <th>Accreditation Standing</th>
              </tr>
            </thead>
            <tbody>
              {DEPT_PERFORMANCE_DATA.map((dept, idx) => (
                <tr key={dept.department}>
                  <td>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400 font-mono text-xs w-5">#{idx + 1}</span>
                      <span className="font-semibold text-slate-900 text-sm">{dept.department}</span>
                    </div>
                  </td>
                  <td>
                    <span className="text-xs font-semibold text-slate-800">{dept.candidates} examinees</span>
                  </td>
                  <td>
                    <span className="font-bold text-xs text-primary-600">{dept.avgScore}%</span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${dept.passRate}%` }} />
                      </div>
                      <span className="font-bold text-xs text-emerald-600">{dept.passRate}%</span>
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-green text-xs">Tier-1 Exemplary</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;
