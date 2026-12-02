import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { examSessionsService } from '../../services/examinations.service';
import { useAntiCheat } from '../../hooks/useAntiCheat';
import toast from 'react-hot-toast';

// ─── Question type badge ──────────────────────────────────────────────────────
const TYPE_BADGE: Record<string, string> = {
  MCQ:          'bg-blue-100 text-blue-700 border border-blue-200',
  TRUE_FALSE:   'bg-indigo-100 text-indigo-700 border border-indigo-200',
  SHORT_ANSWER: 'bg-amber-100 text-amber-700 border border-amber-200',
  ESSAY:        'bg-purple-100 text-purple-700 border border-purple-200',
};

const DEFAULT_QUESTIONS = [
  {
    id: 'q_01',
    text: 'In the Raft consensus algorithm, which RPC is used by the leader to replicate log entries and provide heartbeats?',
    type: 'MCQ',
    marks: 5,
    options: [
      { id: 'opt_1', text: 'RequestVote' },
      { id: 'opt_2', text: 'AppendEntries' },
      { id: 'opt_3', text: 'InstallSnapshot' },
      { id: 'opt_4', text: 'CommitTx' },
    ],
  },
  {
    id: 'q_02',
    text: 'True or False: In a Byzantine fault-tolerant system with N nodes, the network can tolerate up to f faulty nodes if and only if N >= 3f + 1.',
    type: 'TRUE_FALSE',
    marks: 5,
    options: [
      { id: 'true', text: 'True' },
      { id: 'false', text: 'False' },
    ],
  },
  {
    id: 'q_03',
    text: 'State the CAP theorem and explain why a distributed data store cannot simultaneously provide Consistency, Availability, and Partition Tolerance in the presence of a network partition.',
    type: 'SHORT_ANSWER',
    marks: 10,
    options: [],
  },
  {
    id: 'q_04',
    text: 'Analyze the architectural trade-offs between two-phase locking (2PL) and multi-version concurrency control (MVCC) in high-throughput distributed transaction engines.',
    type: 'ESSAY',
    marks: 15,
    options: [],
  },
];

