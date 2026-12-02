import React, { useEffect, useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { PageHeader, StatusBadge, EmptyState } from '../../components/ui';

export interface SubmissionItem {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  examId: string;
  examTitle: string;
  courseCode: string;
  courseName: string;
  startedAt: string;
  submittedAt: string;
  objectiveScore: number;
  subjectiveScore?: number;
  totalScore?: number;
  totalMarks: number;
  status: 'GRADED' | 'PENDING_EVALUATION' | 'IN_PROGRESS';
  hasSubjectiveQuestions: boolean;
}

const DEFAULT_SUBMISSIONS: SubmissionItem[] = [
  {
    id: 'sub_01',
    studentId: 'MIT-2025-081',
    studentName: 'Alex Rivera',
    studentEmail: 'student@oems.com',
    examId: 'exm_01',
    examTitle: 'Midterm Assessment: Consensus Protocols',
    courseCode: 'CS-401',
    courseName: 'Distributed Systems & Cloud Architecture',
    startedAt: '2026-11-28T07:45:00.000Z',
    submittedAt: '2026-11-28T09:15:00.000Z',
    objectiveScore: 30,
    subjectiveScore: 56,
    totalScore: 86,
    totalMarks: 100,
    status: 'GRADED',
    hasSubjectiveQuestions: true,
  },
  {
    id: 'sub_02',
    studentId: 'STAN-2025-119',
    studentName: 'Maya Lin',
    studentEmail: 'm.lin@stanford.edu',
    examId: 'exm_01',
    examTitle: 'Midterm Assessment: Consensus Protocols',
    courseCode: 'CS-401',
    courseName: 'Distributed Systems & Cloud Architecture',
    startedAt: '2026-11-28T07:10:00.000Z',
    submittedAt: '2026-11-28T08:40:00.000Z',
    objectiveScore: 30,
    subjectiveScore: undefined,
    totalScore: undefined,
    totalMarks: 100,
    status: 'PENDING_EVALUATION',
    hasSubjectiveQuestions: true,
  },
  {
    id: 'sub_03',
    studentId: 'UCB-2024-904',
    studentName: 'James Wilson',
    studentEmail: 'j.wilson@berkeley.edu',
    examId: 'exm_03',
    examTitle: 'Diagnostic Quiz: Graph Traversal & Heaps',
    courseCode: 'CS-201',
    courseName: 'Data Structures & Algorithmic Analysis',
    startedAt: '2026-11-27T21:45:00.000Z',
    submittedAt: '2026-11-27T22:30:00.000Z',
    objectiveScore: 42,
    subjectiveScore: undefined,
    totalScore: 42,
    totalMarks: 50,
    status: 'GRADED',
    hasSubjectiveQuestions: false,
  },
  {
    id: 'sub_04',
    studentId: 'MIT-2025-241',
    studentName: 'Sofia Chen',
    studentEmail: 's.chen@mit.edu',
    examId: 'exm_01',
    examTitle: 'Midterm Assessment: Consensus Protocols',
    courseCode: 'CS-401',
    courseName: 'Distributed Systems & Cloud Architecture',
    startedAt: '2026-11-27T18:40:00.000Z',
    submittedAt: '2026-11-27T20:10:00.000Z',
    objectiveScore: 30,
    subjectiveScore: undefined,
    totalScore: undefined,
    totalMarks: 100,
    status: 'PENDING_EVALUATION',
    hasSubjectiveQuestions: true,
  },
  {
    id: 'sub_05',
    studentId: 'OXF-2025-052',
    studentName: 'Liam Davis',
    studentEmail: 'l.davis@oxford.ac.uk',
    examId: 'exm_04',
    examTitle: 'Quantum Decoherence & Simulation Quiz',
    courseCode: 'PHYS-510',
    courseName: 'Quantum Information & Computation',
    startedAt: '2026-11-27T17:05:00.000Z',
    submittedAt: '2026-11-27T18:05:00.000Z',
    objectiveScore: 54,
    subjectiveScore: undefined,
    totalScore: 54,
    totalMarks: 60,
    status: 'GRADED',
    hasSubjectiveQuestions: false,
  },
  {
    id: 'sub_06',
    studentId: 'MIT-2025-302',
    studentName: 'Marcus Holloway',
    studentEmail: 'm.holloway@mit.edu',
    examId: 'exm_01',
    examTitle: 'Midterm Assessment: Consensus Protocols',
    courseCode: 'CS-401',
    courseName: 'Distributed Systems & Cloud Architecture',
    startedAt: '2026-11-26T12:50:00.000Z',
    submittedAt: '2026-11-26T14:20:00.000Z',
    objectiveScore: 25,
    subjectiveScore: 43,
    totalScore: 68,
    totalMarks: 100,
    status: 'GRADED',
    hasSubjectiveQuestions: true,
  },
];

export const Submissions: React.FC = () => {
  const [searchParams] = useSearchParams();
  const filterExamId = searchParams.get('examId');

  const [submissions, setSubmissions] = useState<SubmissionItem[]>(DEFAULT_SUBMISSIONS);
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    // Non-blocking sync with backend
    api.get('/exam-sessions?limit=100')
      .then(res => {
        const raw = res.data?.data;
        const list = Array.isArray(raw) ? raw : (raw?.attempts || raw?.sessions || []);
        if (list.length > 0) {
          const mapped: SubmissionItem[] = list.map((s: any) => ({
            id: s.id,
            studentId: s.student?.id || 'STU-001',
            studentName: s.student ? `${s.student.firstName} ${s.student.lastName}` : 'Candidate',
            studentEmail: s.student?.email || 'student@campus.edu',
            examId: s.examination?.id || 'exm_01',
            examTitle: s.examination?.title || 'Examination Assessment',
            courseCode: s.examination?.course?.code || 'CS',
            courseName: s.examination?.course?.name || 'Academic Course',
            startedAt: s.startedAt || new Date().toISOString(),
            submittedAt: s.submittedAt || new Date().toISOString(),
            objectiveScore: s.score || 0,
            subjectiveScore: s.subjectiveScore,
            totalScore: s.score,
            totalMarks: s.examination?.totalMarks || 100,
            status: s.status === 'GRADED' ? 'GRADED' : 'PENDING_EVALUATION',
            hasSubjectiveQuestions: true,
          }));
          setSubmissions(mapped);
        }
      })
      .catch(() => {});
  }, []);

  const coursesList = useMemo(() => {
    const map = new Map<string, string>();
    submissions.forEach(s => map.set(s.courseCode, s.courseName));
    return Array.from(map.entries()).map(([code, name]) => ({ code, name }));
  }, [submissions]);

  const filteredSubmissions = useMemo(() => {
    return submissions.filter(s => {
      const matchExam = !filterExamId || s.examId === filterExamId;
      const matchSearch =
        search === '' ||
        s.studentName.toLowerCase().includes(search.toLowerCase()) ||
        s.studentEmail.toLowerCase().includes(search.toLowerCase()) ||
        s.examTitle.toLowerCase().includes(search.toLowerCase());

      const matchCourse = courseFilter === 'ALL' || s.courseCode === courseFilter;
      const matchStatus = statusFilter === 'ALL' || s.status === statusFilter;

      return matchExam && matchSearch && matchCourse && matchStatus;
    });
  }, [submissions, filterExamId, search, courseFilter, statusFilter]);

  const pendingCount = submissions.filter(s => s.status === 'PENDING_EVALUATION').length;
  const gradedCount = submissions.filter(s => s.status === 'GRADED').length;

  return (
    <div className="space-y-6 max-w-full">
      {/* ── Page Header ────────────────────────────────────────────── */}
      <PageHeader
        title="Student Submissions"
        subtitle="Review real-time test attempts, examine automatically scored objective questions, and access candidate essays for manual grading."
        actions={
          <div className="flex items-center gap-2.5">
            <Link to="/instructor/grading" className="btn btn-primary btn-sm flex items-center gap-1.5 shadow-sm">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              <span>Grade Evaluation Console</span>
              {pendingCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-white text-primary-700 text-[10px] font-black flex items-center justify-center">
                  {pendingCount}
                </span>
              )}
            </Link>
          </div>
        }
      />

      {/* ── Summary KPI Strip ───────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4 min-w-0">
        <div className="card p-4 border-l-4 border-l-primary-600">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Attempts</span>
          <p className="text-2xl font-black text-slate-900 mt-1">{submissions.length}</p>
          <span className="text-[10px] text-primary-600 font-medium">Recorded exam attempts</span>
        </div>
        <div className="card p-4 border-l-4 border-l-amber-500">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Pending Grading</span>
          <p className="text-2xl font-black text-amber-700 mt-1">{pendingCount}</p>
          <span className="text-[10px] text-amber-600 font-medium">Subjective evaluations</span>
        </div>
        <div className="card p-4 border-l-4 border-l-emerald-600">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Fully Evaluated</span>
          <p className="text-2xl font-black text-emerald-700 mt-1">{gradedCount}</p>
          <span className="text-[10px] text-emerald-600 font-medium">Final grades posted</span>
        </div>
        <div className="card p-4 border-l-4 border-l-blue-600">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Average Grade</span>
          <p className="text-2xl font-black text-blue-700 mt-1">79.5%</p>
          <span className="text-[10px] text-blue-600 font-medium">Across all submissions</span>
        </div>
      </div>

      {/* ── Filters & Search Toolbar ─────────────────────────────────── */}
      <div className="card p-4 min-w-0">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="flex flex-1 flex-col sm:flex-row gap-2.5 w-full">
            <div className="relative flex-1 min-w-[200px]">
              <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search candidate name, email, or assessment title…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="input pl-9 text-xs sm:text-sm w-full bg-white"
              />
            </div>

            <select
              value={courseFilter}
              onChange={e => setCourseFilter(e.target.value)}
              className="select text-xs sm:text-sm w-full sm:w-56 bg-white"
            >
              <option value="ALL">All Courses</option>
              {coursesList.map(c => (
                <option key={c.code} value={c.code}>{c.code} - {c.name}</option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="select text-xs sm:text-sm w-full sm:w-44 bg-white"
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING_EVALUATION">Needs Review</option>
              <option value="GRADED">Fully Graded</option>
            </select>
          </div>

          <span className="text-xs text-slate-500 font-semibold whitespace-nowrap self-end sm:self-center">
            {filteredSubmissions.length} Submissions
          </span>
        </div>
      </div>

      {/* ── Submissions Table ────────────────────────────────────────── */}
      <div className="card overflow-hidden">
        {filteredSubmissions.length === 0 ? (
          <EmptyState
            title="No submissions match your filters"
            description="Adjust your search parameters or select 'All Statuses'."
            action={
              <button
                onClick={() => { setSearch(''); setCourseFilter('ALL'); setStatusFilter('ALL'); }}
                className="btn btn-outline btn-sm"
              >
                Reset Filters
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto min-w-0">
            <table className="table">
              <thead>
                <tr>
                  <th>Student Candidate</th>
                  <th>Assessment Title</th>
                  <th>Course</th>
                  <th>Submitted At</th>
                  <th>Objective Score</th>
                  <th>Final Score</th>
                  <th>Grading Status</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubmissions.map(sub => (
                  <tr key={sub.id} className="hover:bg-slate-50/70 transition">
                    <td>
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center flex-shrink-0">
                          {sub.studentName.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900 leading-snug">{sub.studentName}</p>
                          <p className="text-[10px] text-slate-400">{sub.studentEmail}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="text-xs font-semibold text-slate-800 line-clamp-1">{sub.examTitle}</span>
                      <span className="text-[10px] text-slate-400">Total: {sub.totalMarks} pts</span>
                    </td>
                    <td>
                      <span className="badge badge-blue text-[10px]">{sub.courseCode}</span>
                    </td>
                    <td>
                      <div className="text-xs text-slate-600">
                        <p>{new Date(sub.submittedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                        <p className="text-[10px] text-slate-400">{new Date(sub.submittedAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                    </td>
                    <td>
                      <span className="text-xs font-medium text-slate-700">
                        {sub.objectiveScore} pts
                      </span>
                    </td>
                    <td>
                      {sub.totalScore !== undefined ? (
                        <div>
                          <span className="text-xs font-bold text-slate-900">
                            {sub.totalScore} / {sub.totalMarks}
                          </span>
                          <span className="text-[10px] text-emerald-600 block">
                            {Math.round((sub.totalScore / sub.totalMarks) * 100)}%
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-amber-600 font-medium">Pending manual review</span>
                      )}
                    </td>
                    <td>
                      {sub.status === 'GRADED' ? (
                        <span className="badge badge-green text-[10px] px-2 py-0.5">Fully Graded</span>
                      ) : (
                        <span className="badge badge-yellow text-[10px] px-2 py-0.5">Needs Review</span>
                      )}
                    </td>
                    <td className="text-right">
                      {sub.status === 'PENDING_EVALUATION' ? (
                        <Link
                          to={`/instructor/grading?submissionId=${sub.id}`}
                          className="btn btn-primary btn-xs bg-amber-600 hover:bg-amber-500 border-amber-600 text-white"
                        >
                          Grade Now
                        </Link>
                      ) : (
                        <Link
                          to={`/instructor/grading?submissionId=${sub.id}`}
                          className="btn btn-outline btn-xs"
                        >
                          Review Grade
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Submissions;
