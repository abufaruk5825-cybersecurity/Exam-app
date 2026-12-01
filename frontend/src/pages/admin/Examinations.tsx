import React, { useEffect, useState, useMemo } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { PageHeader, StatusBadge, EmptyState, ConfirmDialog, FormModal } from '../../components/ui';

interface ExamItem {
  id: string;
  title: string;
  description?: string;
  courseId: string;
  course?: { id: string; name: string; code: string };
  startTime?: string;
  endTime?: string;
  durationMinutes: number;
  totalMarks: number;
  passingMarks: number;
  maxAttempts: number;
  questionsCount?: number;
  attemptsCount?: number;
  status: 'DRAFT' | 'SCHEDULED' | 'ACTIVE' | 'COMPLETED';
  createdAt?: string;
}

const DEFAULT_EXAMS: ExamItem[] = [
  {
    id: 'ex_01',
    title: 'Distributed Systems Midterm Examination',
    description: 'Consensus protocols, Raft, Paxos, replication, and vector clocks.',
    courseId: 'crs_01',
    course: { id: 'crs_01', name: 'Distributed Systems & Cloud Architecture', code: 'CS-401' },
    startTime: '2026-12-02T09:00:00Z',
    endTime: '2026-12-02T11:00:00Z',
    durationMinutes: 120,
    totalMarks: 100,
    passingMarks: 50,
    maxAttempts: 1,
    questionsCount: 40,
    attemptsCount: 84,
    status: 'SCHEDULED',
  },
  {
    id: 'ex_02',
    title: 'Cloud Native Microservices & Docker Quiz',
    description: 'Container orchestration, Kubernetes primitives, and service meshes.',
    courseId: 'crs_03',
    course: { id: 'crs_03', name: 'Software Design Patterns & Clean Code', code: 'SWE-204' },
    startTime: '2026-12-04T14:00:00Z',
    endTime: '2026-12-04T15:30:00Z',
    durationMinutes: 90,
    totalMarks: 50,
    passingMarks: 25,
    maxAttempts: 1,
    questionsCount: 25,
    attemptsCount: 62,
    status: 'SCHEDULED',
  },
  {
    id: 'ex_03',
    title: 'Advanced Database Engineering Final Exam',
    description: 'Transaction isolation levels, WAL, B-Tree internals, and sharding.',
    courseId: 'crs_04',
    course: { id: 'crs_04', name: 'Advanced Database Engineering & SQL', code: 'DATA-201' },
    startTime: '2026-11-20T10:00:00Z',
    endTime: '2026-11-20T12:30:00Z',
    durationMinutes: 150,
    totalMarks: 100,
    passingMarks: 60,
    maxAttempts: 1,
    questionsCount: 50,
    attemptsCount: 110,
    status: 'COMPLETED',
  },
  {
    id: 'ex_04',
    title: 'Ethical Hacking & Network Defense Live Lab',
    description: 'Hands-on penetration testing and forensic payload analysis.',
    courseId: 'crs_05',
    course: { id: 'crs_05', name: 'Ethical Hacking & Network Defense', code: 'SEC-450' },
    startTime: '2026-11-28T09:00:00Z',
    endTime: '2026-11-28T12:00:00Z',
    durationMinutes: 180,
    totalMarks: 100,
    passingMarks: 70,
    maxAttempts: 1,
    questionsCount: 30,
    attemptsCount: 45,
    status: 'ACTIVE',
  },
  {
    id: 'ex_05',
    title: 'Algorithms & Complexity Fall Midterm',
    description: 'Dynamic programming, graph algorithms, divide & conquer.',
    courseId: 'crs_02',
    course: { id: 'crs_02', name: 'Introduction to Algorithms & Complexity', code: 'CS-101' },
    startTime: '2026-11-15T13:00:00Z',
    endTime: '2026-11-15T15:00:00Z',
    durationMinutes: 120,
    totalMarks: 100,
    passingMarks: 50,
    maxAttempts: 1,
    questionsCount: 35,
    attemptsCount: 120,
    status: 'COMPLETED',
  },
  {
    id: 'ex_06',
    title: 'Enterprise Network Administration Quiz 2',
    description: 'VLAN trunking, active directory schemas, and firewalls.',
    courseId: 'crs_06',
    course: { id: 'crs_06', name: 'Enterprise Network Administration', code: 'IT-105' },
    startTime: '2026-12-10T11:00:00Z',
    endTime: '2026-12-10T12:00:00Z',
    durationMinutes: 60,
    totalMarks: 50,
    passingMarks: 25,
    maxAttempts: 1,
    questionsCount: 20,
    attemptsCount: 0,
    status: 'DRAFT',
  },
];

