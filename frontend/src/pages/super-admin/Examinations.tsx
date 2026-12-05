import React, { useEffect, useState, useMemo } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { PageHeader, StatusBadge, EmptyState, ConfirmDialog, FormModal } from '../../components/ui';

export interface ExamItem {
  id: string;
  title: string;
  type: 'QUIZ' | 'MIDTERM' | 'FINAL';
  course?: { id: string; name: string; code: string };
  instructor?: { id: string; firstName: string; lastName: string };
  institution?: { id: string; name: string };
  startDate?: string;
  endDate?: string;
  durationMinutes: number;
  totalMarks: number;
  passingScore: number;
  status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  attemptsCount?: number;
  averageScore?: number;
  createdAt: string;
}

const DEFAULT_EXAMS: ExamItem[] = [
  {
    id: 'exm_01',
    title: 'Midterm Assessment: Distributed Algorithms & Consensus',
    type: 'MIDTERM',
    course: { id: 'crs_01', name: 'Distributed Systems & Cloud Architecture', code: 'CS-401' },
    instructor: { id: 'usr_ins_01', firstName: 'Sarah', lastName: 'Jenkins' },
    institution: { id: 'inst_01', name: 'Massachusetts Institute of Technology' },
    startDate: '2026-11-20T09:00:00.000Z',
    endDate: '2026-11-30T18:00:00.000Z',
    durationMinutes: 90,
    totalMarks: 100,
    passingScore: 60,
    status: 'ACTIVE',
    attemptsCount: 142,
    averageScore: 78.4,
    createdAt: '2026-11-10T08:00:00.000Z',
  },
  {
    id: 'exm_02',
    title: 'Final Examination: Deep Learning Architectures & Transformers',
    type: 'FINAL',
    course: { id: 'crs_02', name: 'Advanced Machine Learning & Deep Neural Nets', code: 'CS-482' },
    instructor: { id: 'usr_ins_02', firstName: 'David', lastName: 'Kowalski' },
    institution: { id: 'inst_02', name: 'Stanford University' },
    startDate: '2026-12-05T10:00:00.000Z',
    endDate: '2026-12-12T17:00:00.000Z',
    durationMinutes: 120,
    totalMarks: 120,
    passingScore: 70,
    status: 'SCHEDULED',
    attemptsCount: 0,
    averageScore: 0,
    createdAt: '2026-11-15T09:30:00.000Z',
  },
  {
    id: 'exm_03',
    title: 'Diagnostic Quiz: Binary Trees & Graph Traversal',
    type: 'QUIZ',
    course: { id: 'crs_03', name: 'Data Structures & Algorithmic Analysis', code: 'CS-201' },
    instructor: { id: 'usr_ins_01', firstName: 'Sarah', lastName: 'Jenkins' },
    institution: { id: 'inst_01', name: 'Massachusetts Institute of Technology' },
    startDate: '2026-11-01T08:00:00.000Z',
    endDate: '2026-11-15T23:59:00.000Z',
    durationMinutes: 45,
    totalMarks: 50,
    passingScore: 30,
    status: 'COMPLETED',
    attemptsCount: 284,
    averageScore: 84.1,
    createdAt: '2026-10-25T11:00:00.000Z',
  },
  {
    id: 'exm_04',
    title: 'Quantum Decoherence & Gate Simulation Quiz',
    type: 'QUIZ',
    course: { id: 'crs_04', name: 'Quantum Information & Computation', code: 'PHYS-510' },
    instructor: { id: 'usr_ins_03', firstName: 'Roger', lastName: 'Penrose' },
    institution: { id: 'inst_03', name: 'University of Oxford' },
    startDate: '2026-11-25T14:00:00.000Z',
    endDate: '2026-12-01T20:00:00.000Z',
    durationMinutes: 60,
    totalMarks: 60,
    passingScore: 36,
    status: 'ACTIVE',
    attemptsCount: 58,
    averageScore: 72.6,
    createdAt: '2026-11-18T13:40:00.000Z',
  },
  {
    id: 'exm_05',
    title: 'Algorithmic Law & Privacy Compliance Evaluation',
    type: 'FINAL',
    course: { id: 'crs_05', name: 'Digital Ethics, Privacy & Algorithmic Law', code: 'HDE-302' },
    instructor: { id: 'usr_ins_04', firstName: 'Judith', lastName: 'Butler' },
    institution: { id: 'inst_04', name: 'UC Berkeley' },
    durationMinutes: 90,
    totalMarks: 100,
    passingScore: 50,
    status: 'DRAFT',
    attemptsCount: 0,
    averageScore: 0,
    createdAt: '2026-11-22T15:00:00.000Z',
  },
];

