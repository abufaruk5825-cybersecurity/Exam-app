import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { Link } from 'react-router-dom';
import { StatCard, ChartCard, PageHeader, StatusBadge } from '../../components/ui';
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';

interface DashboardStats {
  totalStudents: number;
  totalInstructors: number;
  totalCourses: number;
  totalExams: number;
  upcomingExams: number;
  completedExams: number;
  passRate: number;
  averageScore: number;
}

const DEFAULT_ENROLLMENT_TREND = [
  { month: 'Jun', students: 45, instructors: 4 },
  { month: 'Jul', students: 78, instructors: 6 },
  { month: 'Aug', students: 120, instructors: 11 },
  { month: 'Sep', students: 210, instructors: 18 },
  { month: 'Oct', students: 295, instructors: 24 },
  { month: 'Nov', students: 380, instructors: 32 },
];

const DEFAULT_PERFORMANCE_ANALYTICS = [
  { exam: 'CS-101 Midterm', avgScore: 78.4, passCount: 92, failCount: 14 },
  { exam: 'SWE-204 Quiz 1', avgScore: 84.2, passCount: 110, failCount: 8 },
  { exam: 'DATA-301 Midterm', avgScore: 71.8, passCount: 65, failCount: 19 },
  { exam: 'NET-402 Final', avgScore: 81.5, passCount: 88, failCount: 11 },
  { exam: 'AI-450 Quiz 2', avgScore: 89.0, passCount: 74, failCount: 5 },
];

const DEFAULT_COURSE_DISTRIBUTION = [
  { name: 'Computer Science', value: 14, color: '#3B82F6' },
  { name: 'Data & AI', value: 9, color: '#10B981' },
  { name: 'Software Eng.', value: 8, color: '#8B5CF6' },
  { name: 'Cybersecurity', value: 6, color: '#F59E0B' },
  { name: 'Information Tech', value: 5, color: '#EC4899' },
];

const DEFAULT_UPCOMING_EXAMS = [
  {
    id: 'ex_up_1',
    title: 'CS-401 Distributed Systems Midterm',
    course: 'CS-401 Distributed Systems',
    date: 'Dec 02, 2026',
    time: '09:00 AM - 11:00 AM',
    duration: '120 min',
    registeredCount: 84,
    status: 'SCHEDULED',
  },
  {
    id: 'ex_up_2',
    title: 'SWE-302 Cloud Native Architectures',
    course: 'SWE-302 Cloud Computing',
    date: 'Dec 04, 2026',
    time: '02:00 PM - 03:30 PM',
    duration: '90 min',
    registeredCount: 62,
    status: 'SCHEDULED',
  },
  {
    id: 'ex_up_3',
    title: 'DATA-201 Advanced SQL & Relational Models',
    course: 'DATA-201 Database Engineering',
    date: 'Dec 07, 2026',
    time: '10:00 AM - 11:30 AM',
    duration: '90 min',
    registeredCount: 110,
    status: 'DRAFT',
  },
  {
    id: 'ex_up_4',
    title: 'SEC-450 Ethical Hacking & Penetration Testing',
    course: 'SEC-450 Network Defense',
    date: 'Dec 10, 2026',
    time: '01:00 PM - 03:00 PM',
    duration: '120 min',
    registeredCount: 45,
    status: 'SCHEDULED',
  },
];

const DEFAULT_RECENT_STUDENTS = [
  { id: 'usr_s_1', name: 'Alex Morgan', email: 'alex.m@campus.edu', department: 'Computer Science', joined: 'Today, 08:30 AM', status: 'Active' },
  { id: 'usr_s_2', name: 'Liam Davies', email: 'liam.d@campus.edu', department: 'Software Engineering', joined: 'Yesterday', status: 'Active' },
  { id: 'usr_s_3', name: 'Sophia Chen', email: 'sophia.c@campus.edu', department: 'Data Science', joined: 'Nov 26, 2026', status: 'Active' },
  { id: 'usr_s_4', name: 'Marcus Taylor', email: 'marcus.t@campus.edu', department: 'Cybersecurity', joined: 'Nov 25, 2026', status: 'Active' },
  { id: 'usr_s_5', name: 'Emily Watson', email: 'emily.w@campus.edu', department: 'Information Tech', joined: 'Nov 24, 2026', status: 'Inactive' },
];

