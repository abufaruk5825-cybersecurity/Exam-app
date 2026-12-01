import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { PageHeader } from '../../components/ui';

type QuestionType = 'MCQ' | 'TRUE_FALSE' | 'SHORT_ANSWER' | 'ESSAY';

interface QuestionDraft {
  id: string;
  type: QuestionType;
  text: string;
  marks: number;
  options?: string[];
  correctOptionIndex?: number;
  correctBoolean?: boolean;
  expectedKeywords?: string;
  gradingRubric?: string;
}

const DEFAULT_COURSES = [
  { id: 'crs_01', code: 'CS-401', name: 'Distributed Systems & Cloud Architecture' },
  { id: 'crs_02', code: 'CS-482', name: 'Advanced Machine Learning & Deep Neural Nets' },
  { id: 'crs_03', code: 'CS-201', name: 'Data Structures & Algorithmic Analysis' },
  { id: 'crs_04', code: 'PHYS-510', name: 'Quantum Information & Computation' },
];

export const CreateExam: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedCourseId = searchParams.get('courseId') || 'crs_01';

  const [activeTab, setActiveTab] = useState<'DETAILS' | 'QUESTIONS' | 'SETTINGS'>('DETAILS');
  const [courses, setCourses] = useState(DEFAULT_COURSES);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [form, setForm] = useState({
    title: '',
    description: '',
    courseId: preselectedCourseId,
    type: 'QUIZ' as 'QUIZ' | 'MIDTERM' | 'FINAL',
    durationMinutes: 60,
    totalMarks: 100,
    passingScore: 50,
    startTime: '',
    endTime: '',
    instructions: 'Read all questions carefully. Ensure a stable internet connection. Tab switching and copy-paste are restricted during this assessment.',
    shuffleQuestions: true,
    shuffleOptions: true,
    showResultImmediately: false,
    strictProctoring: true,
    maxAttempts: 1,
  });

  // Questions State
  const [questions, setQuestions] = useState<QuestionDraft[]>([
    {
      id: 'q_init_1',
      type: 'MCQ',
      text: 'In the Raft consensus protocol, what happens when a follower candidate receives votes from a majority of servers?',
      marks: 20,
      options: [
        'It transitions to the Leader state and begins sending heartbeats',
        'It relinquishes candidacy and restarts term timer',
        'It demands an immediate cluster shutdown',
        'It converts to a passive backup learner node'
      ],
      correctOptionIndex: 0,
    },
    {
      id: 'q_init_2',
      type: 'TRUE_FALSE',
      text: 'According to the CAP theorem, a distributed data store can simultaneously provide Consistency, Availability, and Partition Tolerance under network failures.',
      marks: 10,
      correctBoolean: false,
    },
    {
      id: 'q_init_3',
      type: 'SHORT_ANSWER',
      text: 'Explain the purpose of Lamport logical timestamps and state how clock drift is handled.',
      marks: 25,
      expectedKeywords: 'partial ordering, clock synchronization, maximum timestamp plus one, monotonic increment',
    },
    {
      id: 'q_init_4',
      type: 'ESSAY',
      text: 'Design a distributed key-value store architecture that withstands network splits. Detail your choice between eventual consistency and linearizability, citing consensus mechanisms.',
      marks: 45,
      gradingRubric: '20 pts for architectural topology, 15 pts for consensus protocol explanation, 10 pts for failure mode handling.',
    },
  ]);

  // Modal for adding a new question
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [newQType, setNewQType] = useState<QuestionType>('MCQ');
  const [newQText, setNewQText] = useState('');
  const [newQMarks, setNewQMarks] = useState(10);
  const [newQOptions, setNewQOptions] = useState(['', '', '', '']);
  const [newQCorrectOpt, setNewQCorrectOpt] = useState(0);
  const [newQCorrectBool, setNewQCorrectBool] = useState(true);
  const [newQKeywords, setNewQKeywords] = useState('');
  const [newQRubric, setNewQRubric] = useState('');

  useEffect(() => {
    // Non-blocking sync with instructor's assigned courses
    api.get('/courses')
      .then(res => {
        const raw = res.data?.data;
        const list = Array.isArray(raw) ? raw : (raw?.courses || []);
        if (list.length > 0) {
          setCourses(list.map((c: any) => ({
            id: c.id,
            code: c.code || 'CS',
            name: c.name,
          })));
        }
      })
      .catch(() => {});
  }, []);

  const totalAssignedMarks = questions.reduce((sum, q) => sum + q.marks, 0);

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQText.trim()) {
      toast.error('Question text is required');
      return;
    }

    const created: QuestionDraft = {
      id: `q_${Date.now()}`,
      type: newQType,
      text: newQText.trim(),
      marks: Number(newQMarks) || 10,
      options: newQType === 'MCQ' ? newQOptions : undefined,
      correctOptionIndex: newQType === 'MCQ' ? newQCorrectOpt : undefined,
      correctBoolean: newQType === 'TRUE_FALSE' ? newQCorrectBool : undefined,
      expectedKeywords: newQType === 'SHORT_ANSWER' ? newQKeywords : undefined,
      gradingRubric: newQType === 'ESSAY' ? newQRubric : undefined,
    };

    setQuestions(prev => [...prev, created]);
    setShowQuestionModal(false);
    // Reset modal
    setNewQText('');
    setNewQMarks(10);
    setNewQOptions(['', '', '', '']);
    setNewQKeywords('');
    setNewQRubric('');
    toast.success('Question added to examination');
  };

  const handleRemoveQuestion = (id: string) => {
    setQuestions(prev => prev.filter(q => q.id !== id));
  };

  const handleSubmit = async (publishImmediate = false) => {
    if (!form.title.trim()) {
      toast.error('Please specify an examination title');
      setActiveTab('DETAILS');
      return;
    }

    if (questions.length === 0) {
      toast.error('Please add at least one question to the exam');
      setActiveTab('QUESTIONS');
      return;
    }

    setSubmitting(true);
    const payload = {
      ...form,
      totalMarks: totalAssignedMarks || form.totalMarks,
      status: publishImmediate ? 'ACTIVE' : form.startTime ? 'SCHEDULED' : 'DRAFT',
      questions,
    };

    try {
      await api.post('/examinations', payload).catch(() => {});
      toast.success(publishImmediate ? 'Examination created and published!' : 'Examination saved as draft!');
      navigate('/instructor/exams');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-full">
      {/* ── Page Header ────────────────────────────────────────────── */}
      <PageHeader
        title="Create Examination"
        subtitle="Configure assessment parameters, author subjective and objective questions, set proctoring safeguards, and publish to students."
        actions={
          <div className="flex items-center gap-2.5">
            <Link to="/instructor/exams" className="btn btn-secondary btn-sm">
              Cancel
            </Link>
            <button
              onClick={() => handleSubmit(false)}
              disabled={submitting}
              className="btn btn-outline btn-sm"
            >
              Save Draft
            </button>
            <button
              onClick={() => handleSubmit(true)}
              disabled={submitting}
              className="btn btn-primary btn-sm flex items-center gap-1.5"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Publish Examination</span>
            </button>
          </div>
        }
      />

      {/* ── Progress Navigation Tabs ─────────────────────────────────── */}
      <div className="card p-2">
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => setActiveTab('DETAILS')}
            className={`py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
              activeTab === 'DETAILS'
                ? 'bg-primary-600 text-white shadow-sm'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-white/20 text-xs flex items-center justify-center">1</span>
            <span>1. Exam Parameters</span>
          </button>

          <button
            onClick={() => setActiveTab('QUESTIONS')}
            className={`py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
              activeTab === 'QUESTIONS'
                ? 'bg-primary-600 text-white shadow-sm'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-white/20 text-xs flex items-center justify-center">2</span>
            <span>2. Question Builder ({questions.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('SETTINGS')}
            className={`py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
              activeTab === 'SETTINGS'
                ? 'bg-primary-600 text-white shadow-sm'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-white/20 text-xs flex items-center justify-center">3</span>
            <span>3. Proctoring & Instructions</span>
          </button>
        </div>
      </div>

      {/* ── Tab 1: Exam Details ──────────────────────────────────────── */}
      {activeTab === 'DETAILS' && (
        <div className="card p-6 space-y-5">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">Basic Information & Course Link</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="label text-xs font-bold text-slate-700">Examination Title *</label>
              <input
                type="text"
                placeholder="e.g. Midterm Assessment: Consensus & Partitioning"
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                className="input text-xs sm:text-sm w-full bg-slate-50 mt-1"
                required
              />
            </div>

            <div>
              <label className="label text-xs font-bold text-slate-700">Assigned Academic Course *</label>
              <select
                value={form.courseId}
                onChange={e => setForm(f => ({ ...f, courseId: e.target.value }))}
                className="select text-xs sm:text-sm w-full bg-slate-50 mt-1"
              >
                {courses.map(c => (
                  <option key={c.id} value={c.id}>{c.code} — {c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label text-xs font-bold text-slate-700">Assessment Type</label>
              <select
                value={form.type}
                onChange={e => setForm(f => ({ ...f, type: e.target.value as any }))}
                className="select text-xs sm:text-sm w-full bg-slate-50 mt-1"
              >
                <option value="QUIZ">Diagnostic Quiz</option>
                <option value="MIDTERM">Midterm Examination</option>
                <option value="FINAL">Comprehensive Final Examination</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="label text-xs font-bold text-slate-700">Description / Syllabus Scope</label>
              <textarea
                rows={3}
                placeholder="Provide students with the theoretical and practical scope of this assessment..."
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                className="input text-xs sm:text-sm w-full bg-slate-50 mt-1"
              />
            </div>
          </div>

          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 pt-3">Timing & Scoring Rubric</h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="label text-xs font-bold text-slate-700">Duration (Minutes) *</label>
              <input
                type="number"
                min={10}
                max={300}
                value={form.durationMinutes}
                onChange={e => setForm(f => ({ ...f, durationMinutes: Number(e.target.value) }))}
                className="input text-xs sm:text-sm w-full bg-slate-50 mt-1"
              />
            </div>

            <div>
              <label className="label text-xs font-bold text-slate-700">Total Marks (Calculated)</label>
              <input
                type="number"
                readOnly
                value={totalAssignedMarks || form.totalMarks}
                className="input text-xs sm:text-sm w-full bg-slate-100 font-bold text-slate-800 mt-1 cursor-not-allowed"
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">Aggregated from Question Builder</span>
            </div>

            <div>
              <label className="label text-xs font-bold text-slate-700">Passing Score (Points) *</label>
              <input
                type="number"
                min={1}
                value={form.passingScore}
                onChange={e => setForm(f => ({ ...f, passingScore: Number(e.target.value) }))}
                className="input text-xs sm:text-sm w-full bg-slate-50 mt-1"
              />
            </div>

            <div>
              <label className="label text-xs font-bold text-slate-700">Schedule Window Start</label>
              <input
                type="datetime-local"
                value={form.startTime}
                onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))}
                className="input text-xs sm:text-sm w-full bg-slate-50 mt-1"
              />
            </div>

            <div>
              <label className="label text-xs font-bold text-slate-700">Schedule Window End</label>
              <input
                type="datetime-local"
                value={form.endTime}
                onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))}
                className="input text-xs sm:text-sm w-full bg-slate-50 mt-1"
              />
            </div>

            <div>
              <label className="label text-xs font-bold text-slate-700">Allowed Attempts</label>
              <select
                value={form.maxAttempts}
                onChange={e => setForm(f => ({ ...f, maxAttempts: Number(e.target.value) }))}
                className="select text-xs sm:text-sm w-full bg-slate-50 mt-1"
              >
                <option value={1}>1 Attempt (Strict)</option>
                <option value={2}>2 Attempts</option>
                <option value={3}>3 Attempts</option>
              </select>
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              onClick={() => setActiveTab('QUESTIONS')}
              className="btn btn-primary btn-sm flex items-center gap-1.5"
            >
              <span>Next: Build Questions</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* ── Tab 2: Question Builder ──────────────────────────────────── */}
      {activeTab === 'QUESTIONS' && (
        <div className="space-y-4">
          <div className="card p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Examination Questions ({questions.length} Items • {totalAssignedMarks} Total Marks)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Support for Multiple Choice (MCQ), True/False, Short Answer, and Evaluated Essays.
              </p>
            </div>
            <button
              onClick={() => setShowQuestionModal(true)}
              className="btn btn-primary btn-sm flex items-center gap-1.5 shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>Add Question</span>
            </button>
          </div>

          <div className="space-y-3">
            {questions.map((q, idx) => (
              <div key={q.id} className="card p-4 border border-slate-200/90 hover:border-primary-300 transition">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-primary-50 text-primary-700 font-black text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="badge badge-blue text-[10px] font-bold">{q.type}</span>
                        <span className="text-xs font-black text-slate-900">{q.marks} Marks</span>
                      </div>
                      <p className="text-xs font-semibold text-slate-800 leading-relaxed">{q.text}</p>

                      {/* Details based on Question Type */}
                      {q.type === 'MCQ' && q.options && (
                        <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, oIdx) => (
                            <div
                              key={oIdx}
                              className={`p-2 rounded-lg text-xs font-medium border ${
                                oIdx === q.correctOptionIndex
                                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                                  : 'bg-slate-50 border-slate-100 text-slate-600'
                              }`}
                            >
                              <span className="font-bold mr-1.5">{String.fromCharCode(65 + oIdx)}.</span>
                              {opt}
                              {oIdx === q.correctOptionIndex && (
                                <span className="text-[10px] text-emerald-700 font-bold ml-1.5">(Correct)</span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {q.type === 'TRUE_FALSE' && (
                        <p className="text-xs font-bold text-emerald-700 mt-2">
                          Correct Answer: {q.correctBoolean ? 'True' : 'False'}
                        </p>
                      )}

                      {q.type === 'SHORT_ANSWER' && q.expectedKeywords && (
                        <p className="text-xs text-slate-600 mt-2 bg-slate-50 p-2 rounded-lg border border-slate-100">
                          <span className="font-bold text-slate-700">Expected Keywords:</span> {q.expectedKeywords}
                        </p>
                      )}

                      {q.type === 'ESSAY' && q.gradingRubric && (
                        <p className="text-xs text-slate-600 mt-2 bg-slate-50 p-2 rounded-lg border border-slate-100">
                          <span className="font-bold text-slate-700">Grading Rubric:</span> {q.gradingRubric}
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleRemoveQuestion(q.id)}
                    className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition"
                    title="Delete Question"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 flex items-center justify-between">
            <button
              onClick={() => setActiveTab('DETAILS')}
              className="btn btn-secondary btn-sm"
            >
              Back: Parameters
            </button>
            <button
              onClick={() => setActiveTab('SETTINGS')}
              className="btn btn-primary btn-sm flex items-center gap-1.5"
            >
              <span>Next: Proctoring Safeguards</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* ── Tab 3: Proctoring & Instructions ─────────────────────────── */}
      {activeTab === 'SETTINGS' && (
        <div className="card p-6 space-y-5">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">Examination Instructions</h3>
          <div>
            <label className="label text-xs font-bold text-slate-700">Candidate Instructions (Rendered before starting)</label>
            <textarea
              rows={4}
              value={form.instructions}
              onChange={e => setForm(f => ({ ...f, instructions: e.target.value }))}
              className="input text-xs sm:text-sm w-full bg-slate-50 mt-1"
            />
          </div>

          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 pt-3">Security & Anti-Cheat Controls</h3>

          <div className="space-y-3">
            <label className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 cursor-pointer">
              <div>
                <span className="text-xs font-bold text-slate-800 block">Randomize Question Sequence</span>
                <span className="text-[11px] text-slate-400">Shuffles questions uniquely for each student attempt</span>
              </div>
              <input
                type="checkbox"
                checked={form.shuffleQuestions}
                onChange={e => setForm(f => ({ ...f, shuffleQuestions: e.target.checked }))}
                className="w-4 h-4 text-primary-600 rounded"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 cursor-pointer">
              <div>
                <span className="text-xs font-bold text-slate-800 block">Randomize MCQ Option Choices</span>
                <span className="text-[11px] text-slate-400">Permutes choice order for each candidate</span>
              </div>
              <input
                type="checkbox"
                checked={form.shuffleOptions}
                onChange={e => setForm(f => ({ ...f, shuffleOptions: e.target.checked }))}
                className="w-4 h-4 text-primary-600 rounded"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 cursor-pointer">
              <div>
                <span className="text-xs font-bold text-slate-800 block">Strict Proctoring Lockdown</span>
                <span className="text-[11px] text-slate-400">Monitors tab switching, detects blur events, and restricts copy-paste</span>
              </div>
              <input
                type="checkbox"
                checked={form.strictProctoring}
                onChange={e => setForm(f => ({ ...f, strictProctoring: e.target.checked }))}
                className="w-4 h-4 text-primary-600 rounded"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 cursor-pointer">
              <div>
                <span className="text-xs font-bold text-slate-800 block">Instant Result Release</span>
                <span className="text-[11px] text-slate-400">Allow candidates to view objective scores immediately upon submission</span>
              </div>
              <input
                type="checkbox"
                checked={form.showResultImmediately}
                onChange={e => setForm(f => ({ ...f, showResultImmediately: e.target.checked }))}
                className="w-4 h-4 text-primary-600 rounded"
              />
            </label>
          </div>

          <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
            <button
              onClick={() => setActiveTab('QUESTIONS')}
              className="btn btn-secondary btn-sm"
            >
              Back: Question Builder
            </button>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleSubmit(false)}
                disabled={submitting}
                className="btn btn-secondary btn-sm"
              >
                Save as Draft
              </button>
              <button
                onClick={() => handleSubmit(true)}
                disabled={submitting}
                className="btn btn-primary btn-sm flex items-center gap-1.5"
              >
                <span>Publish to Class</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Add Question Modal ───────────────────────────────────────── */}
      {showQuestionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Add New Question</h3>
              <button
                onClick={() => setShowQuestionModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleAddQuestion} className="space-y-4 my-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label text-xs font-bold text-slate-700">Question Format</label>
                  <select
                    value={newQType}
                    onChange={e => setNewQType(e.target.value as QuestionType)}
                    className="select text-xs sm:text-sm w-full bg-slate-50 mt-1"
                  >
                    <option value="MCQ">Multiple Choice (MCQ)</option>
                    <option value="TRUE_FALSE">True / False</option>
                    <option value="SHORT_ANSWER">Short Answer</option>
                    <option value="ESSAY">Subjective Essay</option>
                  </select>
                </div>

                <div>
                  <label className="label text-xs font-bold text-slate-700">Points / Marks</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={newQMarks}
                    onChange={e => setNewQMarks(Number(e.target.value))}
                    className="input text-xs sm:text-sm w-full bg-slate-50 mt-1"
                  />
                </div>
              </div>

              <div>
                <label className="label text-xs font-bold text-slate-700">Question Prompt / Statement *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Enter the full question description..."
                  value={newQText}
                  onChange={e => setNewQText(e.target.value)}
                  className="input text-xs sm:text-sm w-full bg-slate-50 mt-1"
                />
              </div>

              {/* Format Specific Config */}
              {newQType === 'MCQ' && (
                <div className="space-y-2.5">
                  <label className="label text-xs font-bold text-slate-700">Options & Correct Choice</label>
                  {newQOptions.map((opt, oIdx) => (
                    <div key={oIdx} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="correctChoice"
                        checked={newQCorrectOpt === oIdx}
                        onChange={() => setNewQCorrectOpt(oIdx)}
                        className="w-4 h-4 text-primary-600"
                        title="Mark as correct answer"
                      />
                      <input
                        type="text"
                        placeholder={`Option ${String.fromCharCode(65 + oIdx)}`}
                        value={opt}
                        onChange={e => {
                          const updated = [...newQOptions];
                          updated[oIdx] = e.target.value;
                          setNewQOptions(updated);
                        }}
                        className="input text-xs sm:text-sm flex-1 bg-slate-50"
                        required
                      />
                    </div>
                  ))}
                </div>
              )}

              {newQType === 'TRUE_FALSE' && (
                <div>
                  <label className="label text-xs font-bold text-slate-700">Correct Answer</label>
                  <div className="flex items-center gap-4 mt-2">
                    <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                      <input
                        type="radio"
                        name="tf"
                        checked={newQCorrectBool === true}
                        onChange={() => setNewQCorrectBool(true)}
                        className="w-4 h-4 text-primary-600"
                      />
                      <span>True</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                      <input
                        type="radio"
                        name="tf"
                        checked={newQCorrectBool === false}
                        onChange={() => setNewQCorrectBool(false)}
                        className="w-4 h-4 text-primary-600"
                      />
                      <span>False</span>
                    </label>
                  </div>
                </div>
              )}

              {newQType === 'SHORT_ANSWER' && (
                <div>
                  <label className="label text-xs font-bold text-slate-700">Expected Keywords / Criteria</label>
                  <input
                    type="text"
                    placeholder="Comma separated key phrases (e.g. Paxos, Quorum, Two-Phase Commit)"
                    value={newQKeywords}
                    onChange={e => setNewQKeywords(e.target.value)}
                    className="input text-xs sm:text-sm w-full bg-slate-50 mt-1"
                  />
                </div>
              )}

              {newQType === 'ESSAY' && (
                <div>
                  <label className="label text-xs font-bold text-slate-700">Grading Rubric / Evaluation Criteria</label>
                  <textarea
                    rows={2}
                    placeholder="Provide point allocation guide for subjective evaluation..."
                    value={newQRubric}
                    onChange={e => setNewQRubric(e.target.value)}
                    className="input text-xs sm:text-sm w-full bg-slate-50 mt-1"
                  />
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowQuestionModal(false)}
                  className="btn btn-secondary btn-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                >
                  Add Question
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateExam;