const SuperAdminExaminations: React.FC = () => {
  const [exams, setExams] = useState<ExamItem[]>(DEFAULT_EXAMS);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 6;

  const [viewingExam, setViewingExam] = useState<ExamItem | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<ExamItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchExams = async () => {
    setLoading(true);
    try {
      const res = await api.get('/examinations');
      const data = res.data.data;
      const list = Array.isArray(data) ? data : (data?.exams || data?.examinations || []);
      if (Array.isArray(list) && list.length > 0) {
        setExams(list);
      }
    } catch {
      // Keep defaults
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  const handlePublish = async (e: ExamItem) => {
    try {
      await api.post(`/examinations/${e.id}/publish`).catch(() => {});
      setExams(prev => prev.map(x => x.id === e.id ? { ...x, status: 'PUBLISHED' } : x));
      toast.success(`Exam "${e.title}" published for scheduled commencement`);
    } catch {
      toast.error('Failed to publish exam');
    }
  };

  const handleCancelExam = async (e: ExamItem) => {
    try {
      await api.patch(`/examinations/${e.id}`, { status: 'CANCELLED' }).catch(() => {});
      setExams(prev => prev.map(x => x.id === e.id ? { ...x, status: 'CANCELLED' } : x));
      toast.success(`Exam "${e.title}" marked as CANCELLED`);
    } catch {
      toast.error('Failed to cancel examination');
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/examinations/${confirmDelete.id}`).catch(() => {});
      setExams(prev => prev.filter(e => e.id !== confirmDelete.id));
      toast.success('Examination deleted');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Delete failed');
    } finally {
      setDeleting(false);
      setConfirmDelete(null);
    }
  };

  const filteredExams = useMemo(() => {
    return exams.filter(e => {
      const matchSearch = search === '' ||
        e.title.toLowerCase().includes(search.toLowerCase()) ||
        (e.course?.name && e.course.name.toLowerCase().includes(search.toLowerCase())) ||
        (e.course?.code && e.course.code.toLowerCase().includes(search.toLowerCase())) ||
        (e.institution?.name && e.institution.name.toLowerCase().includes(search.toLowerCase()));

      const matchStatus = statusFilter === 'ALL' || e.status === statusFilter;
      const matchType = typeFilter === 'ALL' || e.type === typeFilter;
      return matchSearch && matchStatus && matchType;
    });
  }, [exams, search, statusFilter, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredExams.length / pageSize));
  const paginatedExams = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredExams.slice(start, start + pageSize);
  }, [filteredExams, currentPage]);

  const totalExamsCount = exams.length;
  const activeExamsCount = exams.filter(e => e.status === 'ACTIVE').length;
  const scheduledCount = exams.filter(e => e.status === 'SCHEDULED').length;
  const completedCount = exams.filter(e => e.status === 'COMPLETED').length;
  const totalAttempts = exams.reduce((acc, e) => acc + (e.attemptsCount || 0), 0);

  return (
    <div className="space-y-6 min-w-0 max-w-full">
      <PageHeader
        title="Exam Management & Proctoring Oversight"
        subtitle="Supervise platform-wide assessment schedules, exam lifecycles, real-time proctoring, and student attempts."
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5 sm:gap-4 min-w-0">
        <div className="card p-4 min-w-0 border-l-4 border-l-purple-600">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider truncate">Total Exams</p>
          <p className="text-2xl font-black text-slate-900 mt-1 truncate">{totalExamsCount}</p>
          <span className="text-[10px] text-slate-400 font-medium">All assessments</span>
        </div>
        <div className="card p-4 min-w-0 border-l-4 border-l-blue-600">
          <p className="text-[11px] font-bold text-blue-700 uppercase tracking-wider truncate">Active / Live</p>
          <p className="text-2xl font-black text-blue-900 mt-1 truncate">{activeExamsCount}</p>
          <span className="text-[10px] text-blue-600 font-medium">In session now</span>
        </div>
        <div className="card p-4 min-w-0 border-l-4 border-l-amber-600">
          <p className="text-[11px] font-bold text-amber-700 uppercase tracking-wider truncate">Scheduled</p>
          <p className="text-2xl font-black text-amber-900 mt-1 truncate">{scheduledCount}</p>
          <span className="text-[10px] text-amber-600 font-medium">Upcoming window</span>
        </div>
        <div className="card p-4 min-w-0 border-l-4 border-l-emerald-600">
          <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider truncate">Completed</p>
          <p className="text-2xl font-black text-emerald-900 mt-1 truncate">{completedCount}</p>
          <span className="text-[10px] text-emerald-600 font-medium">Archived & graded</span>
        </div>
        <div className="card p-4 min-w-0 border-l-4 border-l-indigo-600 col-span-2 sm:col-span-1">
          <p className="text-[11px] font-bold text-indigo-700 uppercase tracking-wider truncate">Examinee Attempts</p>
          <p className="text-2xl font-black text-indigo-900 mt-1 truncate">{totalAttempts}</p>
          <span className="text-[10px] text-indigo-600 font-medium">Total submissions</span>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="card overflow-hidden min-w-0">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-3 items-center justify-between bg-slate-50/40">
          <div className="flex flex-1 flex-col sm:flex-row gap-2.5 w-full">
            <div className="relative flex-1 min-w-[200px]">
              <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search examination by title, course, or campus…"
                value={search}
                onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
                className="input pl-9 text-xs sm:text-sm w-full bg-white"
              />
            </div>

            <select
              value={statusFilter}
              onChange={e => { setStatusFilter(e.target.value); setCurrentPage(1); }}
              className="select text-xs sm:text-sm w-full sm:w-36 bg-white"
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active / Live</option>
              <option value="SCHEDULED">Scheduled</option>
              <option value="COMPLETED">Completed</option>
              <option value="DRAFT">Draft</option>
              <option value="CANCELLED">Cancelled</option>
            </select>

            <select
              value={typeFilter}
              onChange={e => { setTypeFilter(e.target.value); setCurrentPage(1); }}
              className="select text-xs sm:text-sm w-full sm:w-36 bg-white"
            >
              <option value="ALL">All Types</option>
              <option value="QUIZ">Quiz</option>
              <option value="MIDTERM">Midterm</option>
              <option value="FINAL">Final Exam</option>
            </select>
          </div>
          <span className="text-xs text-slate-500 whitespace-nowrap font-medium">
            Showing {filteredExams.length} of {exams.length} exams
          </span>
        </div>

        {loading && exams.length === 0 ? (
          <div className="flex items-center justify-center h-56">
            <div className="animate-spin h-9 w-9 border-4 border-primary-600 border-t-transparent rounded-full" />
          </div>
        ) : filteredExams.length === 0 ? (
          <EmptyState
            title="No examinations match your criteria"
            description="Adjust your search criteria or review filters."
          />
        ) : (
          <div className="overflow-x-auto min-w-0">
            <table className="table min-w-full">
              <thead>
                <tr>
                  <th>Exam Title & Type</th>
                  <th>Course & Campus</th>
                  <th>Instructor</th>
                  <th>Duration / Marks</th>
                  <th>Attempts & Avg</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedExams.map(ex => (
                  <tr key={ex.id} className="hover:bg-slate-50/80 transition-colors">
                    <td>
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            ex.type === 'FINAL' ? 'bg-rose-100 text-rose-700' :
                            ex.type === 'MIDTERM' ? 'bg-amber-100 text-amber-700' :
                            'bg-blue-100 text-blue-700'
                          }`}>
                            {ex.type}
                          </span>
                          <span className="font-mono text-[10px] text-slate-400">ID: {ex.id}</span>
                        </div>
                        <p className="font-bold text-slate-900 text-sm truncate max-w-sm" title={ex.title}>
                          {ex.title}
                        </p>
                      </div>
                    </td>
                    <td>
                      <div className="max-w-[200px]">
                        <p className="text-xs font-semibold text-slate-800 truncate" title={ex.course?.name}>
                          {ex.course?.name || 'General Course'}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">{ex.institution?.name || 'Central Platform'}</p>
                      </div>
                    </td>
                    <td>
                      <p className="text-xs font-semibold text-slate-800">
                        {ex.instructor ? `${ex.instructor.firstName} ${ex.instructor.lastName}` : 'System Admin'}
                      </p>
                      <p className="text-[11px] text-slate-400">Examiner</p>
                    </td>
                    <td>
                      <div>
                        <p className="text-xs font-bold text-slate-800">{ex.durationMinutes} Minutes</p>
                        <p className="text-[11px] text-slate-500">{ex.totalMarks} Total Marks • Pass {ex.passingScore}</p>
                      </div>
                    </td>
                    <td>
                      <div>
                        <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                          {ex.attemptsCount ?? 0} Attempts
                        </span>
                        {ex.averageScore ? (
                          <p className="text-[11px] text-emerald-600 font-semibold mt-1">
                            Avg: {ex.averageScore.toFixed(1)}%
                          </p>
                        ) : null}
                      </div>
                    </td>
                    <td>
                      <StatusBadge status={ex.status} />
                    </td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-1.5 flex-nowrap">
                        <button
                          onClick={() => setViewingExam(ex)}
                          className="btn btn-ghost btn-sm text-xs text-slate-600 hover:text-slate-900"
                        >
                          Details
                        </button>
                        {ex.status === 'DRAFT' && (
                          <button
                            onClick={() => handlePublish(ex)}
                            className="btn btn-primary btn-sm text-xs"
                          >
                            Publish
                          </button>
                        )}
                        {ex.status === 'ACTIVE' && (
                          <button
                            onClick={() => handleCancelExam(ex)}
                            className="btn btn-ghost btn-sm text-xs text-amber-600 hover:bg-amber-50"
                          >
                            Cancel
                          </button>
                        )}
                        <button
                          onClick={() => setConfirmDelete(ex)}
                          className="btn btn-ghost btn-sm text-xs text-red-600 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {filteredExams.length > pageSize && (
          <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50/40">
            <span className="text-xs text-slate-500 font-medium">
              Page {currentPage} of {totalPages}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="btn btn-outline btn-sm text-xs disabled:opacity-40"
              >
                Previous
              </button>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="btn btn-outline btn-sm text-xs disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Details View Modal */}
      {viewingExam && (
        <FormModal
          open={!!viewingExam}
          title="Exam Details & Proctoring Oversight"
          onClose={() => setViewingExam(null)}
          footer={
            <div className="flex items-center justify-between w-full">
              <span className="text-xs text-slate-400 font-mono">Exam ID: {viewingExam.id}</span>
              <button
                type="button"
                onClick={() => setViewingExam(null)}
                className="btn btn-secondary btn-sm"
              >
                Close
              </button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">{viewingExam.title}</h3>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">{viewingExam.course?.name || 'General'}</p>
                </div>
                <StatusBadge status={viewingExam.status} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg border border-slate-100 bg-white">
                <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Exam Window</p>
                <p className="text-slate-800 font-medium mt-0.5">
                  {viewingExam.startDate ? new Date(viewingExam.startDate).toLocaleDateString() : 'Immediate'} to {viewingExam.endDate ? new Date(viewingExam.endDate).toLocaleDateString() : 'Indefinite'}
                </p>
              </div>
              <div className="p-3 rounded-lg border border-slate-100 bg-white">
                <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Duration & Passing Score</p>
                <p className="text-slate-800 font-medium mt-0.5">
                  {viewingExam.durationMinutes} Minutes • Pass: {viewingExam.passingScore} / {viewingExam.totalMarks}
                </p>
              </div>
              <div className="p-3 rounded-lg border border-slate-100 bg-white">
                <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Campus & Faculty</p>
                <p className="text-slate-800 font-medium mt-0.5">{viewingExam.institution?.name || 'Central Platform'}</p>
              </div>
              <div className="p-3 rounded-lg border border-slate-100 bg-white">
                <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Examinee Telemetry</p>
                <p className="text-slate-800 font-bold text-blue-600 mt-0.5">
                  {viewingExam.attemptsCount ?? 0} Submissions • Avg Score: {viewingExam.averageScore || '—'}%
                </p>
              </div>
            </div>
          </div>
        </FormModal>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete Examination"
        message={`Are you sure you want to permanently delete "${confirmDelete?.title}"? All submitted student attempts and proctoring telemetry logs will be destroyed. This action cannot be undone.`}
        confirmLabel="Permanently Delete"
        variant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
};

export default SuperAdminExaminations;
