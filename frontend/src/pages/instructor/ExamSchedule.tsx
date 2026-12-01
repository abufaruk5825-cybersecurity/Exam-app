import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { PageHeader, StatusBadge, EmptyState } from '../../components/ui';

export interface ScheduledExam {
  id: string;
  title: string;
  courseId: string;
  courseName: string;
  courseCode: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  totalMarks: number;
  enrolledCount: number;
  status: 'SCHEDULED' | 'ACTIVE' | 'COMPLETED';
}

const DEFAULT_SCHEDULED_EXAMS: ScheduledExam[] = [
  {
    id: 'exm_01',
    title: 'Midterm Assessment: Consensus Protocols',
    courseId: 'crs_01',
    courseName: 'Distributed Systems & Cloud Architecture',
    courseCode: 'CS-401',
    startTime: '2026-11-20T09:00:00.000Z',
    endTime: '2026-11-30T18:00:00.000Z',
    durationMinutes: 90,
    totalMarks: 100,
    enrolledCount: 148,
    status: 'ACTIVE',
  },
  {
    id: 'exm_02',
    title: 'Final Examination: Deep Learning Architectures',
    courseId: 'crs_02',
    courseName: 'Advanced Machine Learning & Deep Neural Nets',
    courseCode: 'CS-482',
    startTime: '2026-12-05T10:00:00.000Z',
    endTime: '2026-12-05T12:00:00.000Z',
    durationMinutes: 120,
    totalMarks: 120,
    enrolledCount: 95,
    status: 'SCHEDULED',
  },
  {
    id: 'exm_04',
    title: 'Quantum Decoherence & Simulation Quiz',
    courseId: 'crs_04',
    courseName: 'Quantum Information & Computation',
    courseCode: 'PHYS-510',
    startTime: '2026-12-08T14:00:00.000Z',
    endTime: '2026-12-08T15:00:00.000Z',
    durationMinutes: 60,
    totalMarks: 60,
    enrolledCount: 48,
    status: 'SCHEDULED',
  },
  {
    id: 'exm_03',
    title: 'Diagnostic Quiz: Binary Trees & Heaps',
    courseId: 'crs_03',
    courseName: 'Data Structures & Algorithmic Analysis',
    courseCode: 'CS-201',
    startTime: '2026-11-01T08:00:00.000Z',
    endTime: '2026-11-15T23:59:00.000Z',
    durationMinutes: 45,
    totalMarks: 50,
    enrolledCount: 120,
    status: 'COMPLETED',
  },
];

