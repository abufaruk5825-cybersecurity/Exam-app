import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { PageHeader } from '../../components/ui';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, CartesianGrid
} from 'recharts';

interface StatMetrics {
  myCourses: number;
  totalStudents: number;
  createdExams: number;
  upcomingExams: number;
  completedExams: number;
  pendingEvaluations: number;
}

interface PerformanceMetric {
  exam: string;
  avgScore: number;
  passingScore: number;
  totalCandidates: number;
}

interface RecentSubmission {
  id: string;
  studentName: string;
  studentEmail: string;
  examTitle: string;
  courseCode: string;
  submittedAt: string;
  score?: number;
  totalMarks: number;
  status: 'GRADED' | 'PENDING_EVALUATION' | 'IN_PROGRESS';
}

interface PendingGradingItem {
  id: string;
  submissionId: string;
  studentName: string;
  examTitle: string;
  courseCode: string;
  pendingCount: number; // subjective questions needing manual grading
  submittedAt: string;
}

interface UpcomingExamItem {
  id: string;
  title: string;
  courseName: string;
  courseCode: string;
  startTime: string;
  durationMinutes: number;
  enrolledCandidates: number;
  status: 'SCHEDULED' | 'ACTIVE';
}

interface CoursePerformance {
  id: string;
  name: string;
  code: string;
  enrolledStudents: number;
  activeExams: number;
  avgScore: number;
  passRate: number;
}

const DEFAULT_METRICS: StatMetrics = {
  myCourses: 4,
  totalStudents: 312,
  createdExams: 14,
  upcomingExams: 3,
  completedExams: 9,
  pendingEvaluations: 6,
};

const DEFAULT_EXAM_PERFORMANCE: PerformanceMetric[] = [
  { exam: 'Quiz 1: Dist. Memory', avgScore: 84.5, passingScore: 60, totalCandidates: 82 },
  { exam: 'Midterm: Consensus', avgScore: 76.2, passingScore: 60, totalCandidates: 140 },
  { exam: 'Quiz 2: Raft Algorithm', avgScore: 88.0, passingScore: 65, totalCandidates: 79 },
  { exam: 'ML Lab: Backprop', avgScore: 71.4, passingScore: 55, totalCandidates: 95 },
  { exam: 'Final: Deep Networks', avgScore: 79.8, passingScore: 60, totalCandidates: 110 },
];

const DEFAULT_UPCOMING_EXAMS: UpcomingExamItem[] = [
  {
    id: 'exm_02',
    title: 'Final Examination: Deep Learning Architectures',
    courseName: 'Advanced Machine Learning & Deep Neural Nets',
    courseCode: 'CS-482',
    startTime: '2026-12-05T10:00:00.000Z',
    durationMinutes: 120,
    enrolledCandidates: 115,
    status: 'SCHEDULED',
  },
  {
    id: 'exm_04',
    title: 'Quantum Decoherence & Simulation Quiz',
    courseName: 'Quantum Information & Computation',
    courseCode: 'PHYS-510',
    startTime: '2026-12-08T14:00:00.000Z',
    durationMinutes: 60,
    enrolledCandidates: 48,
    status: 'SCHEDULED',
  },
  {
    id: 'exm_06',
    title: 'Distributed Storage & Paxos Evaluation',
    courseName: 'Distributed Systems & Cloud Architecture',
    courseCode: 'CS-401',
    startTime: '2026-12-12T09:30:00.000Z',
    durationMinutes: 90,
    enrolledCandidates: 148,
    status: 'SCHEDULED',
  },
];

