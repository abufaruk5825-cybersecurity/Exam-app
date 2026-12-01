import React, { useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { PageHeader, EmptyState, ConfirmDialog } from '../../components/ui';

export interface AnnouncementItem {
  id: string;
  title: string;
  courseCode: string;
  courseName: string;
  content: string;
  isPinned: boolean;
  createdAt: string;
}

const DEFAULT_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: 'ann_01',
    title: 'Midterm Examination Room & Proctoring Guidelines',
    courseCode: 'CS-401',
    courseName: 'Distributed Systems & Cloud Architecture',
    content: 'The Midterm Examination on Consensus Protocols is now active. Please ensure your browser remains in fullscreen mode. Any blur or window-switching events will be logged by the system proctoring engine. Calculators are permitted on Scratchpad.',
    isPinned: true,
    createdAt: '2026-11-20T08:00:00.000Z',
  },
  {
    id: 'ann_02',
    title: 'Deep Learning Lab 4 Submission Grace Period',
    courseCode: 'CS-482',
    courseName: 'Advanced Machine Learning & Deep Neural Nets',
    content: 'Due to cluster maintenance on the GPU compute nodes, the deadline for Lab 4 (Transformer Attention Layers) has been extended by 24 hours. No penalty will be applied for submissions before 11:59 PM tomorrow.',
    isPinned: true,
    createdAt: '2026-11-24T10:30:00.000Z',
  },
  {
    id: 'ann_03',
    title: 'Office Hours & Final Exam Review Session',
    courseCode: 'CS-201',
    courseName: 'Data Structures & Algorithmic Analysis',
    content: 'We will be holding a hybrid review session covering graph traversal (Dijkstra, Bellman-Ford) and AVL rotations this Thursday at 3:00 PM in Room 304 and streaming via the course portal.',
    isPinned: false,
    createdAt: '2026-11-26T14:15:00.000Z',
  },
];

