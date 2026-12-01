import React, { useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { PageHeader, StatusBadge, EmptyState, ConfirmDialog, FormModal } from '../../components/ui';

interface QuestionItem {
  id: string;
  courseCode: string;
  courseName: string;
  type: 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'SHORT_ANSWER';
  text: string;
  options?: string[];
  correctAnswer: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  marks: number;
  explanation?: string;
  createdAt: string;
}

const DEFAULT_QUESTIONS: QuestionItem[] = [
  {
    id: 'q_01',
    courseCode: 'CS-401',
    courseName: 'Distributed Systems & Cloud Architecture',
    type: 'MULTIPLE_CHOICE',
    text: 'In the Raft consensus algorithm, which RPC is sent by the candidate node to collect votes from peers during an election?',
    options: ['AppendEntries', 'RequestVote', 'InstallSnapshot', 'HeartbeatMessage'],
    correctAnswer: 'RequestVote',
    difficulty: 'MEDIUM',
    marks: 2,
    explanation: 'Raft candidates initiate elections by broadcasting RequestVote RPCs to all cluster peers.',
    createdAt: '2026-10-15',
  },
  {
    id: 'q_02',
    courseCode: 'CS-401',
    courseName: 'Distributed Systems & Cloud Architecture',
    type: 'TRUE_FALSE',
    text: 'According to the CAP Theorem, a distributed data store can simultaneously provide Consistency, Availability, and Partition Tolerance in the presence of network partitions.',
    options: ['True', 'False'],
    correctAnswer: 'False',
    difficulty: 'EASY',
    marks: 1,
    explanation: 'In the presence of a network partition, a distributed system must choose between Consistency and Availability.',
    createdAt: '2026-10-18',
  },
  {
    id: 'q_03',
    courseCode: 'SWE-204',
    courseName: 'Software Design Patterns & Clean Code',
    type: 'MULTIPLE_CHOICE',
    text: 'Which GoF design pattern provides an interface for creating families of related or dependent objects without specifying their concrete classes?',
    options: ['Factory Method', 'Abstract Factory', 'Builder', 'Prototype'],
    correctAnswer: 'Abstract Factory',
    difficulty: 'MEDIUM',
    marks: 2,
    explanation: 'Abstract Factory lets a client produce families of related objects without specifying concrete implementation classes.',
    createdAt: '2026-10-20',
  },
  {
    id: 'q_04',
    courseCode: 'DATA-201',
    courseName: 'Advanced Database Engineering & SQL',
    type: 'SHORT_ANSWER',
    text: 'Explain the difference between Optimistic Concurrency Control (OCC) and Two-Phase Locking (2PL) in database transactions.',
    correctAnswer: '2PL locks resources before access, preventing conflicts, while OCC validates conflicts only at commit time.',
    difficulty: 'HARD',
    marks: 5,
    explanation: 'OCC works well when transaction conflict rates are low, avoiding lock management overhead.',
    createdAt: '2026-10-22',
  },
  {
    id: 'q_05',
    courseCode: 'SEC-450',
    courseName: 'Ethical Hacking & Network Defense',
    type: 'MULTIPLE_CHOICE',
    text: 'Which cryptographic algorithm relies on the hardness of the Discrete Logarithm problem over elliptic curves?',
    options: ['RSA', 'ECDSA', 'AES-256', 'Blowfish'],
    correctAnswer: 'ECDSA',
    difficulty: 'HARD',
    marks: 3,
    explanation: 'ECDSA (Elliptic Curve Digital Signature Algorithm) relies on elliptic curve discrete logarithm hardness.',
    createdAt: '2026-10-25',
  },
  {
    id: 'q_06',
    courseCode: 'CS-101',
    courseName: 'Introduction to Algorithms & Complexity',
    type: 'MULTIPLE_CHOICE',
    text: 'What is the tight worst-case time complexity of standard Quicksort algorithm when picking the first element as pivot on an already sorted array?',
    options: ['O(n log n)', 'O(n)', 'O(n²)', 'O(log n)'],
    correctAnswer: 'O(n²)',
    difficulty: 'MEDIUM',
    marks: 2,
    explanation: 'Picking an extreme element on sorted input leads to completely unbalanced partitions of size 0 and n-1.',
    createdAt: '2026-10-28',
  },
];

const emptyForm = {
  courseCode: 'CS-401',
  type: 'MULTIPLE_CHOICE' as 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'SHORT_ANSWER',
  text: '',
  options: ['', '', '', ''],
  correctAnswer: '',
  difficulty: 'MEDIUM' as 'EASY' | 'MEDIUM' | 'HARD',
  marks: 2,
  explanation: '',
};

export const AdminQuestions: React.FC = () => {
  const [questions, setQuestions] = useState<QuestionItem[]>(DEFAULT_QUESTIONS);
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [difficultyFilter, setDifficultyFilter] = useState('ALL');

  // Modals
  const [showModal, setShowModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<QuestionItem | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<QuestionItem | null>(null);

  const openCreate = () => {
    setEditingQuestion(null);
    setForm({ ...emptyForm });
    setShowModal(true);
  };

  const openEdit = (q: QuestionItem) => {
    setEditingQuestion(q);
    setForm({
      courseCode: q.courseCode,
      type: q.type,
      text: q.text,
      options: q.options || ['', '', '', ''],
      correctAnswer: q.correctAnswer,
      difficulty: q.difficulty,
      marks: q.marks,
      explanation: q.explanation || '',
    });
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.text.trim()) {
      toast.error('Question text is required');
      return;
    }
    if (!form.correctAnswer.trim()) {
      toast.error('Correct answer is required');
      return;
    }

    setSaving(true);
    if (editingQuestion) {
      setQuestions(prev => prev.map(q => q.id === editingQuestion.id ? {
        ...q,
        courseCode: form.courseCode,
        type: form.type,
        text: form.text,
        options: form.type === 'MULTIPLE_CHOICE' ? form.options.filter(o => o.trim()) : (form.type === 'TRUE_FALSE' ? ['True', 'False'] : undefined),
        correctAnswer: form.correctAnswer,
        difficulty: form.difficulty,
        marks: Number(form.marks),
        explanation: form.explanation,
      } : q));
      toast.success('Question updated successfully');
    } else {
      const newQuestion: QuestionItem = {
        id: `q_${Date.now()}`,
        courseCode: form.courseCode,
        courseName: form.courseCode === 'CS-401' ? 'Distributed Systems' : 'Computer Science',
        type: form.type,
        text: form.text,
        options: form.type === 'MULTIPLE_CHOICE' ? form.options.filter(o => o.trim()) : (form.type === 'TRUE_FALSE' ? ['True', 'False'] : undefined),
        correctAnswer: form.correctAnswer,
        difficulty: form.difficulty,
        marks: Number(form.marks),
        explanation: form.explanation,
        createdAt: new Date().toISOString().split('T')[0],
      };
      setQuestions(prev => [newQuestion, ...prev]);
      toast.success('Question added to repository');
    }
    setSaving(false);
    setShowModal(false);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    setQuestions(prev => prev.filter(q => q.id !== deleteTarget.id));
    toast.success('Question removed from bank');
    setDeleteTarget(null);
  };

  const filteredQuestions = useMemo(() => {
    return questions.filter(q => {
      const matchSearch =
        q.text.toLowerCase().includes(search.toLowerCase()) ||
        q.courseCode.toLowerCase().includes(search.toLowerCase());
      const matchCourse = courseFilter === 'ALL' || q.courseCode === courseFilter;
      const matchType = typeFilter === 'ALL' || q.type === typeFilter;
      const matchDiff = difficultyFilter === 'ALL' || q.difficulty === difficultyFilter;
      return matchSearch && matchCourse && matchType && matchDiff;
    });
  }, [questions, search, courseFilter, typeFilter, difficultyFilter]);

  const mcqCount = questions.filter(q => q.type === 'MULTIPLE_CHOICE').length;
  const tfCount = questions.filter(q => q.type === 'TRUE_FALSE').length;
  const saCount = questions.filter(q => q.type === 'SHORT_ANSWER').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Question Bank"
        subtitle="Catalog, categorize, and verify assessment items across all academic syllabi"
        breadcrumb={[{ label: 'Admin' }, { label: 'Question Bank' }]}
        actions={
          <button onClick={openCreate} className="btn btn-primary btn-sm flex items-center gap-1.5 shadow-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Add Question</span>
          </button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card p-4 border-l-4 border-l-primary-600">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Items</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{questions.length}</p>
          <span className="text-[10px] text-slate-400">Verified assessment questions</span>
        </div>
        <div className="card p-4 border-l-4 border-l-blue-600">
          <p className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">Multiple Choice</p>
          <p className="text-2xl font-black text-blue-900 mt-1">{mcqCount}</p>
          <span className="text-[10px] text-blue-600">Automated grading</span>
        </div>
        <div className="card p-4 border-l-4 border-l-teal-600">
          <p className="text-[11px] font-bold text-teal-700 uppercase tracking-wider">True / False</p>
          <p className="text-2xl font-black text-teal-900 mt-1">{tfCount}</p>
          <span className="text-[10px] text-teal-600">Binary concepts</span>
        </div>
        <div className="card p-4 border-l-4 border-l-purple-600">
          <p className="text-[11px] font-bold text-purple-700 uppercase tracking-wider">Short Answer</p>
          <p className="text-2xl font-black text-purple-900 mt-1">{saCount}</p>
          <span className="text-[10px] text-purple-600">Descriptive & theory</span>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="card p-4 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search questions by text or concept keyword…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input pl-9 text-xs sm:text-sm w-full"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto flex-wrap sm:flex-nowrap">
          <select
            value={courseFilter}
            onChange={e => setCourseFilter(e.target.value)}
            className="select text-xs sm:text-sm w-full sm:w-36"
          >
            <option value="ALL">All Courses</option>
            <option value="CS-401">CS-401</option>
            <option value="CS-101">CS-101</option>
            <option value="SWE-204">SWE-204</option>
            <option value="DATA-201">DATA-201</option>
            <option value="SEC-450">SEC-450</option>
          </select>

          <select
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
            className="select text-xs sm:text-sm w-full sm:w-36"
          >
            <option value="ALL">All Types</option>
            <option value="MULTIPLE_CHOICE">Multiple Choice</option>
            <option value="TRUE_FALSE">True / False</option>
            <option value="SHORT_ANSWER">Short Answer</option>
          </select>

          <select
            value={difficultyFilter}
            onChange={e => setDifficultyFilter(e.target.value)}
            className="select text-xs sm:text-sm w-full sm:w-32"
          >
            <option value="ALL">All Difficulties</option>
            <option value="EASY">Easy</option>
            <option value="MEDIUM">Medium</option>
            <option value="HARD">Hard</option>
          </select>
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-3.5">
        {filteredQuestions.length === 0 ? (
          <div className="card p-12 text-center">
            <EmptyState
              title="No questions found"
              description="No assessment items match your active filters."
              action={
                <button onClick={() => { setSearch(''); setCourseFilter('ALL'); setTypeFilter('ALL'); setDifficultyFilter('ALL'); }} className="btn btn-secondary btn-sm">
                  Reset Filters
                </button>
              }
            />
          </div>
        ) : (
          filteredQuestions.map((q, idx) => (
            <div key={q.id} className="card p-5 hover:border-slate-300 transition-all">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="badge badge-primary font-mono text-xs">{q.courseCode}</span>
                  <span className={`badge text-[11px] ${
                    q.type === 'MULTIPLE_CHOICE' ? 'badge-blue' :
                    q.type === 'TRUE_FALSE' ? 'badge-teal' : 'badge-purple'
                  }`}>
                    {q.type.replace('_', ' ')}
                  </span>
                  <span className={`badge text-[11px] ${
                    q.difficulty === 'EASY' ? 'badge-green' :
                    q.difficulty === 'MEDIUM' ? 'badge-yellow' : 'badge-red'
                  }`}>
                    {q.difficulty}
                  </span>
                  <span className="text-xs text-slate-500 font-semibold">{q.marks} {q.marks === 1 ? 'pt' : 'pts'}</span>
                </div>

                <div className="inline-flex items-center gap-2">
                  <button
                    onClick={() => openEdit(q)}
                    className="btn btn-secondary btn-xs text-primary-600"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setDeleteTarget(q)}
                    className="btn btn-xs text-rose-600 hover:bg-rose-50"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="mt-3">
                <p className="text-sm font-semibold text-slate-900 leading-relaxed">
                  <span className="text-slate-400 font-normal mr-2">Q{idx + 1}.</span>
                  {q.text}
                </p>

                {/* Options display */}
                {q.options && q.options.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-100">
                    {q.options.map((opt, oIdx) => (
                      <div
                        key={oIdx}
                        className={`text-xs px-3 py-2 rounded-lg flex items-center justify-between border ${
                          opt === q.correctAnswer
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-semibold'
                            : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      >
                        <span className="truncate">
                          <span className="text-slate-400 font-mono mr-2">{String.fromCharCode(65 + oIdx)}.</span>
                          {opt}
                        </span>
                        {opt === q.correctAnswer && (
                          <span className="text-[10px] bg-emerald-600 text-white font-bold px-1.5 py-0.5 rounded flex-shrink-0">
                            Correct
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Short answer answer */}
                {q.type === 'SHORT_ANSWER' && (
                  <div className="mt-3 p-3 bg-emerald-50/60 border border-emerald-200 rounded-lg text-xs">
                    <span className="font-bold text-emerald-900 block mb-0.5">Reference Solution:</span>
                    <p className="text-emerald-800">{q.correctAnswer}</p>
                  </div>
                )}

                {q.explanation && (
                  <p className="text-xs text-slate-500 mt-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <strong className="text-slate-700">Rationale:</strong> {q.explanation}
                  </p>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Question Modal */}
      {showModal && (
        <FormModal
          title={editingQuestion ? 'Edit Question Item' : 'Add Question Item'}
          onClose={() => setShowModal(false)}
          onSubmit={handleSave}
          loading={saving}
        >
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="label">Course *</label>
                <select
                  value={form.courseCode}
                  onChange={e => setForm({ ...form, courseCode: e.target.value })}
                  className="select"
                >
                  <option value="CS-401">CS-401</option>
                  <option value="CS-101">CS-101</option>
                  <option value="SWE-204">SWE-204</option>
                  <option value="DATA-201">DATA-201</option>
                  <option value="SEC-450">SEC-450</option>
                </select>
              </div>
              <div>
                <label className="label">Question Type</label>
                <select
                  value={form.type}
                  onChange={e => setForm({ ...form, type: e.target.value as any })}
                  className="select"
                >
                  <option value="MULTIPLE_CHOICE">Multiple Choice</option>
                  <option value="TRUE_FALSE">True / False</option>
                  <option value="SHORT_ANSWER">Short Answer</option>
                </select>
              </div>
              <div>
                <label className="label">Difficulty</label>
                <select
                  value={form.difficulty}
                  onChange={e => setForm({ ...form, difficulty: e.target.value as any })}
                  className="select"
                >
                  <option value="EASY">Easy</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HARD">Hard</option>
                </select>
              </div>
            </div>

            <div>
              <label className="label">Question Prompt / Statement *</label>
              <textarea
                required
                value={form.text}
                onChange={e => setForm({ ...form, text: e.target.value })}
                className="input h-20 resize-none"
                placeholder="Enter question scenario or statement..."
              />
            </div>

            {form.type === 'MULTIPLE_CHOICE' && (
              <div className="space-y-2">
                <label className="label">Answer Options (4 Options)</label>
                {form.options.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="font-mono text-xs text-slate-400 w-5">{String.fromCharCode(65 + idx)}.</span>
                    <input
                      type="text"
                      required
                      value={opt}
                      onChange={e => {
                        const newOpts = [...form.options];
                        newOpts[idx] = e.target.value;
                        setForm({ ...form, options: newOpts });
                      }}
                      className="input flex-1"
                      placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                    />
                    <input
                      type="radio"
                      name="correctChoice"
                      checked={form.correctAnswer === opt && opt !== ''}
                      onChange={() => setForm({ ...form, correctAnswer: opt })}
                      title="Mark as correct answer"
                      className="w-4 h-4 text-emerald-600"
                    />
                  </div>
                ))}
              </div>
            )}

            {form.type === 'TRUE_FALSE' && (
              <div>
                <label className="label">Correct Answer</label>
                <select
                  value={form.correctAnswer}
                  onChange={e => setForm({ ...form, correctAnswer: e.target.value })}
                  className="select"
                >
                  <option value="">Select True or False</option>
                  <option value="True">True</option>
                  <option value="False">False</option>
                </select>
              </div>
            )}

            {form.type === 'SHORT_ANSWER' && (
              <div>
                <label className="label">Reference / Expected Answer *</label>
                <input
                  type="text"
                  required
                  value={form.correctAnswer}
                  onChange={e => setForm({ ...form, correctAnswer: e.target.value })}
                  className="input"
                  placeholder="Key concepts or exact solution..."
                />
              </div>
            )}

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="label">Points / Marks</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={form.marks}
                  onChange={e => setForm({ ...form, marks: Number(e.target.value) })}
                  className="input"
                />
              </div>
              <div className="col-span-2">
                <label className="label">Explanation (Optional)</label>
                <input
                  type="text"
                  value={form.explanation}
                  onChange={e => setForm({ ...form, explanation: e.target.value })}
                  className="input"
                  placeholder="Rationale displayed after grading..."
                />
              </div>
            </div>
          </div>
        </FormModal>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <ConfirmDialog
          isOpen={true}
          title="Delete Question Item?"
          message="Are you sure you want to remove this question? Active examinations referencing this question may be affected."
          confirmLabel="Delete Item"
          variant="danger"
          onConfirm={handleDelete}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
};

export default AdminQuestions;
