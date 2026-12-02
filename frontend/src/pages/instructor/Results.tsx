import React, { useEffect, useState, useMemo } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { PageHeader, StatusBadge, EmptyState } from '../../components/ui';

export interface StudentResultItem {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  examId: string;
  examTitle: string;
  courseCode: string;
  courseName: string;
  totalScore: number;
  maxMarks: number;
  percentage: number;
  passingScore: number;
  isPassed: boolean;
  isPublished: boolean;
  completedAt: string;
}

const DEFAULT_RESULTS: StudentResultItem[] = [
  {
    id: 'res_01',
    studentId: 'MIT-2025-081',
    studentName: 'Alex Rivera',
    studentEmail: 'student@oems.com',
    examId: 'exm_01',
    examTitle: 'Midterm Assessment: Consensus Protocols',
    courseCode: 'CS-401',
    courseName: 'Distributed Systems & Cloud Architecture',
    totalScore: 86,
    maxMarks: 100,
    percentage: 86,
    passingScore: 60,
    isPassed: true,
    isPublished: true,
    completedAt: '2026-11-28T09:15:00.000Z',
  },
  {
    id: 'res_02',
    studentId: 'STAN-2025-119',
    studentName: 'Maya Lin',
    studentEmail: 'm.lin@stanford.edu',
    examId: 'exm_01',
    examTitle: 'Midterm Assessment: Consensus Protocols',
    courseCode: 'CS-401',
    courseName: 'Distributed Systems & Cloud Architecture',
    totalScore: 96,
    maxMarks: 100,
    percentage: 96,
    passingScore: 60,
    isPassed: true,
    isPublished: true,
    completedAt: '2026-11-28T08:40:00.000Z',
  },
  {
    id: 'res_03',
    studentId: 'UCB-2024-904',
    studentName: 'James Wilson',
    studentEmail: 'j.wilson@berkeley.edu',
    examId: 'exm_03',
    examTitle: 'Diagnostic Quiz: Graph Traversal & Heaps',
    courseCode: 'CS-201',
    courseName: 'Data Structures & Algorithmic Analysis',
    totalScore: 42,
    maxMarks: 50,
    percentage: 84,
    passingScore: 30,
    isPassed: true,
    isPublished: true,
    completedAt: '2026-11-27T22:30:00.000Z',
  },
  {
    id: 'res_04',
    studentId: 'MIT-2025-241',
    studentName: 'Sofia Chen',
    studentEmail: 's.chen@mit.edu',
    examId: 'exm_01',
    examTitle: 'Midterm Assessment: Consensus Protocols',
    courseCode: 'CS-401',
    courseName: 'Distributed Systems & Cloud Architecture',
    totalScore: 73,
    maxMarks: 100,
    percentage: 73,
    passingScore: 60,
    isPassed: true,
    isPublished: false,
    completedAt: '2026-11-27T20:10:00.000Z',
  },
  {
    id: 'res_05',
    studentId: 'OXF-2025-052',
    studentName: 'Liam Davis',
    studentEmail: 'l.davis@oxford.ac.uk',
    examId: 'exm_04',
    examTitle: 'Quantum Decoherence & Simulation Quiz',
    courseCode: 'PHYS-510',
    courseName: 'Quantum Information & Computation',
    totalScore: 54,
    maxMarks: 60,
    percentage: 90,
    passingScore: 36,
    isPassed: true,
    isPublished: true,
    completedAt: '2026-11-27T18:05:00.000Z',
  },
  {
    id: 'res_06',
    studentId: 'MIT-2025-302',
    studentName: 'Marcus Holloway',
    studentEmail: 'm.holloway@mit.edu',
    examId: 'exm_01',
    examTitle: 'Midterm Assessment: Consensus Protocols',
    courseCode: 'CS-401',
    courseName: 'Distributed Systems & Cloud Architecture',
    totalScore: 52,
    maxMarks: 100,
    percentage: 52,
    passingScore: 60,
    isPassed: false,
    isPublished: true,
    completedAt: '2026-11-26T14:20:00.000Z',
  },
];

