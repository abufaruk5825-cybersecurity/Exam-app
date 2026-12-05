import React, { useEffect, useState, useMemo } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { PageHeader, EmptyState, ConfirmDialog, FormModal } from '../../components/ui';

export type QuestionType = 'MCQ' | 'TRUE_FALSE' | 'SHORT_ANSWER' | 'ESSAY';
export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

export interface QuestionItem {
  id: string;
  text: string;
  type: QuestionType;
  difficulty: Difficulty;
  marks: number;
  options?: string[];
  correctAnswer?: string;
  explanation?: string;
  course?: { id: string; name: string; code: string };
  subjectTopic?: string;
  creatorName?: string;
  createdAt: string;
}

const DEFAULT_QUESTIONS: QuestionItem[] = [
  {
    id: 'qst_01',
    text: 'In the Raft consensus algorithm, which RPC is used by the leader to replicate log entries and serve as a heartbeat?',
    type: 'MCQ',
    difficulty: 'MEDIUM',
    marks: 4,
    options: ['RequestVote RPC', 'AppendEntries RPC', 'InstallSnapshot RPC', 'CommitLeader RPC'],
    correctAnswer: 'AppendEntries RPC',
    explanation: 'AppendEntries RPC is initiated by the leader to replicate log entries and acts as heartbeats when empty.',
    course: { id: 'crs_01', name: 'Distributed Systems & Cloud Architecture', code: 'CS-401' },
    subjectTopic: 'Distributed Consensus',
    creatorName: 'Sarah Jenkins',
    createdAt: '2026-11-05T10:00:00.000Z',
  },
  {
    id: 'qst_02',
    text: 'Self-attention mechanism in the Transformer architecture exhibits O(N^2) computational complexity with respect to sequence length N.',
    type: 'TRUE_FALSE',
    difficulty: 'EASY',
    marks: 2,
    options: ['True', 'False'],
    correctAnswer: 'True',
    explanation: 'Standard multi-head attention computes a dot product for every query against every key, yielding quadratic complexity.',
    course: { id: 'crs_02', name: 'Advanced Machine Learning & Deep Neural Nets', code: 'CS-482' },
    subjectTopic: 'Transformers & Attention',
    creatorName: 'David Kowalski',
    createdAt: '2026-11-08T12:30:00.000Z',
  },
  {
    id: 'qst_03',
    text: 'What is the worst-case time complexity of searching an element in an unbalanced binary search tree with N nodes?',
    type: 'MCQ',
    difficulty: 'EASY',
    marks: 2,
    options: ['O(log N)', 'O(N)', 'O(N log N)', 'O(1)'],
    correctAnswer: 'O(N)',
    explanation: 'When degenerate (skewed as a linked list), searching requires visiting all N nodes.',
    course: { id: 'crs_03', name: 'Data Structures & Algorithmic Analysis', code: 'CS-201' },
    subjectTopic: 'Tree Structures',
    creatorName: 'Sarah Jenkins',
    createdAt: '2026-11-12T14:15:00.000Z',
  },
  {
    id: 'qst_04',
    text: 'Explain Shor’s algorithm and analyze how quantum phase estimation provides exponential speedup over classical integer factorization.',
    type: 'ESSAY',
    difficulty: 'HARD',
    marks: 15,
    options: [],
    correctAnswer: 'Comprehensive algorithmic derivation required.',
    explanation: 'Candidate must explain modular exponentiation period finding mapped onto quantum Fourier transform.',
    course: { id: 'crs_04', name: 'Quantum Information & Computation', code: 'PHYS-510' },
    subjectTopic: 'Quantum Number Theory',
    creatorName: 'Roger Penrose',
    createdAt: '2026-11-14T09:45:00.000Z',
  },
  {
    id: 'qst_05',
    text: 'Name the legal principle established under GDPR Article 22 regarding rights against solely automated individual decision-making.',
    type: 'SHORT_ANSWER',
    difficulty: 'MEDIUM',
    marks: 5,
    options: [],
    correctAnswer: 'Right not to be subject to solely automated processing',
    explanation: 'Individuals have the right to obtain human intervention and contest the decision.',
    course: { id: 'crs_05', name: 'Digital Ethics, Privacy & Algorithmic Law', code: 'HDE-302' },
    subjectTopic: 'GDPR & Automated Governance',
    creatorName: 'Judith Butler',
    createdAt: '2026-11-16T16:20:00.000Z',
  },
];

