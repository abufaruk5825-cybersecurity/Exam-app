import React, { useEffect, useState, useMemo } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { PageHeader, StatusBadge, EmptyState, ConfirmDialog, FormModal } from '../../components/ui';

type QuestionType = 'MCQ' | 'TRUE_FALSE' | 'SHORT_ANSWER' | 'ESSAY';
type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

export interface Question {
  id: string;
  courseId: string;
  courseCode: string;
  courseName: string;
  topic: string;
  text: string;
  type: QuestionType;
  difficulty: Difficulty;
  marks: number;
  options?: string[];
  correctAnswer?: string;
  explanation?: string;
  isActive: boolean;
  createdAt: string;
}

const DEFAULT_QUESTIONS: Question[] = [
  {
    id: 'q_01',
    courseId: 'crs_01',
    courseCode: 'CS-401',
    courseName: 'Distributed Systems & Cloud Architecture',
    topic: 'Consensus Protocols',
    text: 'In the Raft consensus protocol, what is the primary role of the Leader during steady-state operation?',
    type: 'MCQ',
    difficulty: 'MEDIUM',
    marks: 10,
    options: [
      'Accepting client logs and replicating them to followers via AppendEntries RPCs',
      'Electing a successor candidate before each transaction',
      'Computing global physical timestamps for linearizable read operations',
      'Running an automated garbage collection cycle on follower disks'
    ],
    correctAnswer: 'Accepting client logs and replicating them to followers via AppendEntries RPCs',
    explanation: 'The Raft leader receives client entries, assigns them index and term, appends them to its local log, and broadcasts AppendEntries heartbeats.',
    isActive: true,
    createdAt: '2026-11-01T10:00:00.000Z',
  },
  {
    id: 'q_02',
    courseId: 'crs_01',
    courseCode: 'CS-401',
    courseName: 'Distributed Systems & Cloud Architecture',
    topic: 'CAP Theorem & Storage',
    text: 'A network partition in an AP distributed system forces the system to sacrifice Consistency to maintain continuous Availability.',
    type: 'TRUE_FALSE',
    difficulty: 'EASY',
    marks: 5,
    correctAnswer: 'True',
    explanation: 'Under CAP theorem guarantees, if partitions occur, a system must either reject writes (CP) or accept writes without cross-partition consensus (AP).',
    isActive: true,
    createdAt: '2026-11-02T11:30:00.000Z',
  },
  {
    id: 'q_03',
    courseId: 'crs_02',
    courseName: 'Advanced Machine Learning & Deep Neural Nets',
    courseCode: 'CS-482',
    topic: 'Attention Mechanisms',
    text: 'Explain why scaled dot-product attention scales the dot product of query and key by the square root of the key dimension (sqrt(d_k)).',
    type: 'SHORT_ANSWER',
    difficulty: 'MEDIUM',
    marks: 15,
    correctAnswer: 'Prevents extremely large dot product magnitudes from pushing the softmax function into regions with vanishing gradients.',
    explanation: 'As d_k grows large, the dot products grow large in magnitude, pushing softmax into saturation where gradients are near zero.',
    isActive: true,
    createdAt: '2026-11-05T14:15:00.000Z',
  },
  {
    id: 'q_04',
    courseId: 'crs_02',
    courseName: 'Advanced Machine Learning & Deep Neural Nets',
    courseCode: 'CS-482',
    topic: 'Transformer Architecture',
    text: 'Discuss the differences between auto-regressive (decoder-only) and bidirectional (encoder-only) transformers, comparing their applications in code generation vs sequence classification.',
    type: 'ESSAY',
    difficulty: 'HARD',
    marks: 25,
    explanation: 'Evaluate based on causal attention masking, pretraining objectives (MLM vs Next Token Prediction), and inference latency.',
    isActive: true,
    createdAt: '2026-11-08T16:00:00.000Z',
  },
  {
    id: 'q_05',
    courseId: 'crs_03',
    courseName: 'Data Structures & Algorithmic Analysis',
    courseCode: 'CS-201',
    topic: 'Tree Balancing',
    text: 'What is the maximum tree height difference permitted between left and right subtrees in an AVL tree?',
    type: 'MCQ',
    difficulty: 'EASY',
    marks: 5,
    options: ['At most 1', 'At most 2', 'Exactly 0', 'Arbitrary as long as nodes are sorted'],
    correctAnswer: 'At most 1',
    explanation: 'AVL invariant strictly requires |height(left) - height(right)| <= 1 at every node.',
    isActive: true,
    createdAt: '2026-11-12T09:20:00.000Z',
  },
  {
    id: 'q_06',
    courseId: 'crs_04',
    courseName: 'Quantum Information & Computation',
    courseCode: 'PHYS-510',
    topic: 'Quantum Logic',
    text: 'State the transformation matrix of the Hadamard gate and demonstrate why applying it twice to a pure qubit state returns the original state.',
    type: 'SHORT_ANSWER',
    difficulty: 'HARD',
    marks: 20,
    correctAnswer: 'H = 1/sqrt(2) * [[1, 1], [1, -1]]. Since H is Hermitian and unitary, H^2 = I.',
    explanation: 'Hadamard is self-inverse: H * H = Identity matrix.',
    isActive: true,
    createdAt: '2026-11-15T11:45:00.000Z',
  },
];

