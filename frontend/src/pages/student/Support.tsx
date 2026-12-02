import React, { useState } from 'react';
import { PageHeader } from '../../components/ui';
import toast from 'react-hot-toast';

const FAQS = [
  {
    q: 'What happens if my internet connection drops during an exam?',
    a: 'Your answers are automatically cached locally every few seconds. If disconnected, do not close your browser tab. Once connection is re-established, your responses will sync automatically. If disconnected for longer than 5 minutes, notify your instructor immediately.',
  },
  {
    q: 'What are the proctoring requirements for examinations?',
    a: 'Proctored exams require active webcam permissions, full-screen lock mode, and no auxiliary displays. Switching browser tabs or exiting full-screen triggers an automatic integrity flag recorded in the audit log.',
  },
  {
    q: 'When are exam results published?',
    a: 'Multiple Choice (MCQ) quizzes can be published immediately if configured by the instructor. Exams with subjective or essay questions are released after the grading committee completes evaluation.',
  },
  {
    q: 'Can I navigate between questions freely?',
    a: 'Yes, unless specifically configured otherwise by your professor. Use the Question Palette on the right of the exam screen to jump directly to any question or review flagged items.',
  },
];

const StudentSupport: React.FC = () => {
  const [ticket, setTicket] = useState({ subject: '', category: 'EXAM_ISSUE', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticket.subject.trim() || !ticket.message.trim()) {
      toast.error('Please fill in all ticket details');
      return;
    }
    setSubmitted(true);
    toast.success('Support ticket submitted. A platform administrator will respond shortly.');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Help & Examination Support"
        subtitle="Troubleshooting guides, proctoring requirements, technical FAQs, and direct academic support desk."
        breadcrumb={[{ label: 'Student' }, { label: 'Help & Support' }]}
      />

      {/* Emergency Examination Help Banner */}
      <div className="card p-5 bg-gradient-to-r from-blue-900 to-indigo-900 text-white rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-white">Live Examination Issue?</h3>
          <p className="text-xs text-blue-200 mt-1 max-w-xl">
            If you experience an active disconnect, browser crash, or timer lock during an exam, please contact the proctoring desk immediately.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-sm font-bold bg-white/10 px-3 py-1.5 rounded-xl border border-white/20 whitespace-nowrap">
            📞 +1 (800) 555-OEMS
          </span>
        </div>
      </div>

      {/* Frequently Asked Questions */}
      <div className="card p-6 bg-white border border-slate-200/90 space-y-4">
        <h3 className="text-base font-bold text-slate-900">Frequently Asked Questions</h3>

        <div className="divide-y divide-slate-100">
          {FAQS.map((faq, idx) => (
            <div key={idx} className="py-4 space-y-1.5 first:pt-0 last:pb-0">
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <span className="text-blue-600 font-black">Q.</span>
                {faq.q}
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 pl-5 leading-relaxed">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Submit Support Ticket Form */}
      <div className="card p-6 bg-white border border-slate-200/90 space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">Submit a Support Ticket</h3>
          <p className="text-xs text-slate-500">For grading disputes, technical anomalies, or enrollment inquiries.</p>
        </div>

        {submitted ? (
          <div className="p-6 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
            <span className="text-2xl">✅</span>
            <h4 className="text-sm font-bold text-emerald-900">Ticket Received (#TCK-9412)</h4>
            <p className="text-xs text-emerald-700">Our support coordinators will investigate and respond to your student email.</p>
            <button
              onClick={() => { setSubmitted(false); setTicket({ subject: '', category: 'EXAM_ISSUE', message: '' }); }}
              className="btn btn-outline btn-sm mt-2 text-xs"
            >
              Submit Another Inquiry
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 pt-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Category</label>
                <select
                  value={ticket.category}
                  onChange={e => setTicket({ ...ticket, category: e.target.value })}
                  className="select w-full bg-slate-50"
                >
                  <option value="EXAM_ISSUE">Examination / Proctoring Anomaly</option>
                  <option value="GRADING">Grade Discrepancy Inquiry</option>
                  <option value="ENROLLMENT">Course Enrollment Problem</option>
                  <option value="TECHNICAL">Browser / Audio-Video Bug</option>
                </select>
              </div>

              <div>
                <label className="label">Subject Line</label>
                <input
                  type="text"
                  placeholder="Brief summary of the issue…"
                  value={ticket.subject}
                  onChange={e => setTicket({ ...ticket, subject: e.target.value })}
                  className="input w-full bg-slate-50"
                  required
                />
              </div>
            </div>

            <div>
              <label className="label">Detailed Explanation</label>
              <textarea
                rows={4}
                placeholder="Include exam title, course code, time of incident, and error messages…"
                value={ticket.message}
                onChange={e => setTicket({ ...ticket, message: e.target.value })}
                className="input w-full bg-slate-50"
                required
              />
            </div>

            <div className="flex justify-end">
              <button type="submit" className="btn btn-primary btn-sm font-bold shadow-sm">
                Submit Support Ticket
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default StudentSupport;