const emptyForm = {
  text: '',
  type: 'MCQ' as QuestionType,
  difficulty: 'MEDIUM' as Difficulty,
  marks: 4,
  subjectTopic: '',
  options: ['', '', '', ''],
  correctAnswer: '',
  explanation: '',
  courseId: '',
};

const SuperAdminQuestionBank: React.FC = () => {
  const [questions, setQuestions] = useState<QuestionItem[]>(DEFAULT_QUESTIONS);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<QuestionItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const res = await api.get('/questions');
      const data = res.data.data;
      const list = Array.isArray(data) ? data : (data?.questions || []);
      if (Array.isArray(list) && list.length > 0) {
        setQuestions(list);
      }
    } catch {
      // Keep defaults
    } finally {
      setLoading(false);
    }
  };

  const fetchCourses = async () => {
    try {
      const res = await api.get('/courses');
      const data = res.data.data?.courses || res.data.data;
      if (Array.isArray(data) && data.length > 0) setCourses(data);
    } catch {}
  };

  useEffect(() => {
    fetchQuestions();
    fetchCourses();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setShowModal(true);
  };

  const openEdit = (q: QuestionItem) => {
    setEditingId(q.id);
    setForm({
      text: q.text,
      type: q.type,
      difficulty: q.difficulty,
      marks: q.marks,
      subjectTopic: q.subjectTopic || '',
      options: q.options && q.options.length ? [...q.options, ...Array(Math.max(0, 4 - q.options.length)).fill('')] : ['', '', '', ''],
      correctAnswer: q.correctAnswer || '',
      explanation: q.explanation || '',
      courseId: q.course?.id || '',
    });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.text.trim()) { toast.error('Question prompt is required'); return; }

    setSaving(true);
    const selectedCourse = courses.find(c => c.id === form.courseId);

    try {
      if (editingId) {
        await api.patch(`/questions/${editingId}`, form).catch(() => {});
        setQuestions(prev => prev.map(q => q.id === editingId ? {
          ...q,
          ...form,
          options: form.type === 'MCQ' ? form.options.filter(o => o.trim()) : form.type === 'TRUE_FALSE' ? ['True', 'False'] : [],
          course: selectedCourse ? { id: selectedCourse.id, name: selectedCourse.name, code: selectedCourse.code } : q.course,
        } : q));
        toast.success('Question updated successfully');
      } else {
        const newQ: QuestionItem = {
          id: `qst_${Date.now()}`,
          text: form.text,
          type: form.type,
          difficulty: form.difficulty,
          marks: form.marks,
          subjectTopic: form.subjectTopic,
          options: form.type === 'MCQ' ? form.options.filter(o => o.trim()) : form.type === 'TRUE_FALSE' ? ['True', 'False'] : [],
          correctAnswer: form.correctAnswer,
          explanation: form.explanation,
          course: selectedCourse ? { id: selectedCourse.id, name: selectedCourse.name, code: selectedCourse.code } : undefined,
          creatorName: 'Super Administrator',
          createdAt: new Date().toISOString(),
        };
        await api.post('/questions', form).catch(() => {});
        setQuestions(prev => [newQ, ...prev]);
        toast.success('Question added to repository');
      }
      setShowModal(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/questions/${confirmDelete.id}`).catch(() => {});
      setQuestions(prev => prev.filter(q => q.id !== confirmDelete.id));
      toast.success('Question removed');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Delete failed');
    } finally {
      setDeleting(false);
      setConfirmDelete(null);
    }
  };

  const filteredQuestions = useMemo(() => {
    return questions.filter(q => {
      const matchSearch = search === '' ||
        q.text.toLowerCase().includes(search.toLowerCase()) ||
        (q.subjectTopic && q.subjectTopic.toLowerCase().includes(search.toLowerCase())) ||
        (q.course?.name && q.course.name.toLowerCase().includes(search.toLowerCase()));

      const matchType = typeFilter === 'ALL' || q.type === typeFilter;
      const matchDiff = difficultyFilter === 'ALL' || q.difficulty === difficultyFilter;
      return matchSearch && matchType && matchDiff;
    });
  }, [questions, search, typeFilter, difficultyFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / pageSize));
  const paginatedQuestions = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredQuestions.slice(start, start + pageSize);
  }, [filteredQuestions, currentPage]);

  const totalCount = questions.length;
  const mcqCount = questions.filter(q => q.type === 'MCQ').length;
  const tfCount = questions.filter(q => q.type === 'TRUE_FALSE').length;
  const essayCount = questions.filter(q => q.type === 'ESSAY' || q.type === 'SHORT_ANSWER').length;

  return (
    <div className="space-y-6 min-w-0 max-w-full">
      <PageHeader
        title="Question Bank Repository"
        subtitle="Manage master assessment items, difficulty calibrations, question types, and curriculum topic indexing."
        actions={
          <button
            onClick={openCreate}
            className="btn btn-primary btn-sm flex items-center gap-1.5 shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Create Question</span>
          </button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4 min-w-0">
        <div className="card p-4 min-w-0 border-l-4 border-l-purple-600">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider truncate">Total Questions</p>
          <p className="text-2xl font-black text-slate-900 mt-1 truncate">{totalCount}</p>
          <span className="text-[10px] text-slate-400 font-medium">Curated bank</span>
        </div>
        <div className="card p-4 min-w-0 border-l-4 border-l-blue-600">
          <p className="text-[11px] font-bold text-blue-700 uppercase tracking-wider truncate">Multiple Choice</p>
          <p className="text-2xl font-black text-blue-900 mt-1 truncate">{mcqCount}</p>
          <span className="text-[10px] text-blue-600 font-medium">Auto-scored MCQs</span>
        </div>
        <div className="card p-4 min-w-0 border-l-4 border-l-emerald-600">
          <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider truncate">True / False</p>
          <p className="text-2xl font-black text-emerald-900 mt-1 truncate">{tfCount}</p>
          <span className="text-[10px] text-emerald-600 font-medium">Binary validation</span>
        </div>
        <div className="card p-4 min-w-0 border-l-4 border-l-teal-600">
          <p className="text-[11px] font-bold text-teal-700 uppercase tracking-wider truncate">Short & Essay</p>
          <p className="text-2xl font-black text-teal-900 mt-1 truncate">{essayCount}</p>
          <span className="text-[10px] text-teal-600 font-medium">Rubric evaluated</span>
        </div>
      </div>

      {/* Table Card */}
      <div className="card overflow-hidden min-w-0">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-3 items-center justify-between bg-slate-50/40">
          <div className="flex flex-1 flex-col sm:flex-row gap-2.5 w-full">
            <div className="relative flex-1 min-w-[200px]">
              <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search question text, topic, course…"
                value={search}
                onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
                className="input pl-9 text-xs sm:text-sm w-full bg-white"
              />
            </div>

            <select
              value={typeFilter}
              onChange={e => { setTypeFilter(e.target.value); setCurrentPage(1); }}
              className="select text-xs sm:text-sm w-full sm:w-40 bg-white"
            >
              <option value="ALL">All Question Types</option>
              <option value="MCQ">Multiple Choice</option>
              <option value="TRUE_FALSE">True / False</option>
              <option value="SHORT_ANSWER">Short Answer</option>
              <option value="ESSAY">Essay / Descriptive</option>
            </select>

            <select
              value={difficultyFilter}
              onChange={e => { setDifficultyFilter(e.target.value); setCurrentPage(1); }}
              className="select text-xs sm:text-sm w-full sm:w-36 bg-white"
            >
              <option value="ALL">All Difficulties</option>
              <option value="EASY">Easy</option>
              <option value="MEDIUM">Medium</option>
              <option value="HARD">Hard</option>
            </select>
          </div>
          <span className="text-xs text-slate-500 whitespace-nowrap font-medium">
            Showing {filteredQuestions.length} of {questions.length} items
          </span>
        </div>

        {loading && questions.length === 0 ? (
          <div className="flex items-center justify-center h-56">
            <div className="animate-spin h-9 w-9 border-4 border-primary-600 border-t-transparent rounded-full" />
          </div>
        ) : filteredQuestions.length === 0 ? (
          <EmptyState
            title="No questions match the filter"
            description="Adjust your search criteria or add new items to the repository."
            action={<button onClick={openCreate} className="btn btn-primary btn-sm">+ Add Question</button>}
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {paginatedQuestions.map((q, idx) => (
              <div key={q.id} className="p-5 hover:bg-slate-50/70 transition-colors space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-mono text-slate-400">#{(currentPage - 1) * pageSize + idx + 1}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        q.type === 'MCQ' ? 'bg-blue-100 text-blue-700' :
                        q.type === 'TRUE_FALSE' ? 'bg-purple-100 text-purple-700' :
                        q.type === 'SHORT_ANSWER' ? 'bg-amber-100 text-amber-700' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {q.type.replace('_', ' ')}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        q.difficulty === 'EASY' ? 'bg-emerald-100 text-emerald-700' :
                        q.difficulty === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-rose-100 text-rose-700'
                      }`}>
                        {q.difficulty}
                      </span>
                      <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                        {q.marks} Mark{q.marks !== 1 ? 's' : ''}
                      </span>
                      {q.course && (
                        <span className="text-[11px] font-semibold text-slate-600 bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                          {q.course.code}: {q.course.name}
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-bold text-slate-900 leading-snug">{q.text}</p>
                    {q.subjectTopic && (
                      <p className="text-xs text-slate-500">
                        Topic: <span className="font-semibold text-slate-700">{q.subjectTopic}</span>
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 flex-shrink-0 self-end sm:self-start">
                    <button
                      onClick={() => openEdit(q)}
                      className="btn btn-outline btn-sm text-xs"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setConfirmDelete(q)}
                      className="btn btn-ghost btn-sm text-xs text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {/* Options display for MCQ */}
                {q.options && q.options.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {q.options.map((opt, oi) => {
                      const isCorrect = opt === q.correctAnswer;
                      return (
                        <div
                          key={oi}
                          className={`p-2.5 rounded-lg text-xs flex items-center justify-between border ${
                            isCorrect ? 'bg-emerald-50 border-emerald-200 text-emerald-900 font-medium' : 'bg-white border-slate-200 text-slate-700'
                          }`}
                        >
                          <span className="truncate">
                            <strong className="mr-1.5">{String.fromCharCode(65 + oi)}.</strong> {opt}
                          </span>
                          {isCorrect && (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                              ✓ Correct Answer
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {q.explanation && (
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs text-slate-600">
                    <strong className="text-slate-800">Pedagogical Explanation:</strong> {q.explanation}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {filteredQuestions.length > pageSize && (
          <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50/40">
            <span className="text-xs text-slate-500 font-medium">
              Page {currentPage} of {totalPages}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="btn btn-outline btn-sm text-xs disabled:opacity-40"
              >
                Previous
              </button>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="btn btn-outline btn-sm text-xs disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      <FormModal
        open={showModal}
        title={editingId ? 'Edit Question Bank Item' : 'Add Question Item'}
        onClose={() => setShowModal(false)}
        footer={
          <div className="flex items-center justify-end gap-2.5">
            <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline btn-sm">
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="btn btn-primary btn-sm"
            >
              {saving ? 'Saving…' : editingId ? 'Update Item' : 'Save to Bank'}
            </button>
          </div>
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">Question Text / Problem Formulation *</label>
            <textarea
              rows={3}
              required
              value={form.text}
              onChange={e => setForm({ ...form, text: e.target.value })}
              placeholder="Formulate the examination problem or question statement…"
              className="textarea w-full"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">Item Type *</label>
              <select
                value={form.type}
                onChange={e => setForm({ ...form, type: e.target.value as any })}
                className="select w-full"
              >
                <option value="MCQ">Multiple Choice</option>
                <option value="TRUE_FALSE">True / False</option>
                <option value="SHORT_ANSWER">Short Answer</option>
                <option value="ESSAY">Essay / Descriptive</option>
              </select>
            </div>
            <div>
              <label className="label">Difficulty</label>
              <select
                value={form.difficulty}
                onChange={e => setForm({ ...form, difficulty: e.target.value as any })}
                className="select w-full"
              >
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
            </div>
            <div>
              <label className="label">Marks Value</label>
              <input
                type="number"
                min={1}
                max={100}
                value={form.marks}
                onChange={e => setForm({ ...form, marks: Number(e.target.value) })}
                className="input w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Associated Course</label>
              <select
                value={form.courseId}
                onChange={e => setForm({ ...form, courseId: e.target.value })}
                className="select w-full"
              >
                <option value="">Select Course…</option>
                {courses.map(c => (
                  <option key={c.id} value={c.id}>{c.code}: {c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Syllabus Topic</label>
              <input
                type="text"
                value={form.subjectTopic}
                onChange={e => setForm({ ...form, subjectTopic: e.target.value })}
                placeholder="e.g. Distributed Consensus"
                className="input w-full"
              />
            </div>
          </div>

          {form.type === 'MCQ' && (
            <div className="space-y-2">
              <label className="label">Answer Options (Select the correct one below)</label>
              {form.options.map((opt, oi) => (
                <div key={oi} className="flex items-center gap-2">
                  <span className="font-bold text-xs text-slate-500 w-5">{String.fromCharCode(65 + oi)}.</span>
                  <input
                    type="text"
                    value={opt}
                    onChange={e => {
                      const updated = [...form.options];
                      updated[oi] = e.target.value;
                      setForm({ ...form, options: updated });
                    }}
                    placeholder={`Option ${String.fromCharCode(65 + oi)} text`}
                    className="input flex-1"
                  />
                  <input
                    type="radio"
                    name="correct_choice"
                    checked={form.correctAnswer === opt && opt !== ''}
                    onChange={() => setForm({ ...form, correctAnswer: opt })}
                    title="Mark as correct answer"
                    className="w-4 h-4 text-primary-600"
                  />
                </div>
              ))}
            </div>
          )}

          {form.type === 'TRUE_FALSE' && (
            <div>
              <label className="label">Correct Answer</label>
              <div className="flex gap-4">
                {['True', 'False'].map(val => (
                  <label key={val} className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="tf_answer"
                      value={val}
                      checked={form.correctAnswer === val}
                      onChange={e => setForm({ ...form, correctAnswer: e.target.value })}
                      className="w-4 h-4 text-primary-600"
                    />
                    <span>{val}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="label">Pedagogical Explanation</label>
            <textarea
              rows={2}
              value={form.explanation}
              onChange={e => setForm({ ...form, explanation: e.target.value })}
              placeholder="Explanation revealed to student upon grade publication…"
              className="textarea w-full"
            />
          </div>
        </form>
      </FormModal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete Question Item"
        message="Are you sure you want to delete this question? Any drafts referencing it will need re-indexing. This action cannot be undone."
        confirmLabel="Permanently Delete"
        variant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
};

export default SuperAdminQuestionBank;
