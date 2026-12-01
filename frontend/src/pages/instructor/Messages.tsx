import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

interface Message {
  id: string;
  subject?: string;
  content: string;
  isRead: boolean;
  createdAt: string;
  sender?: { firstName: string; lastName: string; role: string };
}

const Messages: React.FC = () => {
  const { user } = useAuth();
  const [messages, setMessages]   = useState<Message[]>([]);
  const [loading, setLoading]     = useState(true);
  const [selected, setSelected]   = useState<Message | null>(null);
  const [composing, setComposing] = useState(false);
  const [composeForm, setComposeForm] = useState({ subject: '', content: '' });
  const [sending, setSending]     = useState(false);

  useEffect(() => {
    setLoading(true);
    api.get('/notifications?type=MESSAGE&limit=50')
      .then(res => {
        const d = res.data?.data;
        setMessages(Array.isArray(d) ? d : (d?.notifications ?? d?.messages ?? []));
      })
      .catch(() => {
        // Notifications endpoint may not support type filter — try without
        api.get('/notifications?limit=50')
          .then(res2 => {
            const d2 = res2.data?.data;
            setMessages(Array.isArray(d2) ? d2 : (d2?.notifications ?? []));
          })
          .catch(() => setMessages([]));
      })
      .finally(() => setLoading(false));
  }, []);

  const handleMarkRead = async (msg: Message) => {
    setSelected(msg);
    if (!msg.isRead) {
      try {
        await api.patch(`/notifications/${msg.id}/read`);
        setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, isRead: true } : m));
      } catch { /* silent */ }
    }
  };

  const handleSend = async () => {
    if (!composeForm.content.trim()) { toast.error('Message content is required'); return; }
    setSending(true);
    try {
      await api.post('/notifications', {
        title: composeForm.subject || 'Message',
        message: composeForm.content,
        type: 'GENERAL',
      });
      toast.success('Message sent');
      setComposing(false);
      setComposeForm({ subject: '', content: '' });
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const unreadCount = messages.filter(m => !m.isRead).length;

  function timeAgo(d: string) {
    const diff = (Date.now() - new Date(d).getTime()) / 1000;
    if (diff < 60)    return 'Just now';
    if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Messages
            {unreadCount > 0 && (
              <span className="ml-2 px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded-full">{unreadCount}</span>
            )}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">Announcements and communications</p>
        </div>
        <button
          onClick={() => setComposing(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition shadow-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Compose
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5" style={{ minHeight: 500 }}>
        {/* Message list */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden lg:col-span-1">
          {loading ? (
            <div className="flex items-center justify-center h-48">
              <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" />
            </div>
          ) : messages.length === 0 ? (
            <div className="p-10 text-center">
              <svg className="w-10 h-10 text-gray-200 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
              <p className="text-sm text-gray-400">No messages yet.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50 overflow-y-auto max-h-[600px]">
              {messages.map(msg => (
                <button
                  key={msg.id}
                  onClick={() => handleMarkRead(msg)}
                  className={`w-full text-left px-4 py-3.5 hover:bg-gray-50 transition ${selected?.id === msg.id ? 'bg-blue-50 border-l-2 border-blue-600' : ''}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {!msg.isRead && <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-1" />}
                      <div className="min-w-0">
                        <p className={`text-sm truncate ${!msg.isRead ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>
                          {msg.subject || 'Notification'}
                        </p>
                        <p className="text-xs text-gray-400 truncate mt-0.5">{msg.content}</p>
                      </div>
                    </div>
                    <span className="text-[10px] text-gray-400 flex-shrink-0 mt-0.5">{timeAgo(msg.createdAt)}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Message detail */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm lg:col-span-2 p-6">
          {selected ? (
            <div>
              <div className="border-b border-gray-100 pb-4 mb-5">
                <h2 className="text-base font-semibold text-gray-900">{selected.subject || 'Notification'}</h2>
                <div className="flex items-center gap-3 mt-2">
                  {selected.sender && (
                    <span className="text-xs text-gray-500">
                      From: {selected.sender.firstName} {selected.sender.lastName} ({selected.sender.role})
                    </span>
                  )}
                  <span className="text-xs text-gray-400">
                    {new Date(selected.createdAt).toLocaleString('en-US', {
                      month: 'long', day: 'numeric', year: 'numeric',
                      hour: '2-digit', minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{selected.content}</p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full py-16 text-center">
              <svg className="w-14 h-14 text-gray-200 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
              <p className="text-gray-400 text-sm">Select a message to read it</p>
            </div>
          )}
        </div>
      </div>

      {/* Compose modal */}
      {composing && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-base font-semibold text-gray-900">New Announcement</h2>
              <button onClick={() => setComposing(false)} className="text-gray-400 hover:text-gray-600 p-1">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                <input
                  value={composeForm.subject}
                  onChange={e => setComposeForm(f => ({ ...f, subject: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Announcement subject…"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Message *</label>
                <textarea
                  value={composeForm.content}
                  onChange={e => setComposeForm(f => ({ ...f, content: e.target.value }))}
                  rows={5}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  placeholder="Type your message here…"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={() => setComposing(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSend}
                  disabled={sending}
                  className="px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-60 transition"
                >
                  {sending ? 'Sending…' : 'Send'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Messages;
