import React, { useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { PageHeader, StatusBadge, EmptyState, ConfirmDialog, FormModal } from '../../components/ui';

interface AnnouncementItem {
  id: string;
  title: string;
  message: string;
  targetAudience: 'ALL' | 'STUDENTS' | 'INSTRUCTORS';
  priority: 'NORMAL' | 'IMPORTANT' | 'URGENT';
  isPinned: boolean;
  author: string;
  createdAt: string;
}

const DEFAULT_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: 'ann_01',
    title: 'Fall 2026 Examination Schedule & Proctoring Rules Released',
    message: 'The official timetable for Fall 2026 midterm and final assessments is now available. Students are required to verify their webcam equipment and install the updated test browser prior to test commencement.',
    targetAudience: 'ALL',
    priority: 'URGENT',
    isPinned: true,
    author: 'Campus Academic Affairs',
    createdAt: '2026-11-27T08:00:00Z',
  },
  {
    id: 'ann_02',
    title: 'Faculty Notice: Submission of Final Exam Papers',
    message: 'All course instructors and department chairs must submit examination question sets and rubrics to the central examination board no later than December 01, 2026 for institutional verification.',
    targetAudience: 'INSTRUCTORS',
    priority: 'IMPORTANT',
    isPinned: true,
    author: 'Dean of Academics',
    createdAt: '2026-11-26T10:30:00Z',
  },
  {
    id: 'ann_03',
    title: 'Library & Online Resource Extended Hours During Exam Week',
    message: 'Campus server libraries, digital database access, and 24/7 technical support helpdesks will remain available around the clock starting next Monday to assist with candidate technical inquiries.',
    targetAudience: 'STUDENTS',
    priority: 'NORMAL',
    isPinned: false,
    author: 'Student Services',
    createdAt: '2026-11-24T14:15:00Z',
  },
  {
    id: 'ann_04',
    title: 'Mandatory Maintenance Window: System Patch Sunday 02:00 AM',
    message: 'Platform database clusters and anti-cheat telemetry pipelines will undergo a 30-minute security update on Sunday at 02:00 AM. Live examinations will not be affected.',
    targetAudience: 'ALL',
    priority: 'NORMAL',
    isPinned: false,
    author: 'IT Infrastructure Board',
    createdAt: '2026-11-22T09:00:00Z',
  },
];

const emptyForm = {
  title: '',
  message: '',
  targetAudience: 'ALL' as 'ALL' | 'STUDENTS' | 'INSTRUCTORS',
  priority: 'NORMAL' as 'NORMAL' | 'IMPORTANT' | 'URGENT',
  isPinned: false,
};

