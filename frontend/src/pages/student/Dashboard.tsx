import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { Link } from 'react-router-dom';
import { StatusBadge } from '../../components/ui';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts';

interface StudentStats {
  enrolledCourses: number;
  availableExams: number;
  upcomingExams: number;
  completedExams: number;
  averageScore: number;
  pendingResults: number;
}

const DEFAULT_STATS: StudentStats = {
  enrolledCourses: 5,
  availableExams: 2,
  upcomingExams: 3,
  completedExams: 8,
  averageScore: 84.5,
  pendingResults: 1,
};

const DEFAULT_UPCOMING_EXAMS = [
  {
    id: 'exm_01',
    title: 'Midterm Assessment: Distributed Algorithms & Consensus',
    courseName: 'Distributed Systems & Cloud Architecture',
    courseCode: 'CS-401',
    startDate: '2026-12-02T10:00:00.000Z',
    durationMinutes: 90,
    totalMarks: 100,
    passingScore: 60,
    status: 'SCHEDULED',
  },
  {
    id: 'exm_02',
    title: 'Final Examination: Deep Learning Architectures',
    courseName: 'Advanced Machine Learning & Deep Neural Nets',
    courseCode: 'CS-482',
    startDate: '2026-12-08T14:00:00.000Z',
    durationMinutes: 120,
    totalMarks: 120,
    passingScore: 70,
    status: 'SCHEDULED',
  },
  {
    id: 'exm_03',
    title: 'Quantum Decoherence & Simulation Quiz',
    courseName: 'Quantum Information & Computation',
    courseCode: 'PHYS-510',
    startDate: '2026-12-12T09:00:00.000Z',
    durationMinutes: 60,
    totalMarks: 50,
    passingScore: 30,
    status: 'SCHEDULED',
  },
];

const DEFAULT_AVAILABLE_EXAMS = [
  {
    id: 'exm_live_01',
    title: 'Diagnostic Quiz: Binary Trees & Graph Traversal',
    courseName: 'Data Structures & Algorithmic Analysis',
    courseCode: 'CS-201',
    durationMinutes: 45,
    totalMarks: 50,
    passingScore: 30,
    endDate: '2026-11-30T23:59:00.000Z',
    status: 'ACTIVE',
  },
  {
    id: 'exm_live_02',
    title: 'Ethics in AI & GDPR Policy Case Assessment',
    courseName: 'Digital Ethics, Privacy & Algorithmic Law',
    courseCode: 'HDE-302',
    durationMinutes: 60,
    totalMarks: 60,
    passingScore: 35,
    endDate: '2026-12-01T18:00:00.000Z',
    status: 'ACTIVE',
  },
];

const DEFAULT_HISTORY = [
  {
    id: 'att_01',
    examTitle: 'Algorithmic Complexity & Dynamic Programming',
    courseCode: 'CS-201',
    submittedAt: '2026-11-20T16:45:00.000Z',
    marksObtained: 92,
    totalMarks: 100,
    percentage: 92,
    grade: 'A',
    isPassed: true,
  },
  {
    id: 'att_02',
    examTitle: 'Cloud Microservices & Raft Consensus Quiz',
    courseCode: 'CS-401',
    submittedAt: '2026-11-14T11:20:00.000Z',
    marksObtained: 85,
    totalMarks: 100,
    percentage: 85,
    grade: 'B+',
    isPassed: true,
  },
  {
    id: 'att_03',
    examTitle: 'Applied Deep Learning: Transformers & Attention',
    courseCode: 'CS-482',
    submittedAt: '2026-11-05T15:10:00.000Z',
    marksObtained: 76,
    totalMarks: 100,
    percentage: 76,
    grade: 'B',
    isPassed: true,
  },
];

