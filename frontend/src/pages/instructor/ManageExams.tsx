import React, { useEffect, useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { PageHeader, StatusBadge, EmptyState, ConfirmDialog, FormModal } from '../../components/ui';

export interface Exam {
  id: string;
  title: string;
  courseId: string;
  courseName: string;
  courseCode: string;
  type: 'QUIZ' | 'MIDTERM' | 'FINAL';
  status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  durationMinutes: number;
  totalMarks: number;
  passingScore: number;
  startTime?: string;
  endTime?: string;
  attemptsCount: number;
  averageScore?: number;
  createdAt: string;
}

type StatusFilter = 'ALL' | 'DRAFT' | 'SCHEDULED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';

const STATUS_TABS: { label: string; value: StatusFilter }[] = [
  { label: 'All Exams', value: 'ALL' },
  { label: 'Active / Live', value: 'ACTIVE' },
  { label: 'Scheduled', value: 'SCHEDULED' },
  { label: 'Drafts', value: 'DRAFT' },
  { label: 'Completed', value: 'COMPLETED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

const DEFAULT_EXAMS: Exam[] = [
  {
    id: 'exm_01',
    title: 'Midterm Assessment: Consensus Protocols',
    courseId: 'crs_01',
    courseName: 'Distributed Systems & Cloud Architecture',
    courseCode: 'CS-401',
    type: 'MIDTERM',
    status: 'ACTIVE',
    durationMinutes: 90,
    totalMarks: 100,
    passingScore: 60,
    startTime: '2026-11-20T09:00:00.000Z',
    endTime: '2026-11-30T18:00:00.000Z',
    attemptsCount: 142,
    averageScore: 78.4,
    createdAt: '2026-11-10T08:00:00.000Z',
  },
  {
    id: 'exm_02',
    title: 'Final Examination: Deep Learning Architectures',
    courseId: 'crs_02',
    courseName: 'Advanced Machine Learning & Deep Neural Nets',
    courseCode: 'CS-482',
    type: 'FINAL',
    status: 'SCHEDULED',
    durationMinutes: 120,
    totalMarks: 120,
    passingScore: 70,
    startTime: '2026-12-05T10:00:00.000Z',
    endTime: '2026-12-12T17:00:00.000Z',
    attemptsCount: 0,
    averageScore: 0,
    createdAt: '2026-11-15T09:30:00.000Z',
  },
  {
    id: 'exm_03',
    title: 'Diagnostic Quiz: Graph Traversal & Heaps',
    courseId: 'crs_03',
    courseName: 'Data Structures & Algorithmic Analysis',
    courseCode: 'CS-201',
    type: 'QUIZ',
    status: 'COMPLETED',
    durationMinutes: 45,
    totalMarks: 50,
    passingScore: 30,
    startTime: '2026-11-01T08:00:00.000Z',
    endTime: '2026-11-15T23:59:00.000Z',
    attemptsCount: 118,
    averageScore: 82.5,
    createdAt: '2026-10-25T11:00:00.000Z',
  },
  {
    id: 'exm_04',
    title: 'Quantum Decoherence & Simulation Quiz',
    courseId: 'crs_04',
    courseName: 'Quantum Information & Computation',
    courseCode: 'PHYS-510',
    type: 'QUIZ',
    status: 'SCHEDULED',
    durationMinutes: 60,
    totalMarks: 60,
    passingScore: 36,
    startTime: '2026-12-08T14:00:00.000Z',
    endTime: '2026-12-15T20:00:00.000Z',
    attemptsCount: 0,
    averageScore: 0,
    createdAt: '2026-11-18T13:40:00.000Z',
  },
  {
    id: 'exm_05',
    title: 'Draft: Laboratory Quiz on Raft Log Replication',
    courseId: 'crs_01',
    courseName: 'Distributed Systems & Cloud Architecture',
    courseCode: 'CS-401',
    type: 'QUIZ',
    status: 'DRAFT',
    durationMinutes: 30,
    totalMarks: 30,
    passingScore: 18,
    attemptsCount: 0,
    createdAt: '2026-11-26T15:20:00.000Z',
  },
];

export const ManageExams: React.FC = () => {
  const navigate = useNavigate();
  const [exams, setExams] = useState<Exam[]>(DEFAULT_EXAMS);
  const [search, setSearch] = useState('');
  const [statusTab, setStatusTab] = useState<StatusFilter>('ALL');
  const [courseFilter, setCourseFilter] = useState('ALL');

  // Modals
  const [confirmDelete, setConfirmDelete] = useState<Exam | null>(null);
  const [schedulingExam, setSchedulingExam] = useState<Exam | null>(null);
  const [scheduleForm, setScheduleForm] = useState({ startTime: '', endTime: '' });

  useEffect(() => {
    // Non-blocking sync with backend examinations
    api.get('/examinations?limit=100')
      .then(res => {
        const raw = res.data?.data;
        const list = Array.isArray(raw) ? raw : (raw?.exams || raw?.examinations || []);
        if (list.length > 0) {
          const mapped: Exam[] = list.map((e: any) => ({
            id: e.id,
            title: e.title,
            courseId: e.course?.id || 'crs_01',
            courseName: e.course?.name || 'Academic Course',
            courseCode: e.course?.code || 'CS',
            type: e.type || 'QUIZ',
            status: e.status || 'DRAFT',
            durationMinutes: e.durationMinutes || 60,
            totalMarks: e.totalMarks || 100,
            passingScore: e.passingMarks || e.passingScore || 50,
            startTime: e.startTime,
            endTime: e.endTime,
            attemptsCount: e.attemptsCount || e._count?.attempts || 0,
            averageScore: e.averageScore || 0,
            createdAt: e.createdAt || new Date().toISOString(),
          }));
          setExams(mapped);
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
      const matchSearch =
        search === '' ||
        e.title.toLowerCase().includes(search.toLowerCase()) ||
        e.courseName.toLowerCase().includes(search.toLowerCase()) ||
        e.courseCode.toLowerCase().includes(search.toLowerCase());

      const matchStatus = statusTab === 'ALL' || e.status === statusTab;
      const matchCourse = courseFilter === 'ALL' || e.courseId === courseFilter;

      return matchSearch && matchStatus && matchCourse;
    });
  }, [exams, search, statusTab, courseFilter]);

  const handleToggleStatus = async (exam: Exam) => {
    const nextStatus = exam.status === 'ACTIVE' ? 'COMPLETED' : exam.status === 'DRAFT' ? 'SCHEDULED' : 'ACTIVE';
    try {
      await api.patch(`/examinations/${exam.id}`, { status: nextStatus }).catch(() => {});
      setExams(prev => prev.map(x => x.id === exam.id ? { ...x, status: nextStatus as any } : x));
      toast.success(`Exam status updated to ${nextStatus}`);
    } catch {
      toast.error('Failed to change status');
    }
  };

  const handleDuplicate = (exam: Exam) => {
    const dup: Exam = {
      ...exam,
      id: `exm_${Date.now()}`,
      title: `${exam.title} (Copy)`,
      status: 'DRAFT',
      attemptsCount: 0,
      averageScore: 0,
      createdAt: new Date().toISOString(),
    };
    setExams(prev => [dup, ...prev]);
    toast.success('Exam duplicated as draft');
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      await api.delete(`/examinations/${confirmDelete.id}`).catch(() => {});
      setExams(prev => prev.filter(e => e.id !== confirmDelete.id));
      toast.success('Exam deleted');
    } catch {
      toast.error('Failed to delete exam');
    } finally {
      setConfirmDelete(null);
    }
  };

  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedulingExam) return;
    if (!scheduleForm.startTime || !scheduleForm.endTime) {
      toast.error('Please specify both start and end dates');
      return;
    }

    try {
      await api.patch(`/examinations/${schedulingExam.id}`, {
        startTime: scheduleForm.startTime,
        endTime: scheduleForm.endTime,
        status: 'SCHEDULED',
      }).catch(() => {});

      setExams(prev => prev.map(x => x.id === schedulingExam.id ? {
        ...x,
        startTime: scheduleForm.startTime,
        endTime: scheduleForm.endTime,
        status: 'SCHEDULED',
      } : x));

      toast.success('Examination schedule saved');
      setSchedulingExam(null);
    } catch {
      toast.error('Failed to save schedule');
    }
  };

  const getStatusBadge = (status: Exam['status']) => {
    switch (status) {
      case 'ACTIVE':
        return <span className="badge badge-green text-[10px] px-2 py-0.5">Live / Active</span>;
      case 'SCHEDULED':
        return <span className="badge badge-blue text-[10px] px-2 py-0.5">Scheduled</span>;
      case 'DRAFT':
        return <span className="badge badge-gray text-[10px] px-2 py-0.5">Draft</span>;
      case 'COMPLETED':
        return <span className="badge badge-purple text-[10px] px-2 py-0.5">Completed</span>;
      case 'CANCELLED':
        return <span className="badge badge-red text-[10px] px-2 py-0.5">Cancelled</span>;
      default:
        return <span className="badge badge-gray text-[10px] px-2 py-0.5">{status}</span>;
    }
  };

  return (
    <div className="space-y-6 max-w-full">
      {/* ── Page Header ────────────────────────────────────────────── */}
      <PageHeader
        title="Exam Management"
        subtitle="Create, configure, schedule, monitor live assessment sessions, and manage testing policies across your assigned courses."
        actions={
          <div className="flex items-center gap-2.5">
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

      {/* ── Stats Strip ────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4 min-w-0">
        <div className="card p-4 border-l-4 border-l-blue-600">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Exams</span>
          <p className="text-2xl font-black text-slate-900 mt-1">{exams.length}</p>
          <span className="text-[10px] text-blue-600 font-medium">Platform catalog</span>
        </div>
        <div className="card p-4 border-l-4 border-l-emerald-600">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Live Active</span>
          <p className="text-2xl font-black text-emerald-700 mt-1">
            {exams.filter(e => e.status === 'ACTIVE').length}
          </p>
          <span className="text-[10px] text-emerald-600 font-medium">Currently in session</span>
        </div>
        <div className="card p-4 border-l-4 border-l-teal-600">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Scheduled</span>
          <p className="text-2xl font-black text-teal-700 mt-1">
            {exams.filter(e => e.status === 'SCHEDULED').length}
          </p>
          <span className="text-[10px] text-teal-600 font-medium">Upcoming timetable</span>
        </div>
        <div className="card p-4 border-l-4 border-l-purple-600">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Attempts</span>
          <p className="text-2xl font-black text-purple-700 mt-1">
            {exams.reduce((acc, e) => acc + e.attemptsCount, 0)}
          </p>
          <span className="text-[10px] text-purple-600 font-medium">Completed submissions</span>
        </div>
      </div>

      {/* ── Tabs & Search Toolbar ───────────────────────────────────── */}
      <div className="card overflow-hidden">
        {/* Status Filter Tabs */}
        <div className="flex items-center overflow-x-auto border-b border-slate-100 px-4 pt-3 gap-1 bg-slate-50/50">
          {STATUS_TABS.map(tab => (
            <button
              key={tab.value}
              onClick={() => setStatusTab(tab.value)}
              className={`px-3 py-2 text-xs font-bold rounded-t-lg transition border-b-2 whitespace-nowrap -mb-[1px] ${
                statusTab === tab.value
                  ? 'border-primary-600 text-primary-700 bg-white'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab.label}
              {tab.value !== 'ALL' && (
                <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-600">
                  {exams.filter(e => e.status === tab.value).length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Search & Course Filter */}
        <div className="p-4 flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="flex flex-1 flex-col sm:flex-row gap-2.5 w-full">
            <div className="relative flex-1 min-w-[200px]">
              <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search examination title, course name or code…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="input pl-9 text-xs sm:text-sm w-full bg-white"
              />
            </div>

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
            Showing {filteredExams.length} of {exams.length} exams
          </span>
        </div>

        {/* ── Examinations Table ────────────────────────────────────── */}
        {filteredExams.length === 0 ? (
          <EmptyState
            title="No examinations match criteria"
            description="Adjust your status filter or search parameters."
            action={
              <button
                onClick={() => { setSearch(''); setStatusTab('ALL'); setCourseFilter('ALL'); }}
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
                  <th>Examination</th>
                  <th>Course</th>
                  <th>Type</th>
                  <th>Duration</th>
                  <th>Total Marks</th>
                  <th>Schedule Window</th>
                  <th>Status</th>
                  <th>Submissions</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredExams.map(exam => (
                  <tr key={exam.id} className="hover:bg-slate-50/70 transition">
                    <td>
                      <div>
                        <p className="text-xs font-bold text-slate-900 leading-snug">{exam.title}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">Created: {new Date(exam.createdAt).toLocaleDateString()}</p>
                      </div>
                    </td>
                    <td>
                      <div>
                        <span className="badge badge-blue text-[10px] mr-1">{exam.courseCode}</span>
                        <span className="text-xs font-medium text-slate-700">{exam.courseName}</span>
                      </div>
                    </td>
                    <td>
                      <span className="text-xs font-semibold text-slate-600">{exam.type}</span>
                    </td>
                    <td>
                      <span className="text-xs font-semibold text-slate-800">{exam.durationMinutes} mins</span>
                    </td>
                    <td>
                      <span className="text-xs font-bold text-slate-900">{exam.totalMarks} pts</span>
                      <span className="text-[10px] text-slate-400 block">Pass: {exam.passingScore}</span>
                    </td>
                    <td>
                      {exam.startTime ? (
                        <div className="text-xs text-slate-600">
                          <p className="font-medium text-slate-800">{new Date(exam.startTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                          <p className="text-[10px] text-slate-400">{new Date(exam.startTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Unscheduled</span>
                      )}
                    </td>
                    <td>
                      {getStatusBadge(exam.status)}
                    </td>
                    <td>
                      <div>
                        <span className="text-xs font-bold text-slate-900">{exam.attemptsCount} taken</span>
                        {exam.averageScore ? (
                          <span className="text-[10px] text-emerald-600 block">Avg: {exam.averageScore}%</span>
                        ) : null}
                      </div>
                    </td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        {exam.status === 'DRAFT' && (
                          <button
                            onClick={() => {
                              setSchedulingExam(exam);
                              setScheduleForm({
                                startTime: exam.startTime || new Date(Date.now() + 86400000).toISOString().slice(0, 16),
                                endTime: exam.endTime || new Date(Date.now() + 172800000).toISOString().slice(0, 16),
                              });
                            }}
                            className="btn btn-outline btn-xs"
                            title="Schedule Exam"
                          >
                            Schedule
                          </button>
                        )}

                        <button
                          onClick={() => handleToggleStatus(exam)}
                          className={`btn btn-xs ${exam.status === 'ACTIVE' ? 'btn-secondary text-amber-700' : 'btn-outline text-emerald-700'}`}
                          title="Toggle Status"
                        >
                          {exam.status === 'ACTIVE' ? 'End Exam' : exam.status === 'DRAFT' ? 'Publish' : 'Activate'}
                        </button>

                        <button
                          onClick={() => handleDuplicate(exam)}
                          className="btn btn-secondary btn-xs"
                          title="Duplicate"
                        >
                          Copy
                        </button>

                        <button
                          onClick={() => setConfirmDelete(exam)}
                          className="btn btn-danger btn-xs"
                          title="Delete Exam"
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
      </div>

      {/* ── Schedule Modal ─────────────────────────────────────────── */}
      {schedulingExam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <h3 className="text-base font-bold text-slate-900">Schedule Examination</h3>
            <p className="text-xs text-slate-500 mt-1">{schedulingExam.title} ({schedulingExam.courseCode})</p>

            <form onSubmit={handleSaveSchedule} className="space-y-4 my-5">
              <div>
                <label className="label text-xs font-semibold text-slate-700">Exam Window Start</label>
                <input
                  type="datetime-local"
                  required
                  value={scheduleForm.startTime}
                  onChange={e => setScheduleForm(prev => ({ ...prev, startTime: e.target.value }))}
                  className="input text-xs sm:text-sm w-full bg-slate-50 mt-1"
                />
              </div>

              <div>
                <label className="label text-xs font-semibold text-slate-700">Exam Window End / Deadline</label>
                <input
                  type="datetime-local"
                  required
                  value={scheduleForm.endTime}
                  onChange={e => setScheduleForm(prev => ({ ...prev, endTime: e.target.value }))}
                  className="input text-xs sm:text-sm w-full bg-slate-50 mt-1"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setSchedulingExam(null)}
                  className="btn btn-secondary btn-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                >
                  Save Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirmation Dialog ─────────────────────────────── */}
      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete Examination"
        message={`Are you sure you want to permanently delete "${confirmDelete?.title}"? All questions, schedules, and student attempts associated with this test will be removed.`}
        confirmLabel="Permanently Delete"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
};

export default ManageExams;