export const ExamSchedule: React.FC = () => {
  const [exams, setExams] = useState<ScheduledExam[]>(DEFAULT_SCHEDULED_EXAMS);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [courseFilter, setCourseFilter] = useState('ALL');

  useEffect(() => {
    // Non-blocking sync with backend
    api.get('/examinations?limit=100')
      .then(res => {
        const raw = res.data?.data;
        const list = Array.isArray(raw) ? raw : (raw?.exams || raw?.examinations || []);
        if (list.length > 0) {
          const mapped: ScheduledExam[] = list
            .filter((e: any) => e.startTime)
            .map((e: any) => ({
              id: e.id,
              title: e.title,
              courseId: e.course?.id || 'crs_01',
              courseName: e.course?.name || 'Assigned Course',
              courseCode: e.course?.code || 'CS',
              startTime: e.startTime,
              endTime: e.endTime || new Date(new Date(e.startTime).getTime() + 7200000).toISOString(),
              durationMinutes: e.durationMinutes || 60,
              totalMarks: e.totalMarks || 100,
              enrolledCount: e.attemptsCount || 60,
              status: e.status === 'COMPLETED' ? 'COMPLETED' : e.status === 'ACTIVE' ? 'ACTIVE' : 'SCHEDULED',
            }));
          if (mapped.length > 0) setExams(mapped);
        }
      })
      .catch(() => {});
  }, []);

  const coursesList = useMemo(() => {
    const map = new Map<string, string>();
    exams.forEach(e => map.set(e.courseId, `${e.courseCode}: ${e.courseName}`));
    return Array.from(map.entries()).map(([id, label]) => ({ id, label }));
  }, [exams]);

  const filteredExams = useMemo(() => {
    return exams.filter(e => {
      const matchStatus = statusFilter === 'ALL' || e.status === statusFilter;
      const matchCourse = courseFilter === 'ALL' || e.courseId === courseFilter;
      return matchStatus && matchCourse;
    }).sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  }, [exams, statusFilter, courseFilter]);

  const getStatusBadge = (status: ScheduledExam['status']) => {
    switch (status) {
      case 'ACTIVE':
        return <span className="badge badge-green text-xs font-bold px-2.5 py-0.5">Live Assessment</span>;
      case 'SCHEDULED':
        return <span className="badge badge-blue text-xs font-bold px-2.5 py-0.5">Upcoming</span>;
      case 'COMPLETED':
        return <span className="badge badge-purple text-xs font-bold px-2.5 py-0.5">Completed</span>;
    }
  };

  return (
    <div className="space-y-6 max-w-full">
      {/* ── Page Header ────────────────────────────────────────────── */}
      <PageHeader
        title="Examination Schedule"
        subtitle="Chronological timetable of scheduled, live, and completed testing windows across your academic courses."
        actions={
          <div className="flex items-center gap-2.5">
            <Link to="/instructor/exams/create" className="btn btn-primary btn-sm flex items-center gap-1.5">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>Schedule New Exam</span>
            </Link>
          </div>
        }
      />

      {/* ── Toolbar ─────────────────────────────────────────────────── */}
      <div className="card p-4 min-w-0">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="flex flex-1 flex-col sm:flex-row gap-2.5 w-full">
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="select text-xs sm:text-sm w-full sm:w-48 bg-white"
            >
              <option value="ALL">All Time Windows</option>
              <option value="ACTIVE">Currently Live</option>
              <option value="SCHEDULED">Upcoming Scheduled</option>
              <option value="COMPLETED">Completed</option>
            </select>

            <select
              value={courseFilter}
              onChange={e => setCourseFilter(e.target.value)}
              className="select text-xs sm:text-sm w-full sm:w-64 bg-white"
            >
              <option value="ALL">All Assigned Courses</option>
              {coursesList.map(c => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </div>

          <span className="text-xs text-slate-500 font-semibold whitespace-nowrap self-end sm:self-center">
            {filteredExams.length} Scheduled Assessments
          </span>
        </div>
      </div>

      {/* ── Timeline Schedule List ──────────────────────────────────── */}
      {filteredExams.length === 0 ? (
        <div className="card">
          <EmptyState
            title="No scheduled exams found"
            description="Adjust your filters or schedule an examination."
          />
        </div>
      ) : (
        <div className="space-y-4">
          {filteredExams.map((exam, i) => {
            const startObj = new Date(exam.startTime);
            const endObj = new Date(exam.endTime);
            const monthStr = startObj.toLocaleDateString('en-US', { month: 'short' });
            const dayStr = startObj.toLocaleDateString('en-US', { day: '2-digit' });
            const dayName = startObj.toLocaleDateString('en-US', { weekday: 'short' });

            return (
              <div
                key={exam.id}
                className={`card p-5 border transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                  exam.status === 'ACTIVE'
                    ? 'border-emerald-300 bg-emerald-50/20 shadow-xs'
                    : 'border-slate-200/90 hover:border-primary-200'
                }`}
              >
                <div className="flex items-center gap-4 min-w-0 flex-1">
                  {/* Date Badge */}
                  <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200 flex flex-col items-center justify-center flex-shrink-0 text-center shadow-xs">
                    <span className="text-[10px] font-black uppercase text-primary-700 leading-none">{monthStr}</span>
                    <span className="text-xl font-black text-slate-900 leading-none my-0.5">{dayStr}</span>
                    <span className="text-[10px] font-semibold text-slate-400 leading-none">{dayName}</span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="badge badge-blue text-[10px] font-bold">{exam.courseCode}</span>
                      <span className="text-xs font-semibold text-slate-500">{exam.courseName}</span>
                      {getStatusBadge(exam.status)}
                    </div>

                    <h3 className="text-base font-bold text-slate-900 leading-snug truncate">
                      {exam.title}
                    </h3>

                    <div className="flex items-center gap-4 text-xs text-slate-500 mt-1.5 flex-wrap">
                      <span className="flex items-center gap-1">
                        <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {startObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })} — {endObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span>•</span>
                      <span>{exam.durationMinutes} Minutes Duration</span>
                      <span>•</span>
                      <span>{exam.totalMarks} Total Points</span>
                      <span>•</span>
                      <span className="font-semibold text-slate-700">{exam.enrolledCount} Candidates</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center flex-shrink-0">
                  <Link
                    to={`/instructor/exams`}
                    className="btn btn-outline btn-xs"
                  >
                    Manage Settings
                  </Link>
                  <Link
                    to={`/instructor/submissions`}
                    className="btn btn-primary btn-xs"
                  >
                    View Submissions
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ExamSchedule;