const DEFAULT_COURSES = [
  { id: 'crs_01', name: 'Distributed Systems & Cloud Architecture', code: 'CS-401', progress: 85, instructor: 'Prof. Sarah Jenkins' },
  { id: 'crs_02', name: 'Advanced Machine Learning & Deep Neural Nets', code: 'CS-482', progress: 70, instructor: 'Dr. David Kowalski' },
  { id: 'crs_03', name: 'Data Structures & Algorithmic Analysis', code: 'CS-201', progress: 95, instructor: 'Prof. Sarah Jenkins' },
  { id: 'crs_04', name: 'Quantum Information & Computation', code: 'PHYS-510', progress: 50, instructor: 'Dr. Roger Penrose' },
  { id: 'crs_05', name: 'Digital Ethics, Privacy & Algorithmic Law', code: 'HDE-302', progress: 65, instructor: 'Dr. Judith Butler' },
];

const DEFAULT_ANNOUNCEMENTS = [
  {
    id: 'anc_01',
    title: 'Midterm Exam Schedule & Proctoring Guidelines',
    course: 'CS-401 Distributed Systems',
    date: 'Yesterday, 14:30',
    content: 'The midterm assessment will utilize full webcam proctoring and browser tab lock. Please review requirements.',
  },
  {
    id: 'anc_02',
    title: 'Practice Questions Released for Week 10',
    course: 'CS-482 Machine Learning',
    date: 'Nov 26, 09:15',
    content: 'Ten self-assessment MCQ questions have been uploaded to your course question bank for transformer architecture review.',
  },
];

const DEFAULT_NOTIFICATIONS = [
  { id: 'notif_01', message: 'Your score for CS-201 Midterm is now published (92% - Grade A).', time: '2 hours ago', unread: true },
  { id: 'notif_02', message: 'Reminder: Diagnostic Quiz: Binary Trees closes tomorrow at 23:59.', time: '5 hours ago', unread: true },
  { id: 'notif_03', message: 'New course announcement posted in CS-401 by Prof. Sarah Jenkins.', time: '1 day ago', unread: false },
];

const PERFORMANCE_DATA = [
  { exam: 'Quiz 1', score: 78, average: 72 },
  { exam: 'Midterm 1', score: 84, average: 75 },
  { exam: 'Quiz 2', score: 88, average: 76 },
  { exam: 'Project Eval', score: 91, average: 80 },
  { exam: 'Quiz 3', score: 85, average: 77 },
  { exam: 'Midterm 2', score: 92, average: 79 },
];