const DEFAULT_RECENT_ACTIVITIES = [
  { id: 'act_1', action: 'Exam Attempt Submitted', detail: 'Marcus Taylor completed CS-101 Midterm (Score: 88%)', time: '12 min ago', type: 'success' },
  { id: 'act_2', action: 'Proctor Alert Triggered', detail: 'Fullscreen exit detected for student ID #10492 on SWE-204 Quiz', time: '28 min ago', type: 'warning' },
  { id: 'act_3', action: 'New Exam Published', detail: 'Dr. Sarah Jenkins published CS-401 Distributed Systems Midterm', time: '1 hour ago', type: 'info' },
  { id: 'act_4', action: 'Course Enrollment', detail: '14 new students enrolled in DATA-201 Database Engineering', time: '2 hours ago', type: 'primary' },
  { id: 'act_5', action: 'Grade Released', detail: 'Results for NET-402 Final Exam verified and made public', time: '4 hours ago', type: 'success' },
];

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalStudents: 380,
    totalInstructors: 32,
    totalCourses: 42,
    totalExams: 28,
    upcomingExams: 7,
    completedExams: 19,
    passRate: 86.4,
    averageScore: 79.2,
  });

  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

  useEffect(() => {
    let isMounted = true;
    api.get('/analytics/dashboard')
      .then(res => {
        if (!isMounted) return;
        const d = res.data.data;
        if (d) {
          setStats(prev => ({
            ...prev,
            totalStudents: d.totalStudents ?? prev.totalStudents,
            totalInstructors: d.totalInstructors ?? prev.totalInstructors,
            totalCourses: d.totalCourses ?? prev.totalCourses,
            totalExams: d.totalExams ?? prev.totalExams,
            upcomingExams: d.upcomingExams ?? prev.upcomingExams,
            completedExams: d.completedExams ?? prev.completedExams,
            passRate: d.passRate ? Math.round(d.passRate * 10) / 10 : prev.passRate,
            averageScore: d.averageScore ? Math.round(d.averageScore * 10) / 10 : prev.averageScore,
          }));
        }
      })
      .catch(() => {
        // Keep resilient demo statistics
      });

    return () => { isMounted = false; };
  }, []);

  return (
    <div className="space-y-7">
      {/* Top Banner & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <PageHeader
            title={`Welcome back, ${user?.firstName ?? 'Campus Admin'}!`}
            subtitle="Campus Administrative Console & Live Examination Operations Hub"
            className="mb-0"
          />
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-slate-600 bg-white border border-slate-200/80 rounded-xl px-4 py-2 shadow-sm flex-shrink-0">
            <svg className="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="font-semibold text-slate-800">{dateStr}</span>
          </div>
          <Link
            to="/admin/examinations"
            className="btn btn-primary btn-sm flex items-center gap-1.5 shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Schedule Exam</span>
          </Link>
        </div>
      </div>

      {/* ─── Top 6 Statistics Cards ────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
        <StatCard
          label="Total Students"
          value={stats.totalStudents}
          trend="+14% this term"
          trendUp={true}
          color="orange"
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
                d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
            </svg>
          }
        />
        <StatCard
          label="Total Instructors"
          value={stats.totalInstructors}
          color="green"
          trend="Certified staff"
          trendUp={true}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
                d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
            </svg>
          }
        />
        <StatCard
          label="Total Courses"
          value={stats.totalCourses}
          color="blue"
          trend="Active syllabus"
          trendUp={true}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          }
        />
        <StatCard
          label="Total Exams"
          value={stats.totalExams}
          color="purple"
          trend="All terms"
          trendUp={true}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          }
        />
        <StatCard
          label="Upcoming Exams"
          value={stats.upcomingExams}
          color="teal"
          trend="Next 14 days"
          trendUp={true}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          }
        />
        <StatCard
          label="Completed Exams"
          value={stats.completedExams}
          color="indigo"
          trend="Evaluated"
          trendUp={true}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
      </div>

      {/* ─── Main Charts Section ─────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Student Enrollment Chart */}
        <div className="lg:col-span-2">
          <ChartCard
            title="Student Enrollment & Growth Trends"
            subtitle="Monthly student and instructor onboarding progress"
            headerActions={
              <span className="text-xs font-semibold px-2.5 py-1 bg-primary-50 text-primary-700 rounded-lg border border-primary-200">
                Current Academic Year
              </span>
            }
          >
            <div className="h-[280px] w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={DEFAULT_ENROLLMENT_TREND} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="studentEnrollmentGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="instructorGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="month" stroke="#94A3B8" fontSize={12} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', borderRadius: '8px', border: 'none', color: '#F8FAFC', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ paddingTop: 10, fontSize: '12px' }} />
                  <Area type="monotone" dataKey="students" name="Students Enrolled" stroke="#3B82F6" strokeWidth={2.5} fillOpacity={1} fill="url(#studentEnrollmentGrad)" />
                  <Area type="monotone" dataKey="instructors" name="Instructors" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#instructorGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        {/* Course Distribution */}
        <div className="space-y-6">
          <ChartCard
            title="Course Distribution by Dept."
            subtitle="Academic departmental weighting"
          >
            <div className="h-[210px] w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={DEFAULT_COURSE_DISTRIBUTION}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {DEFAULT_COURSE_DISTRIBUTION.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', borderRadius: '8px', border: 'none', color: '#F8FAFC', fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs">
              {DEFAULT_COURSE_DISTRIBUTION.slice(0, 4).map((d) => (
                <div key={d.name} className="flex items-center gap-1.5 truncate">
                  <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: d.color }} />
                  <span className="text-slate-600 truncate">{d.name}</span>
                  <span className="font-semibold text-slate-800 ml-auto">{d.value}</span>
                </div>
              ))}
            </div>
          </ChartCard>
        </div>
      </div>

      {/* ─── Exam Performance Analytics & Pass/Fail Metrics ─────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ChartCard
            title="Examination Performance Analytics"
            subtitle="Pass vs Fail outcome and average test scores across recent exams"
          >
            <div className="h-[260px] w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={DEFAULT_PERFORMANCE_ANALYTICS} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="exam" stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', borderRadius: '8px', border: 'none', color: '#F8FAFC', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ paddingTop: 8, fontSize: '12px' }} />
                  <Bar dataKey="passCount" name="Passed" fill="#10B981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="failCount" name="Failed" fill="#EF4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        {/* Pass/Fail Statistics Summary Card */}
        <div className="card p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-semibold text-slate-900">Pass/Fail Statistics</h3>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                Institutional
              </span>
            </div>
            <div className="mt-5 text-center">
              <p className="text-4xl font-black text-slate-900">{stats.passRate}%</p>
              <p className="text-xs text-slate-500 font-medium mt-1">Average Platform Passing Rate</p>
            </div>

            <div className="space-y-3.5 mt-6">
              <div>
                <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
                  <span>Passing Score Ratio</span>
                  <span className="text-emerald-600 font-bold">{stats.passRate}%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${stats.passRate}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
                  <span>Average Test Score</span>
                  <span className="text-primary-600 font-bold">{stats.averageScore}/100</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-primary-600 rounded-full" style={{ width: `${stats.averageScore}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-slate-600 mb-1">
                  <span>Completion On Time</span>
                  <span className="text-purple-600 font-bold">94.2%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-purple-600 rounded-full" style={{ width: '94.2%' }} />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between text-xs text-slate-500">
            <span>Verified Results: <strong>342</strong></span>
            <Link to="/admin/reports" className="text-primary-600 font-semibold hover:underline">
              Detailed Analytics &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* ─── Upcoming Examination Schedule ─────────────────────────────────── */}
      <div className="card overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Upcoming Examination Schedule</h3>
            <p className="text-xs text-slate-500 mt-0.5">Scheduled and published exams in your campus</p>
          </div>
          <Link
            to="/admin/examinations"
            className="text-xs font-semibold text-primary-600 hover:text-primary-700 hover:underline flex items-center gap-1"
          >
            <span>View All Exams</span>
            <span>&rarr;</span>
          </Link>
        </div>

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Examination Title</th>
                <th>Course</th>
                <th>Scheduled Window</th>
                <th>Duration</th>
                <th>Candidates</th>
                <th>Status</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {DEFAULT_UPCOMING_EXAMS.map(ex => (
                <tr key={ex.id}>
                  <td>
                    <span className="font-semibold text-slate-900 block truncate max-w-xs">{ex.title}</span>
                  </td>
                  <td>
                    <span className="text-xs text-slate-600">{ex.course}</span>
                  </td>
                  <td>
                    <div className="text-xs">
                      <p className="font-medium text-slate-800">{ex.date}</p>
                      <p className="text-slate-400">{ex.time}</p>
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-gray text-xs">{ex.duration}</span>
                  </td>
                  <td>
                    <span className="text-xs font-semibold text-slate-700">{ex.registeredCount} enrolled</span>
                  </td>
                  <td>
                    <span className={`badge ${ex.status === 'SCHEDULED' ? 'badge-blue' : 'badge-yellow'}`}>
                      {ex.status}
                    </span>
                  </td>
                  <td className="text-right">
                    <Link
                      to={`/admin/examinations`}
                      className="btn btn-secondary btn-xs inline-flex items-center"
                    >
                      Manage
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─── Two-Column: Recent Student Registrations & Recent Activities ─────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Student Registrations */}
        <div className="card overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Recent Student Registrations</h3>
              <p className="text-xs text-slate-500 mt-0.5">Newly enrolled campus learners</p>
            </div>
            <Link to="/admin/students" className="text-xs font-semibold text-primary-600 hover:underline">
              Manage Students &rarr;
            </Link>
          </div>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Department</th>
                  <th>Joined</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {DEFAULT_RECENT_STUDENTS.map(s => (
                  <tr key={s.id}>
                    <td>
                      <div>
                        <p className="font-semibold text-slate-900 text-xs sm:text-sm">{s.name}</p>
                        <p className="text-[11px] text-slate-400">{s.email}</p>
                      </div>
                    </td>
                    <td>
                      <span className="text-xs text-slate-600">{s.department}</span>
                    </td>
                    <td>
                      <span className="text-xs text-slate-400">{s.joined}</span>
                    </td>
                    <td>
                      <StatusBadge status={s.status.toUpperCase()} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Examination Activities */}
        <div className="card p-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Recent Examination Activities</h3>
              <p className="text-xs text-slate-500 mt-0.5">Audit events, submissions & proctor alerts</p>
            </div>
            <span className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold bg-emerald-50 px-2.5 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Live Monitor
            </span>
          </div>

          <div className="space-y-4">
            {DEFAULT_RECENT_ACTIVITIES.map(act => (
              <div key={act.id} className="flex items-start gap-3 text-xs">
                <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                  act.type === 'success' ? 'bg-emerald-500' :
                  act.type === 'warning' ? 'bg-amber-500' :
                  act.type === 'info' ? 'bg-blue-500' : 'bg-purple-500'
                }`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-slate-800 truncate">{act.action}</p>
                    <span className="text-[10px] text-slate-400 flex-shrink-0">{act.time}</span>
                  </div>
                  <p className="text-slate-500 mt-0.5 leading-relaxed">{act.detail}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500">Proctoring engine active</span>
            <Link to="/admin/results" className="text-xs text-primary-600 font-semibold hover:underline">
              View Results Stream &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