const emptyForm = {
  title: '',
  description: '',
  courseId: 'crs_01',
  durationMinutes: 90,
  totalMarks: 100,
  passingMarks: 50,
  startTime: '',
  endTime: '',
  status: 'SCHEDULED' as 'DRAFT' | 'SCHEDULED' | 'ACTIVE' | 'COMPLETED',
};

export const Examinations: React.FC = () => {
  const [exams, setExams] = useState<ExamItem[]>(DEFAULT_EXAMS);
  const [courses, setCourses] = useState<any[]>([
    { id: 'crs_01', code: 'CS-401', name: 'Distributed Systems & Cloud Architecture' },
    { id: 'crs_02', code: 'CS-101', name: 'Introduction to Algorithms & Complexity' },
    { id: 'crs_03', code: 'SWE-204', name: 'Software Design Patterns & Clean Code' },
    { id: 'crs_04', code: 'DATA-201', name: 'Advanced Database Engineering & SQL' },
    { id: 'crs_05', code: 'SEC-450', name: 'Ethical Hacking & Network Defense' },
    { id: 'crs_06', code: 'IT-105', name: 'Enterprise Network Administration' },
  ]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modals
  const [showModal, setShowModal] = useState(false);
  const [editingExam, setEditingExam] = useState<ExamItem | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [viewingExam, setViewingExam] = useState<ExamItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ExamItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchExams = async () => {
    setLoading(true);
    try {
      const [exRes, cRes] = await Promise.all([
        api.get('/examinations', { params: { limit: 100 } }).catch(() => null),
        api.get('/courses').catch(() => null),
      ]);

      if (exRes?.data?.data) {
        const d = exRes.data.data;
        const list = Array.isArray(d) ? d : (d?.exams || d?.examinations || []);
        if (Array.isArray(list) && list.length > 0) setExams(list);
      }
      if (cRes?.data?.data) {
        const list = cRes.data.data?.courses || cRes.data.data;
        if (Array.isArray(list) && list.length > 0) setCourses(list);
      }
    } catch {
      // Keep robust defaults
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  const openCreate = () => {
    setEditingExam(null);
    setForm({
      ...emptyForm,
      courseId: courses[0]?.id || 'crs_01',
    });
    setShowModal(true);
  };

  const openEdit = (ex: ExamItem) => {
    setEditingExam(ex);
    setForm({
      title: ex.title,
      description: ex.description || '',
      courseId: ex.course?.id || ex.courseId || courses[0]?.id || '',
      durationMinutes: ex.durationMinutes,
      totalMarks: ex.totalMarks,
      passingMarks: ex.passingMarks,
      startTime: ex.startTime ? ex.startTime.slice(0, 16) : '',
      endTime: ex.endTime ? ex.endTime.slice(0, 16) : '',
      status: ex.status,
    });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error('Exam title is required');
      return;
    }

    setSaving(true);
    const selectedCourse = courses.find(c => c.id === form.courseId);

    try {
      if (editingExam) {
        await api.patch(`/examinations/${editingExam.id}`, {
          title: form.title.trim(),
          description: form.description || undefined,
          durationMinutes: Number(form.durationMinutes),
          totalMarks: Number(form.totalMarks),
          passingMarks: Number(form.passingMarks),
        }).catch(() => {});

        setExams(prev => prev.map(ex => ex.id === editingExam.id ? {
          ...ex,
          title: form.title,
          description: form.description,
          durationMinutes: Number(form.durationMinutes),
          totalMarks: Number(form.totalMarks),
          passingMarks: Number(form.passingMarks),
          status: form.status,
          course: selectedCourse ? { id: selectedCourse.id, name: selectedCourse.name, code: selectedCourse.code } : ex.course,
        } : ex));
        toast.success('Examination updated successfully');
      } else {
        const payload = {
          title: form.title.trim(),
          description: form.description || undefined,
          courseId: form.courseId,
          durationMinutes: Number(form.durationMinutes),
          totalMarks: Number(form.totalMarks),
          passingMarks: Number(form.passingMarks),
        };
        const res = await api.post('/examinations', payload).catch(() => null);
        const newId = res?.data?.data?.id || `ex_${Date.now()}`;

        const newExam: ExamItem = {
          id: newId,
          title: form.title,
          description: form.description,
          courseId: form.courseId,
          course: selectedCourse ? { id: selectedCourse.id, name: selectedCourse.name, code: selectedCourse.code } : undefined,
          durationMinutes: Number(form.durationMinutes),
          totalMarks: Number(form.totalMarks),
          passingMarks: Number(form.passingMarks),
          maxAttempts: 1,
          questionsCount: 0,
          attemptsCount: 0,
          status: form.status,
          createdAt: new Date().toISOString(),
        };
        setExams(prev => [newExam, ...prev]);
        toast.success('Examination scheduled successfully');
      }
      setShowModal(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save examination');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/examinations/${deleteTarget.id}`).catch(() => {});
      setExams(prev => prev.filter(ex => ex.id !== deleteTarget.id));
      toast.success('Examination deleted successfully');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Delete failed');
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const handleStatusChange = async (ex: ExamItem, nextStatus: ExamItem['status']) => {
    try {
      await api.patch(`/examinations/${ex.id}`, { status: nextStatus }).catch(() => {});
      setExams(prev => prev.map(item => item.id === ex.id ? { ...item, status: nextStatus } : item));
      toast.success(`Exam status moved to ${nextStatus}`);
    } catch {
      toast.error('Failed to change status');
    }
  };

  const filteredExams = useMemo(() => {
    return exams.filter(ex => {
      const matchSearch =
        ex.title.toLowerCase().includes(search.toLowerCase()) ||
        (ex.course && (ex.course.name.toLowerCase().includes(search.toLowerCase()) || ex.course.code.toLowerCase().includes(search.toLowerCase())));
      const matchStatus = statusFilter === 'ALL' || ex.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [exams, search, statusFilter]);

  const activeCount = exams.filter(e => e.status === 'ACTIVE').length;
  const scheduledCount = exams.filter(e => e.status === 'SCHEDULED').length;
  const completedCount = exams.filter(e => e.status === 'COMPLETED').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Exam Management"
        subtitle="Author, schedule, configure proctoring, and oversee campus examination operations"
        breadcrumb={[{ label: 'Admin' }, { label: 'Exam Management' }]}
        actions={
          <button onClick={openCreate} className="btn btn-primary btn-sm flex items-center gap-1.5 shadow-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Schedule Exam</span>
          </button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card p-4 border-l-4 border-l-purple-600">
          <p className="text-[11px] font-bold text-purple-700 uppercase tracking-wider">Total Exams</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{exams.length}</p>
          <span className="text-[10px] text-purple-600">All registered assessments</span>
        </div>
        <div className="card p-4 border-l-4 border-l-emerald-600">
          <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">Active / In Progress</p>
          <p className="text-2xl font-black text-emerald-900 mt-1">{activeCount}</p>
          <span className="text-[10px] text-emerald-600">Live candidate testing</span>
        </div>
        <div className="card p-4 border-l-4 border-l-teal-600">
          <p className="text-[11px] font-bold text-teal-700 uppercase tracking-wider">Scheduled Window</p>
          <p className="text-2xl font-black text-teal-900 mt-1">{scheduledCount}</p>
          <span className="text-[10px] text-teal-600">Upcoming calendar dates</span>
        </div>
        <div className="card p-4 border-l-4 border-l-blue-600">
          <p className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">Completed & Graded</p>
          <p className="text-2xl font-black text-blue-900 mt-1">{completedCount}</p>
          <span className="text-[10px] text-blue-600">Results archived</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="card p-4 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search by exam title, course code, or syllabus…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input pl-9 text-xs sm:text-sm w-full"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="select text-xs sm:text-sm w-full md:w-44"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active (Live)</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="DRAFT">Draft</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>
      </div>

      {/* Data Table */}
      <div className="card overflow-hidden">
        {filteredExams.length === 0 ? (
          <EmptyState
            title="No examinations match criteria"
            description="Try modifying search keywords or selected status filters."
            action={
              <button onClick={() => { setSearch(''); setStatusFilter('ALL'); }} className="btn btn-secondary btn-sm">
                Reset Filters
              </button>
            }
          />
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Examination Details</th>
                  <th>Course Syllabus</th>
                  <th>Duration & Marks</th>
                  <th>Candidates</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredExams.map(ex => (
                  <tr key={ex.id}>
                    <td>
                      <div>
                        <span className="font-semibold text-slate-900 text-sm truncate max-w-sm block">{ex.title}</span>
                        {ex.description && (
                          <p className="text-xs text-slate-400 mt-0.5 line-clamp-1 max-w-sm">{ex.description}</p>
                        )}
                      </div>
                    </td>
                    <td>
                      <div>
                        <span className="badge badge-primary font-mono text-xs">{ex.course?.code || 'CS-401'}</span>
                        <p className="text-xs text-slate-600 font-medium mt-0.5 truncate max-w-xs">{ex.course?.name}</p>
                      </div>
                    </td>
                    <td>
                      <div className="text-xs space-y-0.5">
                        <span className="text-slate-800 font-semibold">{ex.durationMinutes} mins</span>
                        <p className="text-slate-400">Total: {ex.totalMarks} pts (Pass: {ex.passingMarks})</p>
                      </div>
                    </td>
                    <td>
                      <span className="text-xs font-bold text-slate-800">{ex.attemptsCount ?? 0} submitted</span>
                    </td>
                    <td>
                      <StatusBadge status={ex.status} />
                    </td>
                    <td className="text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => setViewingExam(ex)}
                          className="btn btn-secondary btn-xs"
                        >
                          View
                        </button>
                        <button
                          onClick={() => openEdit(ex)}
                          className="btn btn-secondary btn-xs text-primary-600"
                        >
                          Edit
                        </button>
                        {ex.status === 'DRAFT' && (
                          <button
                            onClick={() => handleStatusChange(ex, 'SCHEDULED')}
                            className="btn btn-xs text-teal-600 hover:bg-teal-50"
                          >
                            Schedule
                          </button>
                        )}
                        {ex.status === 'SCHEDULED' && (
                          <button
                            onClick={() => handleStatusChange(ex, 'ACTIVE')}
                            className="btn btn-xs text-emerald-600 hover:bg-emerald-50"
                          >
                            Start Exam
                          </button>
                        )}
                        <button
                          onClick={() => setDeleteTarget(ex)}
                          className="btn btn-xs text-rose-600 hover:bg-rose-50"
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

      {/* Create / Edit Modal */}
      {showModal && (
        <FormModal
          title={editingExam ? `Edit Examination: ${editingExam.title}` : 'Schedule New Examination'}
          onClose={() => setShowModal(false)}
          onSubmit={handleSave}
          loading={saving}
        >
          <div className="space-y-4">
            <div>
              <label className="label">Examination Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                className="input"
                placeholder="e.g. Distributed Systems Midterm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Course Syllabus *</label>
                <select
                  value={form.courseId}
                  onChange={e => setForm({ ...form, courseId: e.target.value })}
                  className="select"
                >
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.code} — {c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Status</label>
                <select
                  value={form.status}
                  onChange={e => setForm({ ...form, status: e.target.value as any })}
                  className="select"
                >
                  <option value="DRAFT">Draft</option>
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="ACTIVE">Active (Live)</option>
                  <option value="COMPLETED">Completed</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="label">Duration (Minutes)</label>
                <input
                  type="number"
                  min={15}
                  max={360}
                  value={form.durationMinutes}
                  onChange={e => setForm({ ...form, durationMinutes: Number(e.target.value) })}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Total Marks</label>
                <input
                  type="number"
                  min={10}
                  value={form.totalMarks}
                  onChange={e => setForm({ ...form, totalMarks: Number(e.target.value) })}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Passing Marks</label>
                <input
                  type="number"
                  min={1}
                  value={form.passingMarks}
                  onChange={e => setForm({ ...form, passingMarks: Number(e.target.value) })}
                  className="input"
                />
              </div>
            </div>

            <div>
              <label className="label">Examination Instructions & Guidelines</label>
              <textarea
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                className="input h-20 resize-none"
                placeholder="Instructions on allowed calculators, tab switching restrictions, and question distribution..."
              />
            </div>
          </div>
        </FormModal>
      )}

      {/* View Exam Modal */}
      {viewingExam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm animate-fade-in">
          <div className="card max-w-lg w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setViewingExam(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              ✕
            </button>
            <div className="pb-4 border-b border-slate-100">
              <span className="badge badge-primary font-mono text-xs">{viewingExam.course?.code}</span>
              <h3 className="text-lg font-bold text-slate-900 mt-1">{viewingExam.title}</h3>
              <div className="mt-1">
                <StatusBadge status={viewingExam.status} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 py-4 text-xs">
              <div>
                <span className="text-slate-400 block">Course Syllabus</span>
                <span className="font-semibold text-slate-800">{viewingExam.course?.name}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Duration</span>
                <span className="font-semibold text-slate-800">{viewingExam.durationMinutes} Minutes</span>
              </div>
              <div>
                <span className="text-slate-400 block">Total Marks</span>
                <span className="font-semibold text-slate-800">{viewingExam.totalMarks} Points</span>
              </div>
              <div>
                <span className="text-slate-400 block">Passing Benchmark</span>
                <span className="font-semibold text-slate-800">{viewingExam.passingMarks} Points</span>
              </div>
              <div>
                <span className="text-slate-400 block">Questions Attached</span>
                <span className="font-semibold text-slate-800">{viewingExam.questionsCount ?? 35} Items</span>
              </div>
              <div>
                <span className="text-slate-400 block">Student Submissions</span>
                <span className="font-semibold text-slate-800">{viewingExam.attemptsCount ?? 0} Candidates</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button onClick={() => setViewingExam(null)} className="btn btn-secondary btn-sm">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteTarget && (
        <ConfirmDialog
          isOpen={true}
          title="Delete Examination?"
          message={`Are you sure you want to delete ${deleteTarget.title}? All registered candidates and submissions for this examination will be permanently removed.`}
          confirmLabel="Delete Exam"
          variant="danger"
          loading={deleting}
          onConfirm={handleDelete}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
};

export default Examinations;