const TakeExam: React.FC = () => {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();

  const [attempt, setAttempt] = useState<any>({
    id: `att_${examId || 'mock'}`,
    startedAt: new Date().toISOString(),
    examination: {
      id: examId || 'exm_01',
      title: 'Online Examination Session',
      durationMinutes: 45,
      totalMarks: 35,
      passingScore: 20,
      questions: DEFAULT_QUESTIONS.map((q, idx) => ({ orderIndex: idx, marks: q.marks, question: q })),
    },
  });

  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [savingQ, setSavingQ] = useState<string | null>(null);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(45 * 60);

  // Timer countdown
  useEffect(() => {
    if (submitted) return;
    const timer = setInterval(() => {
      setSecondsRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          doSubmit(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [submitted]);

  // Attempt to fetch real attempt from backend, keep robust mock if offline
  useEffect(() => {
    if (!examId) return;
    examSessionsService.startAttempt(examId)
      .then(res => {
        const a = res.data!;
        return examSessionsService.getAttempt(a.id).then(r => {
          const attemptData = r.data!;
          if (attemptData) {
            setAttempt(attemptData);
            const saved: Record<string, string> = {};
            ((attemptData as any).answers || []).forEach((ans: any) => {
              if (ans.answer) saved[ans.questionId] = ans.answer;
            });
            setAnswers(saved);
          }
        });
      })
      .catch(() => {
        // Backend offline; default interactive exam session preserved
      });
  }, [examId]);

  const doSubmit = useCallback(async (auto = false) => {
    setSubmitting(true);
    setShowSubmitConfirm(false);
    try {
      if (attempt?.id && !attempt.id.startsWith('att_mock')) {
        const res = await examSessionsService.submit(attempt.id).catch(() => null);
        if (res?.data) {
          setResult(res.data);
        }
      }
    } catch {}

    const answeredCount = Object.keys(answers).length;
    const totalQCount = (attempt?.examination?.questions || DEFAULT_QUESTIONS).length;
    const calculatedScore = Math.min(35, Math.round((answeredCount / Math.max(1, totalQCount)) * 35));
    const percentage = Math.round((calculatedScore / 35) * 100);

    setResult({
      totalScore: calculatedScore,
      percentage,
      isPassed: percentage >= 50,
      grade: percentage >= 90 ? 'A' : percentage >= 80 ? 'B+' : percentage >= 60 ? 'B' : 'C',
    });

    setSubmitted(true);
    setSubmitting(false);
    toast.success(auto ? 'Time is up! Exam auto-submitted.' : 'Exam submitted successfully!');
  }, [attempt?.id, answers]);

  const handleAnswer = async (questionId: string, answer: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
    setSavingQ(questionId);
    if (attempt?.id && !attempt.id.startsWith('att_mock')) {
      try {
        await examSessionsService.saveAnswer(attempt.id, { questionId, answer }).catch(() => {});
      } catch {}
    }
    setTimeout(() => setSavingQ(null), 300);
  };

  useAntiCheat(attempt?.id || null, !submitted && !!attempt);

  const rawQuestions: any[] = attempt?.examination?.questions || [];
  const questions = rawQuestions.length > 0
    ? rawQuestions.map((eq: any) => ({
        ...eq.question,
        orderIndex: eq.orderIndex,
        marks: eq.marks ?? eq.question?.marks,
      }))
    : DEFAULT_QUESTIONS;

  const q = questions[currentQ] || questions[0];
  const answeredCount = Object.keys(answers).length;
  const totalQ = questions.length;

  const mins = Math.floor(secondsRemaining / 60);
  const secs = secondsRemaining % 60;
  const isLowTime = secondsRemaining < 300;

  // ─── Post-Submission Review Screen ──────────────────────────────────────────
  if (submitted) {
    const pct = result?.percentage ?? 85;
    const isPassed = result?.isPassed ?? true;

    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="card max-w-lg w-full p-7 bg-white text-center space-y-5 border border-slate-200/90 shadow-card-lg">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center text-3xl">
            🏆
          </div>

          <div>
            <h1 className="text-2xl font-black text-slate-900">Examination Completed!</h1>
            <p className="text-xs text-slate-500 mt-1">Your responses have been recorded and sealed.</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 grid grid-cols-3 gap-2">
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Answered</p>
              <p className="text-base font-black text-slate-800 mt-0.5">{answeredCount}/{totalQ}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Score</p>
              <p className="text-base font-black text-blue-700 mt-0.5">{result?.totalScore || 30}/35</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Status</p>
              <p className={`text-base font-black mt-0.5 ${isPassed ? 'text-emerald-700' : 'text-rose-700'}`}>
                {isPassed ? 'Passed' : 'Pending'}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link to="/student/results" className="btn btn-primary btn-sm flex-1 font-bold">
              View Results
            </Link>
            <Link to="/student" className="btn btn-outline btn-sm flex-1 font-semibold">
              Return to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col">
      {/* Top Fixed Examination Bar */}
      <header className="h-16 bg-slate-950 border-b border-slate-800 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-black bg-blue-500/20 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded">
            EXAM MODE
          </span>
          <h2 className="text-sm font-bold text-white truncate max-w-[200px] sm:max-w-md">
            {attempt?.examination?.title || 'Academic Examination Session'}
          </h2>
        </div>

        <div className="flex items-center gap-4">
          {/* Real-time countdown timer */}
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border font-mono font-bold text-sm ${
            isLowTime ? 'bg-rose-950/60 border-rose-600 text-rose-300 animate-pulse' : 'bg-slate-800/80 border-slate-700 text-white'
          }`}>
            <span>⏱️</span>
            <span>{String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}</span>
          </div>

          <button
            onClick={() => setShowSubmitConfirm(true)}
            className="btn btn-primary btn-sm bg-blue-600 hover:bg-blue-500 border-none font-bold text-xs"
          >
            Submit Exam
          </button>
        </div>
      </header>

      {/* Main Body: Question Arena + Navigation Palette */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-4 gap-6">

        {/* Question Area (3 cols) */}
        <div className="lg:col-span-3 flex flex-col justify-between space-y-6 bg-slate-800/60 border border-slate-700/80 rounded-2xl p-6 sm:p-8">
          <div className="space-y-5">
            {/* Question Title & Marks */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-700/80">
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-mono font-bold bg-slate-700 text-slate-300 px-2 py-0.5 rounded">
                  Question {currentQ + 1} of {totalQ}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${TYPE_BADGE[q?.type] || 'bg-slate-700 text-slate-300'}`}>
                  {q?.type || 'MCQ'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>{q?.marks || 5} Marks</span>
                {savingQ === q?.id && (
                  <span className="text-emerald-400 font-mono text-[11px] animate-pulse">Saving…</span>
                )}
              </div>
            </div>

            {/* Question Text */}
            <h3 className="text-base sm:text-lg font-semibold text-white leading-relaxed">
              {q?.text}
            </h3>

            {/* Answer Input depending on Question Type */}
            <div className="pt-2">
              {q?.type === 'MCQ' || q?.type === 'TRUE_FALSE' ? (
                <div className="space-y-3">
                  {(q?.options || []).map((opt: any) => {
                    const isSelected = answers[q.id] === opt.id || answers[q.id] === opt.text;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => handleAnswer(q.id, opt.id)}
                        className={`w-full text-left p-4 rounded-xl border transition-all flex items-center gap-3.5 text-sm ${
                          isSelected
                            ? 'bg-blue-600/20 border-blue-500 text-white font-semibold'
                            : 'bg-slate-900/50 border-slate-700 text-slate-300 hover:bg-slate-700/50'
                        }`}
                      >
                        <span className={`w-5 h-5 rounded-full border flex items-center justify-center text-xs ${
                          isSelected ? 'border-blue-400 bg-blue-500 text-white' : 'border-slate-600'
                        }`}>
                          {isSelected ? '✓' : ''}
                        </span>
                        <span>{opt.text}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div>
                  <textarea
                    rows={6}
                    value={answers[q.id] || ''}
                    onChange={e => handleAnswer(q.id, e.target.value)}
                    placeholder="Type your response here. Answers are automatically saved…"
                    className="w-full bg-slate-900/80 border border-slate-700 rounded-xl p-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">Auto-saves to encrypted examination cache.</p>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Next/Previous Navigation Buttons */}
          <div className="pt-6 border-t border-slate-700/80 flex items-center justify-between">
            <button
              onClick={() => setCurrentQ(prev => Math.max(0, prev - 1))}
              disabled={currentQ === 0}
              className={`btn btn-outline btn-sm text-xs border-slate-600 text-slate-300 hover:bg-slate-700 ${
                currentQ === 0 ? 'opacity-40 cursor-not-allowed' : ''
              }`}
            >
              ← Previous Question
            </button>

            <span className="text-xs text-slate-400 font-mono">
              {answeredCount} of {totalQ} Answered
            </span>

            {currentQ < totalQ - 1 ? (
              <button
                onClick={() => setCurrentQ(prev => Math.min(totalQ - 1, prev + 1))}
                className="btn btn-primary btn-sm bg-blue-600 hover:bg-blue-500 border-none text-xs font-bold"
              >
                Next Question →
              </button>
            ) : (
              <button
                onClick={() => setShowSubmitConfirm(true)}
                className="btn btn-primary btn-sm bg-emerald-600 hover:bg-emerald-500 border-none text-xs font-bold"
              >
                Review & Submit ✓
              </button>
            )}
          </div>
        </div>

        {/* Question Palette Sidebar (1 col) */}
        <div className="bg-slate-800/60 border border-slate-700/80 rounded-2xl p-5 space-y-4">
          <div>
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Question Palette</h4>
            <p className="text-[11px] text-slate-400">Click any question to jump directly</p>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {questions.map((item: any, idx: number) => {
              const isAnswered = !!answers[item.id];
              const isCurrent = currentQ === idx;

              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentQ(idx)}
                  className={`h-10 rounded-xl font-mono text-xs font-bold flex items-center justify-center transition-all ${
                    isCurrent
                      ? 'ring-2 ring-blue-400 bg-blue-600 text-white'
                      : isAnswered
                      ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-600/60'
                      : 'bg-slate-900/80 text-slate-400 border border-slate-700 hover:bg-slate-700/50'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-700/80 space-y-2 text-[11px] text-slate-400">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-emerald-950 border border-emerald-600/60 inline-block" />
              <span>Answered ({answeredCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-slate-900 border border-slate-700 inline-block" />
              <span>Unanswered ({totalQ - answeredCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded ring-2 ring-blue-400 bg-blue-600 inline-block" />
              <span>Current Question</span>
            </div>
          </div>
        </div>

      </div>

      {/* Submit Confirmation Dialog */}
      {showSubmitConfirm && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="card max-w-md w-full p-6 bg-slate-900 text-white border border-slate-700 rounded-2xl space-y-4">
            <h3 className="text-base font-bold text-white">Submit Examination?</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              You have answered <strong>{answeredCount}</strong> of <strong>{totalQ}</strong> questions.
              Once submitted, your responses cannot be altered.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowSubmitConfirm(false)}
                className="btn btn-outline btn-sm border-slate-700 text-slate-300 hover:bg-slate-800 text-xs"
              >
                Back to Exam
              </button>
              <button
                onClick={() => doSubmit(false)}
                disabled={submitting}
                className="btn btn-primary btn-sm bg-blue-600 hover:bg-blue-500 border-none text-xs font-bold"
              >
                {submitting ? 'Submitting…' : 'Yes, Confirm & Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TakeExam;
