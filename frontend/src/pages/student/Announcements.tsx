import React, { useState } from 'react';
import { PageHeader, EmptyState } from '../../components/ui';

interface AnnouncementItem {
  id: string;
  courseCode: string;
  courseName: string;
  instructorName: string;
  title: string;
  content: string;
  date: string;
  isImportant?: boolean;
}

const DEFAULT_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: 'anc_01',
    courseCode: 'CS-401',
    courseName: 'Distributed Systems & Cloud Architecture',
    instructorName: 'Prof. Sarah Jenkins',
    title: 'Midterm Examination Schedule & Mandatory Proctoring Guidelines',
    content: 'The upcoming midterm examination on Dec 2 will utilize automated browser full-screen locks and tab monitoring. Ensure you test your camera permissions on the Help & Support page beforehand. Formula sheets will be provided inside the examination UI window.',
    date: 'Yesterday at 14:30',
    isImportant: true,
  },
  {
    id: 'anc_02',
    courseCode: 'CS-482',
    courseName: 'Advanced Machine Learning & Deep Neural Nets',
    instructorName: 'Dr. David Kowalski',
    title: 'Supplementary Question Bank for Transformers & Attention Mechanisms',
    content: 'Ten formative review questions have been made available on the portal. These questions will mirror the difficulty and format of Section B in the final assessment.',
    date: 'Nov 26 at 09:15',
    isImportant: false,
  },
  {
    id: 'anc_03',
    courseCode: 'PHYS-510',
    courseName: 'Quantum Information & Computation',
    instructorName: 'Dr. Roger Penrose',
    title: 'Diagnostic Quiz 2 Postponed by 24 Hours',
    content: 'Due to scheduled university power maintenance on the primary campus server, Quiz 2 will now open on Dec 12 at 09:00 AM instead of Dec 11.',
    date: 'Nov 24 at 18:00',
    isImportant: false,
  },
];

const StudentAnnouncements: React.FC = () => {
  const [announcements] = useState<AnnouncementItem[]>(DEFAULT_ANNOUNCEMENTS);
  const [courseFilter, setCourseFilter] = useState('ALL');

  const filtered = announcements.filter(a => courseFilter === 'ALL' || a.courseCode === courseFilter);

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        title="Course Announcements"
        subtitle="Official notices, examination briefings, and academic updates broadcasted by course professors."
        breadcrumb={[{ label: 'Student' }, { label: 'Announcements' }]}
      />

      {/* Filter */}
      <div className="card p-4 flex items-center justify-between bg-white">
        <div className="flex items-center gap-3">
          <label className="text-xs font-bold text-slate-600">Filter by Course:</label>
          <select
            value={courseFilter}
            onChange={e => setCourseFilter(e.target.value)}
            className="select text-xs sm:text-sm bg-slate-50 w-52"
          >
            <option value="ALL">All Courses</option>
            <option value="CS-401">CS-401 Distributed Systems</option>
            <option value="CS-482">CS-482 Machine Learning</option>
            <option value="PHYS-510">PHYS-510 Quantum Info</option>
          </select>
        </div>
        <span className="text-xs text-slate-400 font-medium">{filtered.length} notices</span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No announcements found"
          description="There are no announcements for the selected course filter."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map(anc => (
            <div
              key={anc.id}
              className={`card p-5 sm:p-6 bg-white border transition-all ${
                anc.isImportant ? 'border-amber-300 shadow-sm' : 'border-slate-200/90'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                    {anc.courseCode}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">{anc.courseName}</span>
                  {anc.isImportant && (
                    <span className="badge badge-amber text-[10px] font-bold">Important</span>
                  )}
                </div>
                <span className="text-xs text-slate-400">{anc.date}</span>
              </div>

              <div className="mt-3.5 space-y-2">
                <h3 className="text-base font-bold text-slate-900">{anc.title}</h3>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{anc.content}</p>
                <div className="pt-2 text-xs text-slate-500">
                  Broadcasted by: <span className="font-semibold text-slate-800">{anc.instructorName}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentAnnouncements;
