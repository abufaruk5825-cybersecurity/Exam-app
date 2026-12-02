import React, { useState } from 'react';
import { PageHeader } from '../../components/ui';

interface StudentNotif {
  id: string;
  type: 'EXAM' | 'RESULT' | 'SYSTEM';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

const DEFAULT_NOTIFICATIONS: StudentNotif[] = [
  {
    id: 'notif_01',
    type: 'RESULT',
    title: 'CS-201 Midterm Examination Results Published',
    message: 'Your official transcript for Data Structures & Algorithmic Analysis is now released. Score: 92% (Grade A).',
    timestamp: '2 hours ago',
    read: false,
  },
  {
    id: 'notif_02',
    type: 'EXAM',
    title: 'Upcoming Assessment Deadline Reminder',
    message: 'Diagnostic Quiz: Binary Trees closes in 24 hours. Ensure your webcam and stable network connection are ready.',
    timestamp: '5 hours ago',
    read: false,
  },
  {
    id: 'notif_03',
    type: 'SYSTEM',
    title: 'Platform Maintenance Scheduled',
    message: 'OEMS servers will undergo routine database indexing on Sunday Dec 1 from 02:00 AM to 03:00 AM UTC. No exams scheduled during this window.',
    timestamp: '1 day ago',
    read: true,
  },
  {
    id: 'notif_04',
    type: 'EXAM',
    title: 'Midterm Examination Schedule Released: CS-401',
    message: 'Prof. Sarah Jenkins has published the final scheduling window for Distributed Systems Midterm starting Dec 2.',
    timestamp: '2 days ago',
    read: true,
  },
];

const StudentNotifications: React.FC = () => {
  const [notifications, setNotifications] = useState<StudentNotif[]>(DEFAULT_NOTIFICATIONS);

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const toggleRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: !n.read } : n));
  };

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        title="Student Notifications"
        subtitle="Real-time alerts for examination schedules, deadline reminders, published grades, and faculty updates."
        breadcrumb={[{ label: 'Student' }, { label: 'Notifications' }]}
        actions={
          <button
            onClick={markAllRead}
            className="btn btn-outline btn-sm font-semibold"
          >
            Mark All as Read
          </button>
        }
      />

      <div className="card overflow-hidden bg-white border border-slate-200/90 divide-y divide-slate-100">
        {notifications.map(n => (
          <div
            key={n.id}
            onClick={() => toggleRead(n.id)}
            className={`p-4 sm:p-5 flex items-start gap-4 transition-colors cursor-pointer ${
              n.read ? 'bg-white hover:bg-slate-50/80' : 'bg-blue-50/40 hover:bg-blue-50/70'
            }`}
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 ${
              n.type === 'RESULT' ? 'bg-emerald-100 text-emerald-700' :
              n.type === 'EXAM' ? 'bg-purple-100 text-purple-700' :
              'bg-blue-100 text-blue-700'
            }`}>
              {n.type === 'RESULT' ? '🏆' : n.type === 'EXAM' ? '📝' : '🔔'}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h4 className={`text-sm font-bold ${n.read ? 'text-slate-800' : 'text-blue-950'}`}>
                  {n.title}
                </h4>
                <span className="text-xs text-slate-400 whitespace-nowrap">{n.timestamp}</span>
              </div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{n.message}</p>
            </div>

            {!n.read && (
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600 mt-2 flex-shrink-0" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default StudentNotifications;
