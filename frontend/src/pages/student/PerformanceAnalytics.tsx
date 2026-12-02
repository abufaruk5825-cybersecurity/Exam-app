import React from 'react';
import { PageHeader } from '../../components/ui';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts';

const PROGRESS_TREND = [
  { term: 'Quiz 1', myScore: 78, cohortAverage: 72 },
  { term: 'Midterm 1', myScore: 84, cohortAverage: 75 },
  { term: 'Assignment 1', myScore: 90, cohortAverage: 78 },
  { term: 'Quiz 2', myScore: 88, cohortAverage: 76 },
  { term: 'Project Eval', myScore: 92, cohortAverage: 80 },
  { term: 'Quiz 3', myScore: 85, cohortAverage: 77 },
  { term: 'Midterm 2', myScore: 94, cohortAverage: 79 },
];

const SUBJECT_PERFORMANCE = [
  { subject: 'Distributed Systems', score: 85, cohort: 76 },
  { subject: 'Deep Learning', score: 76, cohort: 73 },
  { subject: 'Data Structures', score: 95, cohort: 79 },
  { subject: 'Quantum Info', score: 82, cohort: 70 },
  { subject: 'Digital Ethics', score: 88, cohort: 82 },
];

const PerformanceAnalytics: React.FC = () => {
  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        title="Personal Performance Analytics"
        subtitle="Comprehensive review of your examination scores, syllabus mastery, percentile rank, and cohort benchmarks."
        breadcrumb={[{ label: 'Student' }, { label: 'Performance Analytics' }]}
      />

      {/* Top Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card p-4 border-l-4 border-l-blue-600 bg-white">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Cumulative GPA / Avg</p>
          <p className="text-2xl font-black text-slate-900 mt-1">84.5%</p>
          <span className="text-[10px] text-blue-600 font-semibold">Equivalent: 3.78 GPA</span>
        </div>

        <div className="card p-4 border-l-4 border-l-emerald-600 bg-white">
          <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">Pass Rate</p>
          <p className="text-2xl font-black text-emerald-900 mt-1">100%</p>
          <span className="text-[10px] text-emerald-600 font-medium">8 of 8 exams cleared</span>
        </div>

        <div className="card p-4 border-l-4 border-l-purple-600 bg-white">
          <p className="text-[11px] font-bold text-purple-700 uppercase tracking-wider">Class Percentile</p>
          <p className="text-2xl font-black text-purple-900 mt-1">Top 8%</p>
          <span className="text-[10px] text-purple-600 font-medium">92nd percentile cohort</span>
        </div>

        <div className="card p-4 border-l-4 border-l-amber-500 bg-white">
          <p className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">Highest Distinction</p>
          <p className="text-2xl font-black text-amber-900 mt-1">95.0%</p>
          <span className="text-[10px] text-amber-600 font-medium">CS-201 Data Structures</span>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Score Progression Trend */}
        <div className="card p-5 bg-white space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900">Score Progression Over Time</h3>
            <p className="text-xs text-slate-500">Longitudinal examination performance vs cohort average</p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={PROGRESS_TREND} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="progGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="term" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis domain={[50, 100]} stroke="#94A3B8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderRadius: '12px', border: 'none', color: '#F8FAFC', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="myScore" stroke="#2563EB" strokeWidth={2.5} fill="url(#progGrad)" name="My Score %" />
                <Area type="monotone" dataKey="cohortAverage" stroke="#94A3B8" strokeWidth={1.5} strokeDasharray="4 4" fill="none" name="Cohort Average %" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-center gap-6 pt-2 text-xs text-slate-600 font-medium border-t border-slate-100">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-blue-600 inline-block" /> My Score
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-1 bg-slate-400 inline-block" /> Class Average
            </span>
          </div>
        </div>

        {/* Subject-Wise Competency */}
        <div className="card p-5 bg-white space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900">Subject-Wise Competency Comparison</h3>
            <p className="text-xs text-slate-500">Academic mastery distribution across enrolled disciplines</p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={SUBJECT_PERFORMANCE} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="subject" stroke="#94A3B8" fontSize={10} tickLine={false} />
                <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderRadius: '12px', border: 'none', color: '#F8FAFC', fontSize: '12px' }}
                />
                <Legend />
                <Bar dataKey="score" fill="#2563EB" radius={[4, 4, 0, 0]} name="My Score %" />
                <Bar dataKey="cohort" fill="#CBD5E1" radius={[4, 4, 0, 0]} name="Cohort Avg %" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <p className="text-xs text-slate-500 text-center border-t border-slate-100 pt-2">
            Highest relative strength: <strong>Data Structures (+16% vs cohort)</strong>
          </p>
        </div>

      </div>
    </div>
  );
};

export default PerformanceAnalytics;