const DEFAULT_RECENT_SUBMISSIONS: RecentSubmission[] = [
  {
    id: 'sub_01',
    studentName: 'Alex Rivera',
    studentEmail: 'student@oems.com',
    examTitle: 'Midterm Assessment: Consensus Protocols',
    courseCode: 'CS-401',
    submittedAt: '2026-11-28T09:15:00.000Z',
    score: 86,
    totalMarks: 100,
    status: 'GRADED',
  },
  {
    id: 'sub_02',
    studentName: 'Maya Lin',
    studentEmail: 'm.lin@stanford.edu',
    examTitle: 'Midterm Assessment: Consensus Protocols',
    courseCode: 'CS-401',
    submittedAt: '2026-11-28T08:40:00.000Z',
    score: undefined,
    totalMarks: 100,
    status: 'PENDING_EVALUATION',
  },
  {
    id: 'sub_03',
    studentName: 'James Wilson',
    studentEmail: 'j.wilson@berkeley.edu',
    examTitle: 'Diagnostic Quiz: Graph Traversal',
    courseCode: 'CS-201',
    submittedAt: '2026-11-27T22:30:00.000Z',
    score: 42,
    totalMarks: 50,
    status: 'GRADED',
  },
  {
    id: 'sub_04',
    studentName: 'Sofia Chen',
    studentEmail: 's.chen@mit.edu',
    examTitle: 'Midterm Assessment: Consensus Protocols',
    courseCode: 'CS-401',
    submittedAt: '2026-11-27T20:10:00.000Z',
    score: undefined,
    totalMarks: 100,
    status: 'PENDING_EVALUATION',
  },
  {
    id: 'sub_05',
    studentName: 'Liam Davis',
    studentEmail: 'l.davis@oxford.ac.uk',
    examTitle: 'Quantum Decoherence Quiz',
    courseCode: 'PHYS-510',
    submittedAt: '2026-11-27T18:05:00.000Z',
    score: 54,
    totalMarks: 60,
    status: 'GRADED',
  },
];

const DEFAULT_PENDING_GRADING: PendingGradingItem[] = [
  {
    id: 'pg_01',
    submissionId: 'sub_02',
    studentName: 'Maya Lin',
    examTitle: 'Midterm Assessment: Consensus Protocols',
    courseCode: 'CS-401',
    pendingCount: 2,
    submittedAt: '2026-11-28T08:40:00.000Z',
  },
  {
    id: 'pg_02',
    submissionId: 'sub_04',
    studentName: 'Sofia Chen',
    examTitle: 'Midterm Assessment: Consensus Protocols',
    courseCode: 'CS-401',
    pendingCount: 2,
    submittedAt: '2026-11-27T20:10:00.000Z',
  },
  {
    id: 'pg_03',
    submissionId: 'sub_07',
    studentName: 'Daniel Kim',
    examTitle: 'Final Essay: Fault Tolerant Architecture',
    courseCode: 'CS-401',
    pendingCount: 1,
    submittedAt: '2026-11-27T14:30:00.000Z',
  },
  {
    id: 'pg_04',
    submissionId: 'sub_09',
    studentName: 'Emma Watson',
    examTitle: 'Advanced Neural Nets Theory',
    courseCode: 'CS-482',
    pendingCount: 3,
    submittedAt: '2026-11-26T16:00:00.000Z',
  },
];

const DEFAULT_COURSE_PERFORMANCE: CoursePerformance[] = [
  {
    id: 'crs_01',
    name: 'Distributed Systems & Cloud Architecture',
    code: 'CS-401',
    enrolledStudents: 148,
    activeExams: 2,
    avgScore: 78.6,
    passRate: 92.4,
  },
  {
    id: 'crs_02',
    name: 'Advanced Machine Learning & Deep Neural Nets',
    code: 'CS-482',
    enrolledStudents: 95,
    activeExams: 1,
    avgScore: 74.2,
    passRate: 88.5,
  },
  {
    id: 'crs_03',
    name: 'Data Structures & Algorithmic Analysis',
    code: 'CS-201',
    enrolledStudents: 120,
    activeExams: 1,
    avgScore: 82.1,
    passRate: 94.0,
  },
  {
    id: 'crs_04',
    name: 'Quantum Information & Computation',
    code: 'PHYS-510',
    enrolledStudents: 48,
    activeExams: 1,
    avgScore: 75.8,
    passRate: 86.2,
  },
];

