import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { PageHeader } from '../../components/ui';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: 'SYSTEM' | 'SECURITY' | 'EXAM_REMINDER' | 'ACADEMIC' | 'MAINTENANCE';
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  target: string;
  sentAt: string;
  status: 'DELIVERED' | 'FAILED' | 'PENDING';
  deliveredCount: number;
  readCount: number;
}

const initialNotifications: NotificationItem[] = [
  {
    id: '1',
    title: 'Platform Maintenance Notice',
    message: 'Scheduled database optimization will occur Sunday at 02:00 AM UTC. Estimated downtime is under 15 minutes.',
    category: 'MAINTENANCE',
    priority: 'HIGH',
    target: 'All Users',
    sentAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    status: 'DELIVERED',
    deliveredCount: 63,
    readCount: 51,
  },
  {
    id: '2',
    title: 'End of Semester Examination Windows',
    message: 'Instructors are advised to finalize and publish midterm assessments before Friday 18:00 UTC.',
    category: 'EXAM_REMINDER',
    priority: 'NORMAL',
    target: 'Instructors',
    sentAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    status: 'DELIVERED',
    deliveredCount: 10,
    readCount: 9,
  },
  {
    id: '3',
    title: 'Enhanced Anti-Cheat Protocol 2.4 Deployed',
    message: 'Fullscreen enforcement and active tab switch detection algorithms updated with zero latency monitoring.',
    category: 'SECURITY',
    priority: 'URGENT',
    target: 'All Users',
    sentAt: new Date(Date.now() - 3600000 * 72).toISOString(),
    status: 'DELIVERED',
    deliveredCount: 63,
    readCount: 58,
  },
];

const SuperAdminNotifications: React.FC = () => {
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [target, setTarget] = useState('All Users');
  const [category, setCategory] = useState<'SYSTEM' | 'SECURITY' | 'EXAM_REMINDER' | 'ACADEMIC' | 'MAINTENANCE'>('SYSTEM');
  const [priority, setPriority] = useState<'LOW' | 'NORMAL' | 'HIGH' | 'URGENT'>('NORMAL');
  const [sending, setSending] = useState(false);

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      toast.error('Title and announcement content are required');
      return;
    }
    setSending(true);
    setTimeout(() => {
      const newNotif: NotificationItem = {
        id: Date.now().toString(),
        title,
        message,
        category,
        priority,
        target,
        sentAt: new Date().toISOString(),
        status: 'DELIVERED',
        deliveredCount: target === 'Instructors' ? 10 : target === 'Students' ? 50 : 63,
        readCount: 0,
      };
      setNotifications([newNotif, ...notifications]);
      toast.success(`Announcement broadcast successfully to ${target}!`);
      setTitle('');
      setMessage('');
      setSending(false);
    }, 400);
  };

  const totalDelivered = notifications.reduce((acc, n) => acc + n.deliveredCount, 0);
  const totalRead = notifications.reduce((acc, n) => acc + n.readCount, 0);

  return (
    <div className="space-y-6 min-w-0 max-w-full">
      <PageHeader
        title="Notification & Announcement Center"
        subtitle="Broadcast system-wide notices, exam alerts, and maintenance bulletins with priority and audience filters."
      />

      {/* Top telemetry counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4 min-w-0">
        <div className="card p-4 min-w-0">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider truncate">Total Broadcasts</p>
          <p className="text-2xl font-bold text-slate-900 mt-1 truncate">{notifications.length}</p>
        </div>
        <div className="card p-4 min-w-0">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider truncate">Total Delivered</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1 truncate">{totalDelivered}</p>
        </div>
        <div className="card p-4 min-w-0">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider truncate">Acknowledge / Read</p>
          <p className="text-2xl font-bold text-blue-600 mt-1 truncate">{totalRead}</p>
        </div>
        <div className="card p-4 min-w-0">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider truncate">Failed Delivery</p>
          <p className="text-2xl font-bold text-slate-400 mt-1 truncate">0</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 min-w-0">
        {/* Broadcast Form */}
        <div className="card p-5 sm:p-6 lg:col-span-5 h-fit min-w-0 max-w-full">
          <h3 className="text-base font-bold text-slate-900 mb-1">Create System Broadcast</h3>
          <p className="text-xs text-slate-500 mb-4">Send a high-priority system bulletin to examinees or campus staff.</p>

          <form onSubmit={handleBroadcast} className="space-y-4">
            <div>
              <label className="label">Announcement Title *</label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Scheduled Maintenance Bulletin"
                className="input w-full"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="label">Target Audience *</label>
                <select
                  value={target}
                  onChange={e => setTarget(e.target.value)}
                  className="input w-full"
                >
                  <option value="All Users">All Users</option>
                  <option value="Instructors">Instructors Only</option>
                  <option value="Students">Students Only</option>
                  <option value="Administrators">Campus Admins Only</option>
                </select>
              </div>

              <div>
                <label className="label">Priority Level</label>
                <select
                  value={priority}
                  onChange={e => setPriority(e.target.value as any)}
                  className="input w-full"
                >
                  <option value="LOW">Low</option>
                  <option value="NORMAL">Normal</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent / Alert</option>
                </select>
              </div>
            </div>

            <div>
              <label className="label">Notification Category</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as any)}
                className="input w-full"
              >
                <option value="SYSTEM">System Bulletin</option>
                <option value="MAINTENANCE">Maintenance</option>
                <option value="SECURITY">Security / Protocol Alert</option>
                <option value="EXAM_REMINDER">Exam Schedule</option>
                <option value="ACADEMIC">Academic Announcement</option>
              </select>
            </div>

            <div>
              <label className="label">Message Content *</label>
              <textarea
                rows={4}
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Compose announcement body..."
                className="input w-full resize-y"
                required
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="btn btn-primary w-full shadow-sm"
            >
              {sending ? 'Broadcasting…' : '🚀 Publish & Broadcast Notice'}
            </button>
          </form>
        </div>

        {/* Sent Announcements List */}
        <div className="card p-5 sm:p-6 lg:col-span-7 space-y-4 min-w-0 max-w-full">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">Broadcast History & Telemetry</h3>
              <p className="text-xs text-slate-500">Live delivery records across OEMS</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full w-fit">
              {notifications.length} Bulletins Sent
            </span>
          </div>

          <div className="space-y-3 min-w-0">
            {notifications.map(n => (
              <div key={n.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 min-w-0">
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        n.priority === 'URGENT' ? 'bg-rose-100 text-rose-700' :
                        n.priority === 'HIGH' ? 'bg-amber-100 text-amber-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {n.priority}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-200/80 text-slate-700">
                        {n.category}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">To: {n.target}</span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 break-words">{n.title}</h4>
                    <p className="text-xs text-slate-600 leading-relaxed break-words">{n.message}</p>

                    <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] text-slate-400">
                      <span>✓ Delivered: <strong className="text-slate-700">{n.deliveredCount}</strong></span>
                      <span>👁️ Read: <strong className="text-slate-700">{n.readCount}</strong></span>
                      <span className="text-emerald-600 font-semibold">Status: 100% Sent</span>
                    </div>
                  </div>

                  <span className="text-[11px] text-slate-400 whitespace-nowrap self-start sm:self-auto">
                    {new Date(n.sentAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminNotifications;