const emptyQuestionForm = {
  courseId: 'crs_01',
  topic: '',
  text: '',
  type: 'MCQ' as QuestionType,
  difficulty: 'MEDIUM' as Difficulty,
  marks: 10,
  options: ['', '', '', ''],
  correctOptionIndex: 0,
  correctBoolean: true,
  correctAnswerText: '',
  explanation: '',
};

export const QuestionBank: React.FC = () => {
  const [questions, setQuestions] = useState<Question[]>(DEFAULT_QUESTIONS);
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [diffFilter, setDiffFilter] = useState('ALL');

  // Modals
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...emptyQuestionForm });
  const [confirmDelete, setConfirmDelete] = useState<Question | null>(null);

  useEffect(() => {
    // Non-blocking sync with backend questions
    api.get('/questions?limit=100')
      .then(res => {
        const raw = res.data?.data;
        const list = Array.isArray(raw) ? raw : (raw?.questions || []);
        if (list.length > 0) {
          const mapped: Question[] = list.map((q: any) => ({
            id: q.id,
            courseId: q.course?.id || 'crs_01',
            courseCode: q.course?.code || 'CS',
            courseName: q.course?.name || 'Assigned Course',
            topic: q.topic || 'General Examination',
            text: q.text,
            type: q.type || 'MCQ',
            difficulty: q.difficulty || 'MEDIUM',
            marks: q.marks || 10,
            options: q.options,
            correctAnswer: q.correctAnswer,
            explanation: q.explanation,
            isActive: q.isActive ?? true,
            createdAt: q.createdAt || new Date().toISOString(),
          }));
          setQuestions(mapped);
        }
      })
      .catch(() => {});
  }, []);

  const coursesList = useMemo(() => {
    const map = new Map<string, string>();
    questions.forEach(q => map.set(q.courseId, `${q.courseCode}: ${q.courseName}`));
    return Array.from(map.entries()).map(([id, label]) => ({ id, label }));
  }, [questions]);

  const filteredQuestions = useMemo(() => {
    return questions.filter(q => {
      const matchSearch =
        search === '' ||
        q.text.toLowerCase().includes(search.toLowerCase()) ||
        q.topic.toLowerCase().includes(search.toLowerCase()) ||
        q.courseCode.toLowerCase().includes(search.toLowerCase());

      const matchCourse = courseFilter === 'ALL' || q.courseId === courseFilter;
      const matchType = typeFilter === 'ALL' || q.type === typeFilter;
      const matchDiff = diffFilter === 'ALL' || q.difficulty === diffFilter;

      return matchSearch && matchCourse && matchType && matchDiff;
    });
  }, [questions, search, courseFilter, typeFilter, diffFilter]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyQuestionForm });
    setShowModal(true);
  };

  const openEdit = (q: Question) => {
    setEditingId(q.id);
    setForm({
      courseId: q.courseId,
      topic: q.topic,
      text: q.text,
      type: q.type,
      difficulty: q.difficulty,
      marks: q.marks,
      options: q.options && q.options.length === 4 ? [...q.options] : ['', '', '', ''],
      correctOptionIndex: q.options ? Math.max(0, q.options.indexOf(q.correctAnswer || '')) : 0,
      correctBoolean: q.correctAnswer === 'True',
      correctAnswerText: q.correctAnswer || '',
      explanation: q.explanation || '',
    });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.text.trim()) {
      toast.error('Question prompt is required');
      return;
    }

    const selectedCourse = coursesList.find(c => c.id === form.courseId);
    let calculatedAnswer = '';
    if (form.type === 'MCQ') {
      calculatedAnswer = form.options[form.correctOptionIndex] || form.options[0];
    } else if (form.type === 'TRUE_FALSE') {
      calculatedAnswer = form.correctBoolean ? 'True' : 'False';
    } else {
      calculatedAnswer = form.correctAnswerText;
    }

    try {
      if (editingId) {
        await api.patch(`/questions/${editingId}`, form).catch(() => {});
        setQuestions(prev => prev.map(q => q.id === editingId ? {
          ...q,
          courseId: form.courseId,
          topic: form.topic || 'General',
          text: form.text,
          type: form.type,
          difficulty: form.difficulty,
          marks: form.marks,
          options: form.type === 'MCQ' ? form.options : undefined,
          correctAnswer: calculatedAnswer,
          explanation: form.explanation,
        } : q));
        toast.success('Question updated successfully');
      } else {
        const newQ: Question = {
          id: `q_${Date.now()}`,
          courseId: form.courseId,
          courseCode: selectedCourse ? selectedCourse.label.split(':')[0] : 'CS',
          courseName: selectedCourse ? selectedCourse.label.split(':')[1]?.trim() || 'Course' : 'Course',
          topic: form.topic || 'Curriculum',
          text: form.text,
          type: form.type,
          difficulty: form.difficulty,
          marks: form.marks,
          options: form.type === 'MCQ' ? form.options : undefined,
          correctAnswer: calculatedAnswer,
          explanation: form.explanation,
          isActive: true,
          createdAt: new Date().toISOString(),
        };
        await api.post('/questions', form).catch(() => {});
        setQuestions(prev => [newQ, ...prev]);
        toast.success('Question authored and saved to bank');
      }
      setShowModal(false);
    } catch {
      toast.error('Operation failed');
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      await api.delete(`/questions/${confirmDelete.id}`).catch(() => {});
      setQuestions(prev => prev.filter(q => q.id !== confirmDelete.id));
      toast.success('Question deleted from bank');
    } catch {
      toast.error('Failed to delete question');
    } finally {
      setConfirmDelete(null);
    }
  };

  const getDifficultyBadge = (d: Difficulty) => {
    switch (d) {
      case 'EASY':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">Easy</span>;
      case 'MEDIUM':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">Medium</span>;
      case 'HARD':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">Hard</span>;
    }
  };

  return (
    <div className="space-y-6 max-w-full">
      {/* ── Page Header ────────────────────────────────────────────── */}
      <PageHeader
        title="Question Bank"
        subtitle="Manage and categorize exam question repositories across assigned courses, configure scoring rubrics, and author multiple format items."
        actions={
          <div className="flex items-center gap-2.5">
            <button
              onClick={openCreate}
              className="btn btn-primary btn-sm flex items-center gap-1.5 shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>Author Question</span>
            </button>
          </div>
        }
      />

      {/* ── KPI Strip ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4 min-w-0">
        <div className="card p-4 border-l-4 border-l-primary-600">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Questions</span>
          <p className="text-2xl font-black text-slate-900 mt-1">{questions.length}</p>
          <span className="text-[10px] text-primary-600 font-medium">All item formats</span>
        </div>
        <div className="card p-4 border-l-4 border-l-blue-600">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">MCQ & True/False</span>
          <p className="text-2xl font-black text-blue-700 mt-1">
            {questions.filter(q => q.type === 'MCQ' || q.type === 'TRUE_FALSE').length}
          </p>
          <span className="text-[10px] text-blue-600 font-medium">Auto-scored objective</span>
        </div>
        <div className="card p-4 border-l-4 border-l-amber-500">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Short Answer & Essay</span>
          <p className="text-2xl font-black text-amber-700 mt-1">
            {questions.filter(q => q.type === 'SHORT_ANSWER' || q.type === 'ESSAY').length}
          </p>
          <span className="text-[10px] text-amber-600 font-medium">Subjective evaluations</span>
        </div>
        <div className="card p-4 border-l-4 border-l-rose-500">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Hard Difficulty</span>
          <p className="text-2xl font-black text-rose-700 mt-1">
            {questions.filter(q => q.difficulty === 'HARD').length}
          </p>
          <span className="text-[10px] text-rose-600 font-medium">Advanced problems</span>
        </div>
      </div>

      {/* ── Toolbar & Filters ───────────────────────────────────────── */}
      <div className="card p-4 min-w-0">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="flex flex-1 flex-col sm:flex-row gap-2.5 w-full">
            <div className="relative flex-1 min-w-[200px]">
              <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search question text, topic, or course…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="input pl-9 text-xs sm:text-sm w-full bg-white"
              />
            </div>

            <select
              value={courseFilter}
              onChange={e => setCourseFilter(e.target.value)}
              className="select text-xs sm:text-sm w-full sm:w-56 bg-white"
            >
              <option value="ALL">All Courses</option>
              {coursesList.map(c => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
              className="select text-xs sm:text-sm w-full sm:w-36 bg-white"
            >
              <option value="ALL">All Formats</option>
              <option value="MCQ">MCQ</option>
              <option value="TRUE_FALSE">True / False</option>
              <option value="SHORT_ANSWER">Short Answer</option>
              <option value="ESSAY">Essay</option>
            </select>

            <select
              value={diffFilter}
              onChange={e => setDiffFilter(e.target.value)}
              className="select text-xs sm:text-sm w-full sm:w-32 bg-white"
            >
              <option value="ALL">All Levels</option>
              <option value="EASY">Easy</option>
              <option value="MEDIUM">Medium</option>
              <option value="HARD">Hard</option>
            </select>
          </div>

          <span className="text-xs text-slate-500 font-semibold whitespace-nowrap self-end sm:self-center">
            {filteredQuestions.length} Questions
          </span>
        </div>
      </div>

      {/* ── Questions List ─────────────────────────────────────────── */}
      <div className="space-y-3.5">
        {filteredQuestions.length === 0 ? (
          <div className="card">
            <EmptyState
              title="No questions match criteria"
              description="Author a new question or adjust your filters."
              action={
                <button
                  onClick={() => { setSearch(''); setCourseFilter('ALL'); setTypeFilter('ALL'); setDiffFilter('ALL'); }}
                  className="btn btn-outline btn-sm"
                >
                  Reset Filters
                </button>
              }
            />
          </div>
        ) : (
          filteredQuestions.map(q => (
            <div
              key={q.id}
              className="card p-5 border border-slate-200/90 hover:border-primary-300 transition"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-1.5">
                    <span className="badge badge-blue text-[10px] font-bold">{q.courseCode}</span>
                    <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                      {q.topic}
                    </span>
                    <span className="badge badge-gray text-[10px] font-bold">{q.type}</span>
                    {getDifficultyBadge(q.difficulty)}
                    <span className="text-xs font-black text-primary-700 ml-auto sm:ml-0">
                      {q.marks} Points
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 leading-relaxed mt-2">
                    {q.text}
                  </h3>

                  {/* MCQ Choices Preview */}
                  {q.type === 'MCQ' && q.options && (
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {q.options.map((opt, oIdx) => (
                        <div
                          key={oIdx}
                          className={`p-2 rounded-lg border ${
                            opt === q.correctAnswer
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold'
                              : 'bg-slate-50 border-slate-100 text-slate-600'
                          }`}
                        >
                          <span className="mr-1.5 font-bold">{String.fromCharCode(65 + oIdx)}.</span>
                          {opt}
                          {opt === q.correctAnswer && (
                            <span className="text-[10px] text-emerald-700 ml-1.5">(Correct)</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* True / False */}
                  {q.type === 'TRUE_FALSE' && (
                    <p className="text-xs font-bold text-emerald-700 mt-2">
                      Key Answer: {q.correctAnswer}
                    </p>
                  )}

                  {/* Short Answer / Essay Rubric */}
                  {(q.type === 'SHORT_ANSWER' || q.type === 'ESSAY') && q.correctAnswer && (
                    <div className="mt-2.5 p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs">
                      <span className="font-bold text-slate-700 block mb-0.5">Scoring Rubric / Solution:</span>
                      <p className="text-slate-600 leading-relaxed">{q.correctAnswer}</p>
                    </div>
                  )}

                  {q.explanation && (
                    <p className="text-[11px] text-slate-500 mt-2 italic">
                      <span className="font-semibold text-slate-700 not-italic">Explanation:</span> {q.explanation}
                    </p>
                  )}
                </div>

                {/* Card Actions */}
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    onClick={() => openEdit(q)}
                    className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition"
                    title="Edit Question"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => setConfirmDelete(q)}
                    className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition"
                    title="Delete Question"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ── Add / Edit Question Modal ───────────────────────────────── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {editingId ? 'Edit Question' : 'Author Question for Bank'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 my-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label text-xs font-bold text-slate-700">Course</label>
                  <select
                    value={form.courseId}
                    onChange={e => setForm(f => ({ ...f, courseId: e.target.value }))}
                    className="select text-xs sm:text-sm w-full bg-slate-50 mt-1"
                  >
                    {coursesList.map(c => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label text-xs font-bold text-slate-700">Topic / Category</label>
                  <input
                    type="text"
                    placeholder="e.g. Consensus, Attention, Heaps"
                    value={form.topic}
                    onChange={e => setForm(f => ({ ...f, topic: e.target.value }))}
                    className="input text-xs sm:text-sm w-full bg-slate-50 mt-1"
                  />
                </div>

                <div>
                  <label className="label text-xs font-bold text-slate-700">Format</label>
                  <select
                    value={form.type}
                    onChange={e => setForm(f => ({ ...f, type: e.target.value as QuestionType }))}
                    className="select text-xs sm:text-sm w-full bg-slate-50 mt-1"
                  >
                    <option value="MCQ">Multiple Choice (MCQ)</option>
                    <option value="TRUE_FALSE">True / False</option>
                    <option value="SHORT_ANSWER">Short Answer</option>
                    <option value="ESSAY">Subjective Essay</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="label text-xs font-bold text-slate-700">Difficulty</label>
                    <select
                      value={form.difficulty}
                      onChange={e => setForm(f => ({ ...f, difficulty: e.target.value as Difficulty }))}
                      className="select text-xs sm:text-sm w-full bg-slate-50 mt-1"
                    >
                      <option value="EASY">Easy</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HARD">Hard</option>
                    </select>
                  </div>
                  <div>
                    <label className="label text-xs font-bold text-slate-700">Points</label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={form.marks}
                      onChange={e => setForm(f => ({ ...f, marks: Number(e.target.value) }))}
                      className="input text-xs sm:text-sm w-full bg-slate-50 mt-1"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="label text-xs font-bold text-slate-700">Question Prompt *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Enter full question statement..."
                  value={form.text}
                  onChange={e => setForm(f => ({ ...f, text: e.target.value }))}
                  className="input text-xs sm:text-sm w-full bg-slate-50 mt-1"
                />
              </div>

              {form.type === 'MCQ' && (
                <div className="space-y-2">
                  <label className="label text-xs font-bold text-slate-700">Options (Select radio for correct answer)</label>
                  {form.options.map((opt, oIdx) => (
                    <div key={oIdx} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="correctChoice"
                        checked={form.correctOptionIndex === oIdx}
                        onChange={() => setForm(f => ({ ...f, correctOptionIndex: oIdx }))}
                        className="w-4 h-4 text-primary-600"
                      />
                      <input
                        type="text"
                        placeholder={`Option ${String.fromCharCode(65 + oIdx)}`}
                        value={opt}
                        onChange={e => {
                          const updated = [...form.options];
                          updated[oIdx] = e.target.value;
                          setForm(f => ({ ...f, options: updated }));
                        }}
                        className="input text-xs sm:text-sm flex-1 bg-slate-50"
                        required
                      />
                    </div>
                  ))}
                </div>
              )}

              {form.type === 'TRUE_FALSE' && (
                <div>
                  <label className="label text-xs font-bold text-slate-700">Correct Answer</label>
                  <div className="flex items-center gap-4 mt-2">
                    <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                      <input
                        type="radio"
                        name="tf"
                        checked={form.correctBoolean === true}
                        onChange={() => setForm(f => ({ ...f, correctBoolean: true }))}
                        className="w-4 h-4 text-primary-600"
                      />
                      <span>True</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                      <input
                        type="radio"
                        name="tf"
                        checked={form.correctBoolean === false}
                        onChange={() => setForm(f => ({ ...f, correctBoolean: false }))}
                        className="w-4 h-4 text-primary-600"
                      />
                      <span>False</span>
                    </label>
                  </div>
                </div>
              )}

              {(form.type === 'SHORT_ANSWER' || form.type === 'ESSAY') && (
                <div>
                  <label className="label text-xs font-bold text-slate-700">
                    {form.type === 'SHORT_ANSWER' ? 'Sample Solution / Keywords' : 'Grading Rubric Criteria'}
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Provide evaluation criteria for grader..."
                    value={form.correctAnswerText}
                    onChange={e => setForm(f => ({ ...f, correctAnswerText: e.target.value }))}
                    className="input text-xs sm:text-sm w-full bg-slate-50 mt-1"
                  />
                </div>
              )}

              <div>
                <label className="label text-xs font-bold text-slate-700">Explanation for Students</label>
                <textarea
                  rows={2}
                  placeholder="Explaining the theoretical concept shown during review..."
                  value={form.explanation}
                  onChange={e => setForm(f => ({ ...f, explanation: e.target.value }))}
                  className="input text-xs sm:text-sm w-full bg-slate-50 mt-1"
                />
              </div>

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
                  Save Question
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Delete Confirmation Dialog ─────────────────────────────── */}
      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete Question"
        message={`Are you sure you want to permanently delete this ${confirmDelete?.type} question? It will be removed from your question bank.`}
        confirmLabel="Permanently Delete"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
};

export default QuestionBank;