const GRADE_DISTRIBUTION = [
  { grade: 'A (90-100%)', count: 124, percentage: 39.7, color: '#10B981' },
  { grade: 'B (80-89%)', count: 98, percentage: 31.4, color: '#3B82F6' },
  { grade: 'C (70-79%)', count: 54, percentage: 17.3, color: '#F59E0B' },
  { grade: 'D (60-69%)', count: 24, percentage: 7.7, color: '#8B5CF6' },
  { grade: 'F (<60%)', count: 12, percentage: 3.8, color: '#EF4444' },
];

export const InstructorDashboard: React.FC = () => {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<StatMetrics>(DEFAULT_METRICS);
  const [examPerformance] = useState<PerformanceMetric[]>(DEFAULT_EXAM_PERFORMANCE);
  const [upcomingExams, setUpcomingExams] = useState<UpcomingExamItem[]>(DEFAULT_UPCOMING_EXAMS);
  const [recentSubmissions, setRecentSubmissions] = useState<RecentSubmission[]>(DEFAULT_RECENT_SUBMISSIONS);
  const [pendingGrading, setPendingGrading] = useState<PendingGradingItem[]>(DEFAULT_PENDING_GRADING);
  const [coursePerformance] = useState<CoursePerformance[]>(DEFAULT_COURSE_PERFORMANCE);

  useEffect(() => {
    // Non-blocking sync with backend
    Promise.allSettled([
      api.get('/analytics/dashboard'),
      api.get('/courses'),
      api.get('/examinations?limit=6'),
      api.get('/grading/pending?limit=5'),
    ]).then(([analyticsRes, coursesRes, examsRes, gradingRes]) => {
      if (analyticsRes.status === 'fulfilled' && analyticsRes.value.data?.data) {
        const d = analyticsRes.value.data.data;
        setMetrics(prev => ({
          ...prev,
          myCourses: d.myCourses ?? d.totalCourses ?? prev.myCourses,
          totalStudents: d.totalStudents ?? d.enrolledStudents ?? prev.totalStudents,
          createdExams: d.createdExams ?? d.myExams ?? d.totalExams ?? prev.createdExams,
          upcomingExams: d.upcomingExams ?? prev.upcomingExams,
          completedExams: d.completedExams ?? prev.completedExams,
          pendingEvaluations: d.pendingGrading ?? prev.pendingEvaluations,
        }));
      }

      if (examsRes.status === 'fulfilled' && examsRes.value.data?.data) {
        const raw = examsRes.value.data.data;
        const list = Array.isArray(raw) ? raw : (raw.exams || raw.examinations || []);
        if (list.length > 0) {
          const formatted: UpcomingExamItem[] = list.slice(0, 3).map((e: any) => ({
            id: e.id,
            title: e.title,
            courseName: e.course?.name || 'Academic Course',
            courseCode: e.course?.code || 'CS',
            startTime: e.startTime || new Date(Date.now() + 86400000).toISOString(),
            durationMinutes: e.durationMinutes || 60,
            enrolledCandidates: e.attemptsCount || e._count?.attempts || 45,
            status: e.status === 'ACTIVE' ? 'ACTIVE' : 'SCHEDULED',
          }));
          setUpcomingExams(formatted);
        }
      }

      if (gradingRes.status === 'fulfilled' && gradingRes.value.data?.data) {
        const raw = gradingRes.value.data.data;
        const list = Array.isArray(raw) ? raw : (raw.attempts || []);
        if (list.length > 0) {
          const pendingList: PendingGradingItem[] = list.slice(0, 4).map((p: any) => ({
            id: p.id,
            submissionId: p.id,
            studentName: p.student ? `${p.student.firstName} ${p.student.lastName}` : 'Candidate',
            examTitle: p.examination?.title || 'Examination',
            courseCode: p.examination?.course?.code || 'ACAD',
            pendingCount: p._count?.answers || 2,
            submittedAt: p.submittedAt || new Date().toISOString(),
          }));
          setPendingGrading(pendingList);
        }
      }
    }).catch(() => {});
  }, []);

  return (
    <div className="space-y-6 max-w-full">
      {/* ── Page Header & Quick Navigation ─────────────────────────────── */}
      <PageHeader
        title={`Instructor Command Portal: Prof. ${user?.firstName || 'Instructor'} ${user?.lastName || ''}`}
        subtitle="Active course roster, real-time assessment telemetry, subjective grading queue, and student metrics."
        actions={
          <div className="flex items-center gap-2.5 flex-wrap">
            <Link
              to="/instructor/questions"
              className="btn btn-secondary btn-sm flex items-center gap-1.5"
            >
              <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Question Bank</span>
            </Link>
            <Link
              to="/instructor/grading"
              className="btn btn-secondary btn-sm flex items-center gap-1.5 relative"
            >
              <svg className="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              <span>Grade Queue</span>
              {metrics.pendingEvaluations > 0 && (
                <span className="w-5 h-5 rounded-full bg-amber-500 text-white text-[10px] font-black flex items-center justify-center -mr-1">
                  {metrics.pendingEvaluations}
                </span>
              )}
            </Link>
            <Link
              to="/instructor/exams/create"
              className="btn btn-primary btn-sm flex items-center gap-1.5 shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>Create Examination</span>
            </Link>
          </div>
        }
      />

      {/* ── 6 Top Statistics KPI Cards ─────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4 min-w-0">
        {/* 1. My Courses */}
        <Link to="/instructor/courses" className="card p-4 min-w-0 border-l-4 border-l-primary-600 hover:shadow-md transition group">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider truncate">My Courses</p>
            <span className="p-1.5 rounded-lg bg-primary-50 text-primary-600 group-hover:bg-primary-100 transition">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </span>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-1 truncate">{metrics.myCourses}</p>
          <span className="text-[10px] text-primary-600 font-medium">Assigned curriculums</span>
        </Link>

        {/* 2. Total Students */}
        <Link to="/instructor/students" className="card p-4 min-w-0 border-l-4 border-l-indigo-600 hover:shadow-md transition group">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold text-indigo-700 uppercase tracking-wider truncate">Total Students</p>
            <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600 group-hover:bg-indigo-100 transition">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </span>
          </div>
          <p className="text-2xl font-black text-indigo-900 mt-1 truncate">{metrics.totalStudents}</p>
          <span className="text-[10px] text-indigo-600 font-medium">Enrolled candidates</span>
        </Link>

        {/* 3. Created Exams */}
        <Link to="/instructor/exams" className="card p-4 min-w-0 border-l-4 border-l-blue-600 hover:shadow-md transition group">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold text-blue-700 uppercase tracking-wider truncate">Created Exams</p>
            <span className="p-1.5 rounded-lg bg-blue-50 text-blue-600 group-hover:bg-blue-100 transition">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </span>
          </div>
          <p className="text-2xl font-black text-blue-900 mt-1 truncate">{metrics.createdExams}</p>
          <span className="text-[10px] text-blue-600 font-medium">All assessments</span>
        </Link>

        {/* 4. Upcoming Exams */}
        <Link to="/instructor/schedule" className="card p-4 min-w-0 border-l-4 border-l-teal-600 hover:shadow-md transition group">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold text-teal-700 uppercase tracking-wider truncate">Upcoming Exams</p>
            <span className="p-1.5 rounded-lg bg-teal-50 text-teal-600 group-hover:bg-teal-100 transition">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </span>
          </div>
          <p className="text-2xl font-black text-teal-900 mt-1 truncate">{metrics.upcomingExams}</p>
          <span className="text-[10px] text-teal-600 font-medium">On active schedule</span>
        </Link>

        {/* 5. Completed Exams */}
        <Link to="/instructor/results" className="card p-4 min-w-0 border-l-4 border-l-emerald-600 hover:shadow-md transition group">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider truncate">Completed</p>
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 group-hover:bg-emerald-100 transition">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </span>
          </div>
          <p className="text-2xl font-black text-emerald-900 mt-1 truncate">{metrics.completedExams}</p>
          <span className="text-[10px] text-emerald-600 font-medium">Fully finalized</span>
        </Link>

        {/* 6. Pending Evaluations */}
        <Link to="/instructor/grading" className="card p-4 min-w-0 border-l-4 border-l-amber-500 hover:shadow-md transition group">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold text-amber-700 uppercase tracking-wider truncate">Pending Review</p>
            <span className="p-1.5 rounded-lg bg-amber-50 text-amber-600 group-hover:bg-amber-100 transition">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </span>
          </div>
          <p className="text-2xl font-black text-amber-900 mt-1 truncate">{metrics.pendingEvaluations}</p>
          <span className="text-[10px] text-amber-600 font-medium">Subjective answers</span>
        </Link>
      </div>

      {/* ── Main Section 1: Performance Chart & Student Overview ──────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Examination Performance Chart */}
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Examination Performance Analytics</h2>
              <p className="text-xs text-slate-500 mt-0.5">Average student score vs passing benchmark across recent examinations</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-primary-50 text-primary-700">
              Avg Class Pass: 89.2%
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={examPerformance} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="exam" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderRadius: 8, color: '#fff', fontSize: 12, border: 'none' }}
                  formatter={(val: any) => [`${val}%`, 'Average Score']}
                />
                <Area type="monotone" dataKey="avgScore" stroke="#4F46E5" strokeWidth={3} fillOpacity={1} fill="url(#scoreGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Student Performance Overview */}
        <div className="card p-5 flex flex-col justify-between">
          <div>
            <div className="pb-3 border-b border-slate-100 mb-4">
              <h2 className="text-sm font-bold text-slate-900">Student Grade Distribution</h2>
              <p className="text-xs text-slate-500 mt-0.5">Performance breakdown across 312 students</p>
            </div>
            <div className="space-y-3">
              {GRADE_DISTRIBUTION.map(item => (
                <div key={item.grade}>
                  <div className="flex items-center justify-between text-xs mb-1 font-medium">
                    <span className="text-slate-700">{item.grade}</span>
                    <span className="text-slate-500 font-semibold">{item.count} students ({item.percentage}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${item.percentage}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">Standard Class Benchmark: 60%</span>
            <Link to="/instructor/reports" className="text-xs font-bold text-primary-600 hover:text-primary-700">
              View Detailed Report →
            </Link>
          </div>
        </div>
      </div>

      {/* ── Main Section 2: Upcoming Calendar & Pending Grading ───────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Examination Calendar */}
        <div className="card p-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Upcoming Examination Calendar</h2>
              <p className="text-xs text-slate-500 mt-0.5">Scheduled assessments requiring active monitoring</p>
            </div>
            <Link to="/instructor/schedule" className="text-xs font-semibold text-primary-600 hover:text-primary-700">
              Full Schedule →
            </Link>
          </div>
          <div className="space-y-3">
            {upcomingExams.map(exam => {
              const dateObj = new Date(exam.startTime);
              const dayStr = dateObj.toLocaleDateString('en-US', { day: '2-digit', month: 'short' });
              const timeStr = dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

              return (
                <div key={exam.id} className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-primary-200 transition flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex flex-col items-center justify-center flex-shrink-0 text-center shadow-xs">
                      <span className="text-[10px] font-black uppercase text-primary-700 leading-none">{dayStr.split(' ')[0]}</span>
                      <span className="text-base font-black text-slate-800 leading-none mt-0.5">{dayStr.split(' ')[1]}</span>
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="badge badge-blue text-[10px] px-1.5 py-0.5">{exam.courseCode}</span>
                        <h4 className="text-xs font-bold text-slate-900 truncate">{exam.title}</h4>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 truncate">
                        {timeStr} • {exam.durationMinutes} mins • {exam.enrolledCandidates} candidates
                      </p>
                    </div>
                  </div>
                  <Link
                    to="/instructor/exams"
                    className="btn btn-outline btn-xs flex-shrink-0"
                  >
                    Manage
                  </Link>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pending Grading Activities */}
        <div className="card p-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Pending Evaluation Queue</h2>
              <p className="text-xs text-slate-500 mt-0.5">Subjective essays and short answers waiting for manual review</p>
            </div>
            <Link to="/instructor/grading" className="text-xs font-semibold text-amber-700 hover:text-amber-800">
              Grade Console →
            </Link>
          </div>
          <div className="space-y-3">
            {pendingGrading.map(pg => (
              <div key={pg.id} className="p-3.5 rounded-xl border border-amber-200/70 bg-amber-50/30 hover:bg-amber-50/60 transition flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {pg.studentName.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900 truncate">{pg.studentName}</span>
                      <span className="text-[10px] px-2 py-0.5 font-bold rounded-full bg-amber-100 text-amber-800">
                        {pg.pendingCount} question{pg.pendingCount > 1 ? 's' : ''} to grade
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {pg.examTitle} ({pg.courseCode})
                    </p>
                  </div>
                </div>
                <Link
                  to="/instructor/grading"
                  className="btn btn-primary btn-xs bg-amber-600 hover:bg-amber-500 border-amber-600 text-white flex-shrink-0"
                >
                  Grade Now
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Main Section 3: Recent Submissions & Course Performance ──── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Submissions Table */}
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Recent Exam Submissions</h2>
              <p className="text-xs text-slate-500 mt-0.5">Real-time candidate attempts from assigned courses</p>
            </div>
            <Link to="/instructor/submissions" className="text-xs font-semibold text-primary-600 hover:text-primary-700">
              View All Submissions →
            </Link>
          </div>
          <div className="overflow-x-auto min-w-0">
            <table className="table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Assessment</th>
                  <th>Submitted</th>
                  <th>Score</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentSubmissions.map(sub => (
                  <tr key={sub.id} className="hover:bg-slate-50/70 transition">
                    <td>
                      <div>
                        <p className="text-xs font-bold text-slate-900">{sub.studentName}</p>
                        <p className="text-[10px] text-slate-400">{sub.studentEmail}</p>
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-gray text-[10px] mr-1.5">{sub.courseCode}</span>
                      <span className="text-xs font-medium text-slate-700 truncate">{sub.examTitle}</span>
                    </td>
                    <td className="text-xs text-slate-500">
                      {new Date(sub.submittedAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td>
                      {sub.score !== undefined ? (
                        <span className="text-xs font-bold text-slate-900">
                          {sub.score} / {sub.totalMarks}
                        </span>
                      ) : (
                        <span className="text-xs text-amber-600 font-medium">Pending</span>
                      )}
                    </td>
                    <td>
                      {sub.status === 'GRADED' ? (
                        <span className="badge badge-green text-[10px]">Graded</span>
                      ) : (
                        <span className="badge badge-yellow text-[10px]">Needs Review</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Assigned Course Performance Analytics */}
        <div className="card p-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Course Analytics</h2>
              <p className="text-xs text-slate-500 mt-0.5">Performance in assigned courses</p>
            </div>
            <Link to="/instructor/courses" className="text-xs font-semibold text-primary-600 hover:text-primary-700">
              My Courses →
            </Link>
          </div>
          <div className="space-y-4">
            {coursePerformance.map(course => (
              <div key={course.id} className="p-3 rounded-xl border border-slate-100 bg-slate-50/60">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 truncate max-w-[180px]">{course.name}</span>
                  <span className="badge badge-blue text-[10px]">{course.code}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-200/50 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Class Average</span>
                    <span className="font-bold text-slate-800">{course.avgScore}%</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Pass Rate</span>
                    <span className="font-bold text-emerald-600">{course.passRate}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InstructorDashboard;