export const InstructorAnnouncements: React.FC = () => {
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(DEFAULT_ANNOUNCEMENTS);
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<AnnouncementItem | null>(null);

  const [form, setForm] = useState({
    title: '',
    courseCode: 'CS-401',
    courseName: 'Distributed Systems & Cloud Architecture',
    content: '',
    isPinned: false,
  });

  const courses = [
    { code: 'CS-401', name: 'Distributed Systems & Cloud Architecture' },
    { code: 'CS-482', name: 'Advanced Machine Learning & Deep Neural Nets' },
    { code: 'CS-201', name: 'Data Structures & Algorithmic Analysis' },
    { code: 'PHYS-510', name: 'Quantum Information & Computation' },
  ];

  const filtered = useMemo(() => {
    return announcements.filter(a => courseFilter === 'ALL' || a.courseCode === courseFilter);
  }, [announcements, courseFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      toast.error('Title and message content are required');
      return;
    }

    const selectedCourse = courses.find(c => c.code === form.courseCode);
    const newAnn: AnnouncementItem = {
      id: `ann_${Date.now()}`,
      title: form.title.trim(),
      courseCode: form.courseCode,
      courseName: selectedCourse?.name || 'Assigned Course',
      content: form.content.trim(),
      isPinned: form.isPinned,
      createdAt: new Date().toISOString(),
    };

    setAnnouncements(prev => [newAnn, ...prev]);
    setShowModal(false);
    setForm({
      title: '',
      courseCode: 'CS-401',
      courseName: 'Distributed Systems & Cloud Architecture',
      content: '',
      isPinned: false,
    });
    toast.success('Announcement broadcast to enrolled students');
  };

  const handleTogglePin = (id: string) => {
    setAnnouncements(prev => prev.map(a => a.id === id ? { ...a, isPinned: !a.isPinned } : a));
    toast.success('Announcement priority updated');
  };

  const handleDelete = () => {
    if (!confirmDelete) return;
    setAnnouncements(prev => prev.filter(a => a.id !== confirmDelete.id));
    setConfirmDelete(null);
    toast.success('Announcement removed');
  };

  return (
    <div className="space-y-6 max-w-full">
      {/* ── Page Header ────────────────────────────────────────────── */}
      <PageHeader
        title="Course Announcements"
        subtitle="Broadcast updates, testing notices, office hours, and academic advisories directly to candidates enrolled in your courses."
        actions={
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setShowModal(true)}
              className="btn btn-primary btn-sm flex items-center gap-1.5 shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>Broadcast Notice</span>
            </button>
          </div>
        }
      />

      {/* ── Toolbar ─────────────────────────────────────────────────── */}
      <div className="card p-4 min-w-0">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <select
            value={courseFilter}
            onChange={e => setCourseFilter(e.target.value)}
            className="select text-xs sm:text-sm w-full sm:w-64 bg-white"
          >
            <option value="ALL">All Enrolled Courses</option>
            {courses.map(c => (
              <option key={c.code} value={c.code}>{c.code} - {c.name}</option>
            ))}
          </select>

          <span className="text-xs text-slate-500 font-semibold">
            {filtered.length} Active Broadcast{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* ── Announcements List ──────────────────────────────────────── */}
      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            title="No announcements found"
            description="Broadcast your first notice to candidates."
          />
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(ann => (
            <div
              key={ann.id}
              className={`card p-5 border transition ${
                ann.isPinned
                  ? 'border-primary-300 bg-primary-50/20 shadow-xs'
                  : 'border-slate-200/90'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-1.5">
                    <span className="badge badge-blue text-[10px] font-bold">{ann.courseCode}</span>
                    <span className="text-xs font-semibold text-slate-500">{ann.courseName}</span>
                    {ann.isPinned && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                        Pinned Priority
                      </span>
                    )}
                    <span className="text-[11px] text-slate-400 ml-auto">
                      {new Date(ann.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 leading-snug">
                    {ann.title}
                  </h3>

                  <p className="text-xs text-slate-700 mt-2 leading-relaxed whitespace-pre-wrap">
                    {ann.content}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    onClick={() => handleTogglePin(ann.id)}
                    className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-amber-600 transition"
                    title={ann.isPinned ? 'Unpin' : 'Pin to top'}
                  >
                    <svg className={`w-4 h-4 ${ann.isPinned ? 'text-amber-500 fill-amber-500' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => setConfirmDelete(ann)}
                    className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition"
                    title="Delete notice"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Create Modal ────────────────────────────────────────────── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <h3 className="text-base font-bold text-slate-900">Broadcast Course Notice</h3>
            <p className="text-xs text-slate-500 mt-0.5">Students enrolled in the selected course will receive an alert.</p>

            <form onSubmit={handleCreate} className="space-y-4 my-4">
              <div>
                <label className="label text-xs font-bold text-slate-700">Target Course</label>
                <select
                  value={form.courseCode}
                  onChange={e => setForm(f => ({ ...f, courseCode: e.target.value }))}
                  className="select text-xs sm:text-sm w-full bg-slate-50 mt-1"
                >
                  {courses.map(c => (
                    <option key={c.code} value={c.code}>{c.code} - {c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label text-xs font-bold text-slate-700">Notice Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Examination Instructions & Proctoring Update"
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  className="input text-xs sm:text-sm w-full bg-slate-50 mt-1"
                />
              </div>

              <div>
                <label className="label text-xs font-bold text-slate-700">Announcement Message *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Type the message for your students..."
                  value={form.content}
                  onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
                  className="input text-xs sm:text-sm w-full bg-slate-50 mt-1"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isPinned}
                  onChange={e => setForm(f => ({ ...f, isPinned: e.target.checked }))}
                  className="w-4 h-4 text-primary-600 rounded"
                />
                <span className="text-xs font-semibold text-slate-700">Pin as high priority banner</span>
              </label>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn btn-secondary btn-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                >
                  Broadcast Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Confirm Delete ──────────────────────────────────────────── */}
      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete Announcement"
        message={`Delete "${confirmDelete?.title}"? It will no longer be visible to students.`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
};

export default InstructorAnnouncements;