const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<StudentStats>(DEFAULT_STATS);
  const [upcomingExams, setUpcomingExams] = useState(DEFAULT_UPCOMING_EXAMS);
  const [availableExams, setAvailableExams] = useState(DEFAULT_AVAILABLE_EXAMS);
  const [recentHistory, setRecentHistory] = useState(DEFAULT_HISTORY);
  const [courses, setCourses] = useState(DEFAULT_COURSES);
  const [announcements] = useState(DEFAULT_ANNOUNCEMENTS);
  const [notifications] = useState(DEFAULT_NOTIFICATIONS);

  useEffect(() => {
    // Non-blocking background revalidation
    Promise.allSettled([
      api.get('/analytics/dashboard'),
      api.get('/examinations?status=PUBLISHED&limit=6'),
      api.get('/results/my?limit=5'),
    ]).then(([statsRes, examsRes, resultsRes]) => {
      if (statsRes.status === 'fulfilled' && statsRes.value.data?.data) {
        const s = statsRes.value.data.data;
        setStats(prev => ({
          ...prev,
          enrolledCourses: s.enrolledCoursesCount ?? prev.enrolledCourses,
          availableExams: s.activeExamsCount ?? prev.availableExams,
          upcomingExams: s.upcomingExamsCount ?? prev.upcomingExams,
          completedExams: s.completedExamsCount ?? prev.completedExams,
          averageScore: s.averageScore ? Number(s.averageScore.toFixed(1)) : prev.averageScore,
          pendingResults: s.pendingResultsCount ?? prev.pendingResults,
        }));
      }
      if (examsRes.status === 'fulfilled' && examsRes.value.data?.data) {
        const d = examsRes.value.data.data;
        const list = Array.isArray(d) ? d : (d?.exams || d?.examinations || []);
        if (list.length > 0) {
          const live = list.filter((x: any) => x.status === 'ACTIVE' || x.status === 'PUBLISHED');
          const up = list.filter((x: any) => x.status === 'SCHEDULED');
          if (live.length > 0) {
            setAvailableExams(live.slice(0, 3).map((e: any) => ({
              id: e.id,
              title: e.title,
              courseName: e.course?.name || 'Academic Course',
              courseCode: e.course?.code || 'CRS',
              durationMinutes: e.durationMinutes || 60,
              totalMarks: e.totalMarks || 100,
              passingScore: e.passingScore || 50,
              endDate: e.endDate || new Date(Date.now() + 86400000).toISOString(),
              status: e.status,
            })));
          }
          if (up.length > 0) {
            setUpcomingExams(up.slice(0, 3).map((e: any) => ({
              id: e.id,
              title: e.title,
              courseName: e.course?.name || 'Academic Course',
              courseCode: e.course?.code || 'CRS',
              startDate: e.startDate || new Date(Date.now() + 172800000).toISOString(),
              durationMinutes: e.durationMinutes || 60,
              totalMarks: e.totalMarks || 100,
              passingScore: e.passingScore || 50,
              status: e.status,
            })));
          }
        }
      }
      if (resultsRes.status === 'fulfilled' && resultsRes.value.data?.data) {
        const d = resultsRes.value.data.data;
        const list = Array.isArray(d) ? d : (d?.results || []);
        if (list.length > 0) {
          setRecentHistory(list.slice(0, 4).map((r: any) => ({
            id: r.id,
            examTitle: r.attempt?.examination?.title || r.examTitle || 'Examination',
            courseCode: r.attempt?.examination?.course?.code || 'CRS',
            submittedAt: r.attempt?.submittedAt || r.submittedAt || new Date().toISOString(),
            marksObtained: r.totalScore ?? r.obtainedMarks ?? 0,
            totalMarks: r.attempt?.examination?.totalMarks ?? 100,
            percentage: r.percentage ?? 0,
            grade: r.grade || (r.percentage >= 90 ? 'A' : r.percentage >= 80 ? 'B+' : r.percentage >= 60 ? 'C' : 'F'),
            isPassed: r.isPassed ?? (r.percentage >= 50),
          })));
        }
      }
    }).catch(() => {});
  }, []);

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      {/* Header & Greeting Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{greeting} 👋</p>
          <h1 className="text-2xl font-black text-slate-900 mt-0.5">
            {user?.firstName ? `${user.firstName} ${user.lastName}` : 'Student Candidate'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Welcome to your academic examination portal. Track deadlines, attempt assessments, and review results.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/student/exams"
            className="btn btn-primary btn-sm flex items-center gap-2 shadow-sm font-bold"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Start Available Exam</span>
          </Link>
          <Link
            to="/student/results"
            className="btn btn-outline btn-sm font-semibold"
          >
            View My Results
          </Link>
        </div>
      </div>

      {/* 6 Core Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="card p-4 border-l-4 border-l-blue-600 bg-white">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Enrolled Courses</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{stats.enrolledCourses}</p>
          <span className="text-[10px] text-slate-400 font-medium">Active syllabi</span>
        </div>

        <div className="card p-4 border-l-4 border-l-emerald-600 bg-white">
          <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">Available Exams</p>
          <p className="text-2xl font-black text-emerald-900 mt-1">{stats.availableExams}</p>
          <span className="text-[10px] text-emerald-600 font-medium">Open to attempt now</span>
        </div>

        <div className="card p-4 border-l-4 border-l-purple-600 bg-white">
          <p className="text-[11px] font-bold text-purple-700 uppercase tracking-wider">Upcoming Exams</p>
          <p className="text-2xl font-black text-purple-900 mt-1">{stats.upcomingExams}</p>
          <span className="text-[10px] text-purple-600 font-medium">Scheduled ahead</span>
        </div>

        <div className="card p-4 border-l-4 border-l-teal-600 bg-white">
          <p className="text-[11px] font-bold text-teal-700 uppercase tracking-wider">Completed Exams</p>
          <p className="text-2xl font-black text-teal-900 mt-1">{stats.completedExams}</p>
          <span className="text-[10px] text-teal-600 font-medium">Graded submissions</span>
        </div>

        <div className="card p-4 border-l-4 border-l-amber-500 bg-white">
          <p className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">Average Score</p>
          <p className="text-2xl font-black text-amber-900 mt-1">{stats.averageScore}%</p>
          <span className="text-[10px] text-amber-600 font-medium">Cumulative grade</span>
        </div>

        <div className="card p-4 border-l-4 border-l-rose-500 bg-white">
          <p className="text-[11px] font-bold text-rose-700 uppercase tracking-wider">Pending Results</p>
          <p className="text-2xl font-black text-rose-900 mt-1">{stats.pendingResults}</p>
          <span className="text-[10px] text-rose-600 font-medium">Awaiting evaluation</span>
        </div>
      </div>

      {/* Main Grid: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 cols): Available Exams, Upcoming Schedule, Performance Chart */}
        <div className="lg:col-span-2 space-y-6">

          {/* Section 1: Available Examinations (Actionable Now) */}
          <div className="card p-5 bg-white space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  Available Examinations (Attempt Now)
                </h2>
                <p className="text-xs text-slate-500">Live assessments open for your enrolled courses</p>
              </div>
              <Link to="/student/exams" className="text-xs font-bold text-primary-600 hover:text-primary-700">
                View All →
              </Link>
            </div>

            <div className="space-y-3">
              {availableExams.map(exam => (
                <div
                  key={exam.id}
                  className="p-4 rounded-xl border border-slate-200/90 hover:border-primary-400 bg-slate-50/50 hover:bg-white transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                        {exam.courseCode}
                      </span>
                      <span className="text-xs text-slate-500 font-medium">{exam.courseName}</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900">{exam.title}</h3>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-1">
                      <span>⏱️ {exam.durationMinutes} mins</span>
                      <span>•</span>
                      <span>🎯 {exam.totalMarks} Marks (Pass: {exam.passingScore})</span>
                      <span>•</span>
                      <span className="text-rose-600 font-semibold">Closes: {new Date(exam.endDate).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <Link
                    to={`/student/exam/${exam.id}/instructions`}
                    className="btn btn-primary btn-sm flex items-center justify-center gap-1.5 whitespace-nowrap self-start sm:self-center font-bold"
                  >
                    <span>Read Rules & Start</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: Personal Performance Chart (Recharts) */}
          <div className="card p-5 bg-white space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900">Personal Performance & Score Progression</h2>
                <p className="text-xs text-slate-500">Historical performance trend vs class cohort average</p>
              </div>
              <Link to="/student/analytics" className="text-xs font-bold text-primary-600 hover:text-primary-700">
                Detailed Analytics →
              </Link>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={PERFORMANCE_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                  <XAxis dataKey="exam" stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <YAxis domain={[50, 100]} stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0F172A', borderRadius: '12px', border: 'none', color: '#F8FAFC', fontSize: '12px' }}
                  />
                  <Area type="monotone" dataKey="score" stroke="#2563EB" strokeWidth={2.5} fill="url(#scoreGrad)" name="My Score %" />
                  <Area type="monotone" dataKey="average" stroke="#94A3B8" strokeWidth={1.5} strokeDasharray="4 4" fill="none" name="Class Average %" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="flex items-center justify-center gap-6 pt-2 text-xs text-slate-600 font-medium border-t border-slate-100">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-blue-600 inline-block" /> My Score
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-1 bg-slate-400 inline-block" /> Cohort Benchmark
              </span>
            </div>
          </div>

          {/* Section 3: Upcoming Examination Schedule */}
          <div className="card p-5 bg-white space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900">Upcoming Examination Calendar</h2>
                <p className="text-xs text-slate-500">Scheduled midterms, finals, and timed quizzes</p>
              </div>
              <Link to="/student/upcoming" className="text-xs font-bold text-primary-600 hover:text-primary-700">
                Full Calendar →
              </Link>
            </div>

            <div className="divide-y divide-slate-100">
              {upcomingExams.map(exam => (
                <div key={exam.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex flex-col items-center justify-center flex-shrink-0 font-black text-xs">
                      <span>DEC</span>
                      <span className="text-sm leading-none">{new Date(exam.startDate).getDate()}</span>
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{exam.title}</h3>
                      <p className="text-xs text-slate-500">{exam.courseCode} • {exam.courseName}</p>
                      <span className="text-[11px] text-purple-600 font-semibold">
                        Commences: {new Date(exam.startDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({exam.durationMinutes} mins)
                      </span>
                    </div>
                  </div>
                  <span className="badge badge-purple text-xs font-bold">Scheduled</span>
                </div>
              ))}
            </div>
          </div>

          {/* Section 4: Recent Examination History */}
          <div className="card p-5 bg-white space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900">Recent Examination Results</h2>
                <p className="text-xs text-slate-500">Graded attempts and published transcripts</p>
              </div>
              <Link to="/student/history" className="text-xs font-bold text-primary-600 hover:text-primary-700">
                View History →
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="table min-w-full">
                <thead>
                  <tr>
                    <th>Examination</th>
                    <th>Date</th>
                    <th>Score</th>
                    <th>Grade</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentHistory.map(h => (
                    <tr key={h.id} className="hover:bg-slate-50/80">
                      <td>
                        <p className="text-sm font-bold text-slate-900">{h.examTitle}</p>
                        <p className="text-xs text-slate-400 font-mono">{h.courseCode}</p>
                      </td>
                      <td className="text-xs text-slate-600">
                        {new Date(h.submittedAt).toLocaleDateString()}
                      </td>
                      <td>
                        <span className="text-xs font-bold text-slate-900">{h.marksObtained}/{h.totalMarks}</span>
                        <span className="text-[11px] text-slate-500 ml-1.5">({h.percentage}%)</span>
                      </td>
                      <td>
                        <span className="font-mono text-xs font-black bg-slate-100 text-slate-800 px-2 py-0.5 rounded">
                          {h.grade}
                        </span>
                      </td>
                      <td>
                        <StatusBadge status={h.isPassed ? 'ACTIVE' : 'INACTIVE'} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column (1 col): Course Progress, Announcements, Notifications */}
        <div className="space-y-6">

          {/* Section 5: Course Progress Tracker */}
          <div className="card p-5 bg-white space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900">Enrolled Courses</h2>
                <p className="text-xs text-slate-500">Syllabus completion & exam readiness</p>
              </div>
              <Link to="/student/courses" className="text-xs font-bold text-primary-600 hover:text-primary-700">
                All Courses →
              </Link>
            </div>

            <div className="space-y-3.5">
              {courses.map(crs => (
                <div key={crs.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800 truncate max-w-[190px]">{crs.name}</span>
                    <span className="font-bold text-blue-600">{crs.progress}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        crs.progress >= 80 ? 'bg-emerald-500' : crs.progress >= 60 ? 'bg-blue-600' : 'bg-amber-500'
                      }`}
                      style={{ width: `${crs.progress}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-400">{crs.code} • {crs.instructor}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Section 6: Recent Course Announcements */}
          <div className="card p-5 bg-white space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900">Announcements</h2>
                <p className="text-xs text-slate-500">Updates from faculty course leaders</p>
              </div>
              <Link to="/student/announcements" className="text-xs font-bold text-primary-600 hover:text-primary-700">
                View All →
              </Link>
            </div>

            <div className="space-y-3">
              {announcements.map(anc => (
                <div key={anc.id} className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-primary-700 font-mono">{anc.course}</span>
                    <span className="text-slate-400">{anc.date}</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900">{anc.title}</h4>
                  <p className="text-xs text-slate-600 line-clamp-2">{anc.content}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Section 7: Student Notification Center */}
          <div className="card p-5 bg-white space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900">Notifications</h2>
                <p className="text-xs text-slate-500">Exam deadlines & grading alerts</p>
              </div>
              <Link to="/student/notifications" className="text-xs font-bold text-primary-600 hover:text-primary-700">
                View All →
              </Link>
            </div>

            <div className="space-y-2.5">
              {notifications.map(n => (
                <div
                  key={n.id}
                  className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 transition-colors ${
                    n.unread ? 'bg-blue-50/60 border-blue-200/80 text-blue-950' : 'bg-slate-50/40 border-slate-200/70 text-slate-700'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${n.unread ? 'bg-blue-600' : 'bg-slate-300'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-xs leading-snug">{n.message}</p>
                    <span className="text-[10px] text-slate-400 mt-0.5 block">{n.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
