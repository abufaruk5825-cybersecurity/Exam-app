import React, { useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { PageHeader } from '../../components/ui';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
  PieChart, Pie, Cell
} from 'recharts';

interface CourseReportSummary {
  courseCode: string;
  courseName: string;
  enrolledStudents: number;
  totalExams: number;
  avgScore: number;
  passRate: number;
  highestScore: number;
  lowestScore: number;
}

const DEFAULT_COURSE_REPORTS: CourseReportSummary[] = [
  {
    courseCode: 'CS-401',
    courseName: 'Distributed Systems & Cloud Architecture',
    enrolledStudents: 148,
    totalExams: 5,
    avgScore: 78.6,
    passRate: 92.4,
    highestScore: 98,
    lowestScore: 52,
  },
  {
    courseCode: 'CS-482',
    courseName: 'Advanced Machine Learning & Deep Neural Nets',
    enrolledStudents: 95,
    totalExams: 4,
    avgScore: 74.2,
    passRate: 88.5,
    highestScore: 96,
    lowestScore: 48,
  },
  {
    courseCode: 'CS-201',
    courseName: 'Data Structures & Algorithmic Analysis',
    enrolledStudents: 120,
    totalExams: 6,
    avgScore: 82.1,
    passRate: 94.0,
    highestScore: 100,
    lowestScore: 56,
  },
  {
    courseCode: 'PHYS-510',
    courseName: 'Quantum Information & Computation',
    enrolledStudents: 48,
    totalExams: 3,
    avgScore: 75.8,
    passRate: 86.2,
    highestScore: 94,
    lowestScore: 50,
  },
];

const PIE_DATA = [
  { name: 'Passed First Attempt', value: 312, color: '#10B981' },
  { name: 'Remediation Passed', value: 42, color: '#3B82F6' },
  { name: 'Below Passing Grade', value: 18, color: '#EF4444' },
];

export const InstructorReports: React.FC = () => {
  const [courses] = useState<CourseReportSummary[]>(DEFAULT_COURSE_REPORTS);
  const [selectedTerm, setSelectedTerm] = useState('2025-2026 Fall');

  const exportCSV = () => {
    const headers = ['Course Code', 'Course Name', 'Enrolled Students', 'Total Exams', 'Average Score %', 'Pass Rate %', 'Highest Score', 'Lowest Score'];
    const rows = courses.map(c => [
      c.courseCode,
      c.courseName,
      c.enrolledStudents,
      c.totalExams,
      `${c.avgScore}%`,
      `${c.passRate}%`,
      c.highestScore,
      c.lowestScore,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.map(x => `"${x}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `instructor_course_report_${selectedTerm.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Course performance report exported to CSV');
  };

  return (
    <div className="space-y-6 max-w-full">
      {/* ── Page Header ────────────────────────────────────────────── */}
      <PageHeader
        title="Reports & Analytics"
        subtitle="Comprehensive academic reports, student grade distributions, course passing ratios, and accreditation exports."
        actions={
          <div className="flex items-center gap-2.5">
            <select
              value={selectedTerm}
              onChange={e => setSelectedTerm(e.target.value)}
              className="select select-sm text-xs bg-white"
            >
              <option value="2025-2026 Fall">2025-2026 Fall</option>
              <option value="2024-2025 Spring">2024-2025 Spring</option>
              <option value="2024-2025 Fall">2024-2025 Fall</option>
            </select>

            <button
              onClick={exportCSV}
              className="btn btn-primary btn-sm flex items-center gap-1.5 shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>Export Report (CSV)</span>
            </button>
          </div>
        }
      />

      {/* ── Charts Row ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Course Benchmark Comparisons (8 cols) */}
        <div className="card p-5 lg:col-span-8">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Course Average & Pass Rate Comparisons</h3>
              <p className="text-xs text-slate-500 mt-0.5">Average scores vs pass rates across all assigned curriculums</p>
            </div>
            <span className="badge badge-blue text-[10px]">{selectedTerm}</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={courses} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="courseCode" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderRadius: 8, color: '#fff', fontSize: 12, border: 'none' }}
                />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                <Bar dataKey="avgScore" name="Average Score (%)" fill="#4F46E5" radius={[4, 4, 0, 0]} />
                <Bar dataKey="passRate" name="Passing Rate (%)" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Global Student Outcome Breakdown (4 cols) */}
        <div className="card p-5 lg:col-span-4 flex flex-col justify-between">
          <div>
            <div className="pb-3 border-b border-slate-100 mb-3">
              <h3 className="text-sm font-bold text-slate-900">Student Outcome Distribution</h3>
              <p className="text-xs text-slate-500 mt-0.5">Aggregate examination success rate</p>
            </div>

            <div className="h-44 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={PIE_DATA}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {PIE_DATA.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', borderRadius: 8, color: '#fff', fontSize: 12, border: 'none' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2 mt-2">
              {PIE_DATA.map(item => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-slate-700">{item.name}</span>
                  </div>
                  <span className="font-bold text-slate-900">{item.value} students</span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 mt-3 text-center">
            <span className="text-[11px] text-slate-400">Institutional Audit Compliance: 99.4%</span>
          </div>
        </div>
      </div>

      {/* ── Detailed Course Performance Table ────────────────────────── */}
      <div className="card overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Curriculum Assessment Summary ({courses.length} Courses)
          </h3>
        </div>

        <div className="overflow-x-auto min-w-0">
          <table className="table">
            <thead>
              <tr>
                <th>Course</th>
                <th>Enrolled Seats</th>
                <th>Total Assessments</th>
                <th>Class Average</th>
                <th>Passing Rate</th>
                <th>Highest Score</th>
                <th>Lowest Score</th>
              </tr>
            </thead>
            <tbody>
              {courses.map(c => (
                <tr key={c.courseCode} className="hover:bg-slate-50/70 transition">
                  <td>
                    <div>
                      <span className="badge badge-blue text-[10px] mr-1.5">{c.courseCode}</span>
                      <span className="text-xs font-bold text-slate-900">{c.courseName}</span>
                    </div>
                  </td>
                  <td className="text-xs font-semibold text-slate-700">{c.enrolledStudents} students</td>
                  <td className="text-xs font-semibold text-slate-700">{c.totalExams} tests</td>
                  <td>
                    <span className="text-xs font-black text-indigo-700">{c.avgScore}%</span>
                  </td>
                  <td>
                    <span className="text-xs font-black text-emerald-700">{c.passRate}%</span>
                  </td>
                  <td>
                    <span className="text-xs font-bold text-emerald-800">{c.highestScore}%</span>
                  </td>
                  <td>
                    <span className="text-xs font-bold text-rose-800">{c.lowestScore}%</span>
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

export default InstructorReports;