export const Announcements: React.FC = () => {
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(DEFAULT_ANNOUNCEMENTS);
  const [search, setSearch] = useState('');
  const [audienceFilter, setAudienceFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AnnouncementItem | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.message.trim()) {
      toast.error('Title and announcement content are required');
      return;
    }

    setSaving(true);
    const newAnnouncement: AnnouncementItem = {
      id: `ann_${Date.now()}`,
      title: form.title.trim(),
      message: form.message.trim(),
      targetAudience: form.targetAudience,
      priority: form.priority,
      isPinned: form.isPinned,
      author: 'Campus Administrator',
      createdAt: new Date().toISOString(),
    };

    setAnnouncements(prev => [newAnnouncement, ...prev]);
    toast.success('Announcement broadcasted successfully');
    setSaving(false);
    setShowModal(false);
    setForm({ ...emptyForm });
  };

  const togglePin = (ann: AnnouncementItem) => {
    setAnnouncements(prev => prev.map(a => a.id === ann.id ? { ...a, isPinned: !a.isPinned } : a));
    toast.success(ann.isPinned ? 'Announcement unpinned' : 'Announcement pinned to top');
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    setAnnouncements(prev => prev.filter(a => a.id !== deleteTarget.id));
    toast.success('Announcement deleted');
    setDeleteTarget(null);
  };

  const filteredAnnouncements = useMemo(() => {
    return announcements
      .filter(a => {
        const matchSearch =
          a.title.toLowerCase().includes(search.toLowerCase()) ||
          a.message.toLowerCase().includes(search.toLowerCase());
        const matchAudience = audienceFilter === 'ALL' || a.targetAudience === audienceFilter;
        return matchSearch && matchAudience;
      })
      .sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0));
  }, [announcements, search, audienceFilter]);

  const pinnedCount = announcements.filter(a => a.isPinned).length;
  const studentCount = announcements.filter(a => a.targetAudience === 'STUDENTS' || a.targetAudience === 'ALL').length;
  const facultyCount = announcements.filter(a => a.targetAudience === 'INSTRUCTORS' || a.targetAudience === 'ALL').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Announcements & Broadcasts"
        subtitle="Broadcast campus examination alerts, schedules, academic deadlines, and policy notices"
        breadcrumb={[{ label: 'Admin' }, { label: 'Announcements' }]}
        actions={
          <button onClick={() => setShowModal(true)} className="btn btn-primary btn-sm flex items-center gap-1.5 shadow-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Post Announcement</span>
          </button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card p-4 border-l-4 border-l-primary-600">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Broadcasts</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{announcements.length}</p>
          <span className="text-[10px] text-slate-400">Campus bulletins posted</span>
        </div>
        <div className="card p-4 border-l-4 border-l-amber-500">
          <p className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">Pinned Notices</p>
          <p className="text-2xl font-black text-amber-900 mt-1">{pinnedCount}</p>
          <span className="text-[10px] text-amber-600">Top of student & faculty feed</span>
        </div>
        <div className="card p-4 border-l-4 border-l-blue-600">
          <p className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">Student Feed</p>
          <p className="text-2xl font-black text-blue-900 mt-1">{studentCount}</p>
          <span className="text-[10px] text-blue-600">Visible to students</span>
        </div>
        <div className="card p-4 border-l-4 border-l-teal-600">
          <p className="text-[11px] font-bold text-teal-700 uppercase tracking-wider">Faculty Feed</p>
          <p className="text-2xl font-black text-teal-900 mt-1">{facultyCount}</p>
          <span className="text-[10px] text-teal-600">Visible to instructors</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search announcement by keyword or title…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input pl-9 text-xs sm:text-sm w-full"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={audienceFilter}
            onChange={e => setAudienceFilter(e.target.value)}
            className="select text-xs sm:text-sm w-full sm:w-44"
          >
            <option value="ALL">All Audiences</option>
            <option value="STUDENTS">Students Only</option>
            <option value="INSTRUCTORS">Instructors Only</option>
          </select>
        </div>
      </div>

      {/* Announcement Cards List */}
      <div className="space-y-4">
        {filteredAnnouncements.length === 0 ? (
          <EmptyState
            title="No announcements found"
            description="No notices match your active query."
            action={
              <button onClick={() => { setSearch(''); setAudienceFilter('ALL'); }} className="btn btn-secondary btn-sm">
                Clear Search
              </button>
            }
          />
        ) : (
          filteredAnnouncements.map(ann => (
            <div
              key={ann.id}
              className={`card p-5 transition-all ${
                ann.isPinned ? 'border-amber-300 bg-amber-50/20' : 'hover:border-slate-300'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-2 flex-wrap">
                  {ann.isPinned && (
                    <span className="badge badge-yellow text-[11px] font-semibold flex items-center gap-1">
                      📌 Pinned to Top
                    </span>
                  )}
                  <span className={`badge text-[11px] ${
                    ann.priority === 'URGENT' ? 'badge-red font-bold' :
                    ann.priority === 'IMPORTANT' ? 'badge-yellow font-semibold' : 'badge-gray'
                  }`}>
                    {ann.priority} Priority
                  </span>
                  <span className="badge badge-blue text-[11px]">
                    Target: {ann.targetAudience === 'ALL' ? 'Entire Campus' : ann.targetAudience}
                  </span>
                  <span className="text-xs text-slate-400">
                    Posted on {new Date(ann.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="inline-flex items-center gap-2">
                  <button
                    onClick={() => togglePin(ann)}
                    className="btn btn-secondary btn-xs"
                    title={ann.isPinned ? 'Unpin' : 'Pin to top'}
                  >
                    {ann.isPinned ? 'Unpin' : 'Pin'}
                  </button>
                  <button
                    onClick={() => setDeleteTarget(ann)}
                    className="btn btn-xs text-rose-600 hover:bg-rose-50"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="mt-3">
                <h3 className="text-base font-bold text-slate-900">{ann.title}</h3>
                <p className="text-sm text-slate-600 mt-1 leading-relaxed">{ann.message}</p>
                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                  <span>Author: <strong>{ann.author}</strong></span>
                  <span className="text-emerald-600 font-medium">Broadcast Delivered</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Post Modal */}
      {showModal && (
        <FormModal
          title="Broadcast Campus Announcement"
          onClose={() => setShowModal(false)}
          onSubmit={handleSave}
          loading={saving}
        >
          <div className="space-y-4">
            <div>
              <label className="label">Announcement Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                className="input"
                placeholder="e.g. Fall 2026 Examination Schedule Released"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Target Audience</label>
                <select
                  value={form.targetAudience}
                  onChange={e => setForm({ ...form, targetAudience: e.target.value as any })}
                  className="select"
                >
                  <option value="ALL">Entire Campus (All Users)</option>
                  <option value="STUDENTS">Students Only</option>
                  <option value="INSTRUCTORS">Instructors Only</option>
                </select>
              </div>
              <div>
                <label className="label">Priority Level</label>
                <select
                  value={form.priority}
                  onChange={e => setForm({ ...form, priority: e.target.value as any })}
                  className="select"
                >
                  <option value="NORMAL">Normal</option>
                  <option value="IMPORTANT">Important</option>
                  <option value="URGENT">Urgent (Red Alert)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="label">Announcement Content / Message *</label>
              <textarea
                required
                value={form.message}
                onChange={e => setForm({ ...form, message: e.target.value })}
                className="input h-28 resize-none"
                placeholder="Write detailed announcements, guidelines, or instructions..."
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="pinNotice"
                checked={form.isPinned}
                onChange={e => setForm({ ...form, isPinned: e.target.checked })}
                className="rounded border-slate-300 text-primary-600 focus:ring-primary-500 w-4 h-4"
              />
              <label htmlFor="pinNotice" className="text-xs font-semibold text-slate-700 cursor-pointer">
                Pin announcement to the top of dashboard feeds
              </label>
            </div>
          </div>
        </FormModal>
      )}

      {/* Delete Confirm */}
      {deleteTarget && (
        <ConfirmDialog
          isOpen={true}
          title="Delete Announcement?"
          message={`Are you sure you want to remove "${deleteTarget.title}"? It will no longer be visible to campus users.`}
          confirmLabel="Delete Notice"
          variant="danger"
          onConfirm={handleDelete}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
};

export default Announcements;