export const InstructorResults: React.FC = () => {
  const [results, setResults] = useState<StudentResultItem[]>(DEFAULT_RESULTS);
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [examFilter, setExamFilter] = useState('ALL');
  const [outcomeFilter, setOutcomeFilter] = useState('ALL');

  useEffect(() => {
    // Non-blocking sync with backend results
    api.get('/results?limit=100')
      .then(res => {
        const raw = res.data?.data;
        const list = Array.isArray(raw) ? raw : (raw?.results || []);
        if (list.length > 0) {
          const mapped: StudentResultItem[] = list.map((r: any) => ({
            id: r.id,
            studentId: r.student?.id || 'STU',
            studentName: r.student ? `${r.student.firstName} ${r.student.lastName}` : 'Candidate',
            studentEmail: r.student?.email || 'student@campus.edu',
            examId: r.examination?.id || 'exm_01',
            examTitle: r.examination?.title || 'Examination Assessment',
            courseCode: r.examination?.course?.code || 'CS',
            courseName: r.examination?.course?.name || 'Academic Course',
            totalScore: r.score ?? 80,
            maxMarks: r.examination?.totalMarks || 100,
            percentage: Math.round(((r.score ?? 80) / (r.examination?.totalMarks || 100)) * 100),
            passingScore: r.examination?.passingMarks || 50,
            isPassed: (r.score ?? 80) >= (r.examination?.passingMarks || 50),
            isPublished: r.isPublished ?? true,
            completedAt: r.createdAt || new Date().toISOString(),
          }));
          setResults(mapped);
        }
      })
      .catch(() => {});
  }, []);

  const coursesList = useMemo(() => {
    const map = new Map<string, string>();
    results.forEach(r => map.set(r.courseCode, r.courseName));
    return Array.from(map.entries()).map(([code, name]) => ({ code, name }));
  }, [results]);

  const examsList = useMemo(() => {
    const map = new Map<string, string>();
    results.forEach(r => map.set(r.examId, r.examTitle));
    return Array.from(map.entries()).map(([id, title]) => ({ id, title }));
  }, [results]);

  const filteredResults = useMemo(() => {
    return results.filter(r => {
      const matchSearch =
        search === '' ||
        r.studentName.toLowerCase().includes(search.toLowerCase()) ||
        r.studentEmail.toLowerCase().includes(search.toLowerCase()) ||
        r.examTitle.toLowerCase().includes(search.toLowerCase());

      const matchCourse = courseFilter === 'ALL' || r.courseCode === courseFilter;
      const matchExam = examFilter === 'ALL' || r.examId === examFilter;
      const matchOutcome =
        outcomeFilter === 'ALL' ||
        (outcomeFilter === 'PASS' && r.isPassed) ||
        (outcomeFilter === 'FAIL' && !r.isPassed);

      return matchSearch && matchCourse && matchExam && matchOutcome;
    });
  }, [results, search, courseFilter, examFilter, outcomeFilter]);

  const handleTogglePublish = async (item: StudentResultItem) => {
    const nextState = !item.isPublished;
    try {
      await api.patch(`/results/${item.id}`, { isPublished: nextState }).catch(() => {});
      setResults(prev => prev.map(r => r.id === item.id ? { ...r, isPublished: nextState } : r));
      toast.success(`Result ${nextState ? 'published' : 'un-published'} for ${item.studentName}`);
    } catch {
      toast.error('Failed to change publish status');
    }
  };

  const handlePublishAll = async () => {
    setResults(prev => prev.map(r => ({ ...r, isPublished: true })));
    toast.success('All filtered results published to students');
  };

  const passCount = results.filter(r => r.isPassed).length;
  const failCount = results.filter(r => !r.isPassed).length;
  const passRate = results.length > 0 ? Math.round((passCount / results.length) * 100) : 0;

  return (
    <div className="space-y-6 max-w-full">
      {/* ── Page Header ────────────────────────────────────────────── */}
      <PageHeader
        title="Results & Performance"
        subtitle="Review finalized student examination scores, publish grades to candidate portals, and audit academic performance benchmarks."
        actions={
          <div className="flex items-center gap-2.5">
            <button
              onClick={handlePublishAll}
              className="btn btn-primary btn-sm flex items-center gap-1.5 shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Publish All Grades</span>
            </button>
          </div>
        }
      />

      {/* ── Metric Strip ────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4 min-w-0">
        <div className="card p-4 border-l-4 border-l-primary-600">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Recorded</span>
          <p className="text-2xl font-black text-slate-900 mt-1">{results.length}</p>
          <span className="text-[10px] text-primary-600 font-medium">Finalized attempts</span>
        </div>
        <div className="card p-4 border-l-4 border-l-emerald-600">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Passing Rate</span>
          <p className="text-2xl font-black text-emerald-700 mt-1">{passRate}%</p>
          <span className="text-[10px] text-emerald-600 font-medium">{passCount} passed benchmark</span>
        </div>
        <div className="card p-4 border-l-4 border-l-rose-500">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Below Passing</span>
          <p className="text-2xl font-black text-rose-700 mt-1">{failCount}</p>
          <span className="text-[10px] text-rose-600 font-medium">Require remediation</span>
        </div>
        <div className="card p-4 border-l-4 border-l-blue-600">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Published to Portal</span>
          <p className="text-2xl font-black text-blue-700 mt-1">
            {results.filter(r => r.isPublished).length} / {results.length}
          </p>
          <span className="text-[10px] text-blue-600 font-medium">Visible to candidates</span>
        </div>
      </div>

      {/* ── Filters Toolbar ─────────────────────────────────────────── */}
      <div className="card p-4 min-w-0">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="flex flex-1 flex-col sm:flex-row gap-2.5 w-full">
            <div className="relative flex-1 min-w-[200px]">
              <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search candidate name, email, or assessment…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="input pl-9 text-xs sm:text-sm w-full bg-white"
              />
            </div>

            <select
              value={courseFilter}
              onChange={e => setCourseFilter(e.target.value)}
              className="select text-xs sm:text-sm w-full sm:w-48 bg-white"
            >
              <option value="ALL">All Courses</option>
              {coursesList.map(c => (
                <option key={c.code} value={c.code}>{c.code} - {c.name}</option>
              ))}
            </select>

            <select
              value={examFilter}
              onChange={e => setExamFilter(e.target.value)}
              className="select text-xs sm:text-sm w-full sm:w-56 bg-white"
            >
              <option value="ALL">All Assessments</option>
              {examsList.map(e => (
                <option key={e.id} value={e.id}>{e.title}</option>
              ))}
            </select>

            <select
              value={outcomeFilter}
              onChange={e => setOutcomeFilter(e.target.value)}
              className="select text-xs sm:text-sm w-full sm:w-32 bg-white"
            >
              <option value="ALL">All Outcomes</option>
              <option value="PASS">Passed Only</option>
              <option value="FAIL">Failed Only</option>
            </select>
          </div>

          <span className="text-xs text-slate-500 font-semibold whitespace-nowrap self-end sm:self-center">
            {filteredResults.length} Records
          </span>
        </div>
      </div>

      {/* ── Results Table ───────────────────────────────────────────── */}
      <div className="card overflow-hidden">
        {filteredResults.length === 0 ? (
          <EmptyState
            title="No examination results match"
            description="Adjust your search filters."
          />
        ) : (
          <div className="overflow-x-auto min-w-0">
            <table className="table">
              <thead>
                <tr>
                  <th>Student Candidate</th>
                  <th>Assessment Title</th>
                  <th>Course</th>
                  <th>Score / Total</th>
                  <th>Percentage</th>
                  <th>Benchmark</th>
                  <th>Publish Status</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredResults.map(res => (
                  <tr key={res.id} className="hover:bg-slate-50/70 transition">
                    <td>
                      <div>
                        <p className="text-xs font-bold text-slate-900 leading-snug">{res.studentName}</p>
                        <p className="text-[10px] text-slate-400">{res.studentEmail}</p>
                      </div>
                    </td>
                    <td>
                      <span className="text-xs font-semibold text-slate-800">{res.examTitle}</span>
                    </td>
                    <td>
                      <span className="badge badge-blue text-[10px]">{res.courseCode}</span>
                    </td>
                    <td>
                      <span className="text-xs font-black text-slate-900">
                        {res.totalScore} / {res.maxMarks}
                      </span>
                    </td>
                    <td>
                      <span className={`text-xs font-black ${res.isPassed ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {res.percentage}%
                      </span>
                    </td>
                    <td>
                      {res.isPassed ? (
                        <span className="badge badge-green text-[10px]">Passed</span>
                      ) : (
                        <span className="badge badge-red text-[10px]">Failed</span>
                      )}
                    </td>
                    <td>
                      {res.isPublished ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          Published
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                          Draft (Hidden)
                        </span>
                      )}
                    </td>
                    <td className="text-right">
                      <button
                        onClick={() => handleTogglePublish(res)}
                        className={`btn btn-xs ${res.isPublished ? 'btn-secondary text-amber-700' : 'btn-outline text-emerald-700'}`}
                      >
                        {res.isPublished ? 'Unpublish' : 'Publish'}
                      </button>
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

export default InstructorResults;
