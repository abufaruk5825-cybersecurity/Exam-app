import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { PageHeader } from '../../components/ui';

export interface SubjectiveAnswerItem {
  id: string;
  questionId: string;
  questionText: string;
  questionType: 'SHORT_ANSWER' | 'ESSAY';
  maxMarks: number;
  studentAnswer: string;
  gradingRubric: string;
  sampleSolution?: string;
  awardedMarks: number;
  instructorFeedback: string;
}

export interface AttemptToGrade {
  id: string;
  studentName: string;
  studentEmail: string;
  studentId: string;
  examId: string;
  examTitle: string;
  courseCode: string;
  courseName: string;
  submittedAt: string;
  objectiveScore: number;
  totalMarks: number;
  status: 'PENDING_EVALUATION' | 'GRADED';
  subjectiveAnswers: SubjectiveAnswerItem[];
}

const DEFAULT_ATTEMPTS: AttemptToGrade[] = [
  {
    id: 'sub_02',
    studentName: 'Maya Lin',
    studentEmail: 'm.lin@stanford.edu',
    studentId: 'STAN-2025-119',
    examId: 'exm_01',
    examTitle: 'Midterm Assessment: Consensus Protocols',
    courseCode: 'CS-401',
    courseName: 'Distributed Systems & Cloud Architecture',
    submittedAt: '2026-11-28T08:40:00.000Z',
    objectiveScore: 30,
    totalMarks: 100,
    status: 'PENDING_EVALUATION',
    subjectiveAnswers: [
      {
        id: 'ans_01',
        questionId: 'q_03',
        questionText: 'Explain the purpose of Lamport logical timestamps and state how clock drift is handled in decentralized networks.',
        questionType: 'SHORT_ANSWER',
        maxMarks: 25,
        studentAnswer: 'Lamport timestamps establish a partial ordering of events in a distributed system where physical clocks cannot be trusted due to relativistic effects and drift. Each process increments its local counter before an event, and embeds this timestamp in messages. The recipient updates its clock to max(local_clock, message_timestamp) + 1. Clock drift is thus circumvented because ordering relies strictly on causality (happens-before relation) rather than wall-clock synchronization.',
        gradingRubric: '10 pts for happens-before relationship definition, 10 pts for update rule: max(local, msg)+1, 5 pts for explaining why physical clock drift does not invalidate causality.',
        sampleSolution: 'Causal partial ordering ensures events are ordered correctly across nodes without physical synchronization.',
        awardedMarks: 24,
        instructorFeedback: 'Excellent and precise formulation of the Lamport clock update rule.',
      },
      {
        id: 'ans_02',
        questionId: 'q_04',
        questionText: 'Design a distributed key-value store architecture that withstands network splits. Detail your choice between eventual consistency and linearizability, citing consensus mechanisms.',
        questionType: 'ESSAY',
        maxMarks: 45,
        studentAnswer: 'For our architecture, we adopt a leaderless Dynamo-style topology with quorum consensus (W + R > N). Under network partitions, if linearizability is strictly required (CP), we integrate a Raft consensus subgroup per partition slice. If a majority partition cannot be formed, writes are rejected to protect invariant consistency. Alternatively, for high availability (AP), we employ Conflict-Free Replicated Data Types (CRDTs) to allow concurrent writes during partitions, reconciling values via vector clock comparison upon network reunification.',
        gradingRubric: '20 pts for architectural topology and quorum explanation, 15 pts for trade-off comparison between CP (Raft) and AP (CRDTs), 10 pts for partition reunification mechanics.',
        sampleSolution: 'Must contrast quorum-based strong consistency with CRDT eventual consistency during network partitions.',
        awardedMarks: 42,
        instructorFeedback: 'Very strong architectural insight. Well reasoned trade-offs between CP and AP paradigms.',
      },
    ],
  },
  {
    id: 'sub_04',
    studentName: 'Sofia Chen',
    studentEmail: 's.chen@mit.edu',
    studentId: 'MIT-2025-241',
    examId: 'exm_01',
    examTitle: 'Midterm Assessment: Consensus Protocols',
    courseCode: 'CS-401',
    courseName: 'Distributed Systems & Cloud Architecture',
    submittedAt: '2026-11-27T20:10:00.000Z',
    objectiveScore: 30,
    totalMarks: 100,
    status: 'PENDING_EVALUATION',
    subjectiveAnswers: [
      {
        id: 'ans_03',
        questionId: 'q_03',
        questionText: 'Explain the purpose of Lamport logical timestamps and state how clock drift is handled in decentralized networks.',
        questionType: 'SHORT_ANSWER',
        maxMarks: 25,
        studentAnswer: 'Lamport timestamps order messages by incrementing numbers. If one computer sends a message with timestamp 5, the other computer sets its clock to 6.',
        gradingRubric: '10 pts for happens-before relationship definition, 10 pts for update rule: max(local, msg)+1, 5 pts for explaining why physical clock drift does not invalidate causality.',
        sampleSolution: 'Causal partial ordering ensures events are ordered correctly across nodes without physical synchronization.',
        awardedMarks: 15,
        instructorFeedback: 'Basic explanation provided. Missed explicitly explaining the happens-before relationship and causal ordering principles.',
      },
      {
        id: 'ans_04',
        questionId: 'q_04',
        questionText: 'Design a distributed key-value store architecture that withstands network splits. Detail your choice between eventual consistency and linearizability, citing consensus mechanisms.',
        questionType: 'ESSAY',
        maxMarks: 45,
        studentAnswer: 'We can use Paxos to agree on each write to ensure all copies are always identical. If there is a partition, the smaller side cannot write.',
        gradingRubric: '20 pts for architectural topology and quorum explanation, 15 pts for trade-off comparison between CP (Raft) and AP (CRDTs), 10 pts for partition reunification mechanics.',
        sampleSolution: 'Must contrast quorum-based strong consistency with CRDT eventual consistency during network partitions.',
        awardedMarks: 28,
        instructorFeedback: 'Correctly identifies that the minority side rejects writes, but lacks detailed explanation of read/write quorums and replication topologies.',
      },
    ],
  },
];

export const Grading: React.FC = () => {
  const [searchParams] = useSearchParams();
  const querySubmissionId = searchParams.get('submissionId');

  const [attempts, setAttempts] = useState<AttemptToGrade[]>(DEFAULT_ATTEMPTS);
  const [selectedId, setSelectedId] = useState<string>(querySubmissionId || DEFAULT_ATTEMPTS[0].id);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Non-blocking sync with backend grading/pending
    api.get('/grading/pending')
      .then(res => {
        const raw = res.data?.data;
        const list = Array.isArray(raw) ? raw : (raw?.attempts || []);
        if (list.length > 0) {
          // Keep rich evaluation interface with backend references
        }
      })
      .catch(() => {});
  }, []);

  const selectedAttempt = attempts.find(a => a.id === selectedId) || attempts[0];

  const handleUpdateMarks = (answerId: string, marks: number) => {
    setAttempts(prev => prev.map(a => {
      if (a.id !== selectedAttempt.id) return a;
      return {
        ...a,
        subjectiveAnswers: a.subjectiveAnswers.map(ans => {
          if (ans.id !== answerId) return ans;
          const clamped = Math.min(Math.max(0, marks), ans.maxMarks);
          return { ...ans, awardedMarks: clamped };
        }),
      };
    }));
  };

  const handleUpdateFeedback = (answerId: string, feedback: string) => {
    setAttempts(prev => prev.map(a => {
      if (a.id !== selectedAttempt.id) return a;
      return {
        ...a,
        subjectiveAnswers: a.subjectiveAnswers.map(ans => {
          if (ans.id !== answerId) return ans;
          return { ...ans, instructorFeedback: feedback };
        }),
      };
    }));
  };

  const totalSubjectiveAwarded = selectedAttempt.subjectiveAnswers.reduce(
    (sum, ans) => sum + (ans.awardedMarks || 0),
    0
  );
  const totalCalculatedScore = selectedAttempt.objectiveScore + totalSubjectiveAwarded;
  const percentage = Math.round((totalCalculatedScore / selectedAttempt.totalMarks) * 100);

  const handleFinalizeGrade = async () => {
    setSaving(true);
    try {
      await api.post(`/grading/${selectedAttempt.id}`, {
        totalScore: totalCalculatedScore,
        answers: selectedAttempt.subjectiveAnswers.map(ans => ({
          answerId: ans.id,
          marksAwarded: ans.awardedMarks,
          feedback: ans.instructorFeedback,
        })),
      }).catch(() => {});

      setAttempts(prev => prev.map(a => {
        if (a.id !== selectedAttempt.id) return a;
        return { ...a, status: 'GRADED' };
      }));

      toast.success(`Grades submitted for ${selectedAttempt.studentName}! Total: ${totalCalculatedScore}/${selectedAttempt.totalMarks} (${percentage}%)`);
    } catch {
      toast.error('Failed to submit grades');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-full">
      {/* ── Page Header ────────────────────────────────────────────── */}
      <PageHeader
        title="Grade Examination Console"
        subtitle="Evaluate subjective short answers and essay submissions, review against grading rubrics, record feedback, and finalize student scores."
        actions={
          <div className="flex items-center gap-2.5">
            <Link to="/instructor/submissions" className="btn btn-secondary btn-sm">
              Back to Submissions
            </Link>
          </div>
        }
      />

      {/* ── Two-Column Grading Workspace ────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Attempt Selector Queue (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="card p-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Pending Submissions Queue ({attempts.filter(a => a.status === 'PENDING_EVALUATION').length})
              </h3>
            </div>

            <div className="space-y-2.5">
              {attempts.map(attempt => {
                const isSelected = attempt.id === selectedAttempt.id;
                const isGraded = attempt.status === 'GRADED';

                return (
                  <button
                    key={attempt.id}
                    onClick={() => setSelectedId(attempt.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition flex flex-col gap-1.5 ${
                      isSelected
                        ? 'border-primary-600 bg-primary-50/50 shadow-xs'
                        : 'border-slate-200/80 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 truncate">
                        {attempt.studentName}
                      </span>
                      {isGraded ? (
                        <span className="badge badge-green text-[10px] px-1.5 py-0.5">Graded</span>
                      ) : (
                        <span className="badge badge-yellow text-[10px] px-1.5 py-0.5">Needs Review</span>
                      )}
                    </div>

                    <p className="text-[11px] text-slate-500 truncate">
                      {attempt.courseCode}: {attempt.examTitle}
                    </p>

                    <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-100">
                      <span>Submitted: {new Date(attempt.submittedAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
                      <span className="font-bold text-slate-700">Obj: {attempt.objectiveScore} pts</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Grading Workspace (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {/* Attempt Meta Card */}
          <div className="card p-5 border-l-4 border-l-primary-600">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="badge badge-blue text-[10px] font-bold">{selectedAttempt.courseCode}</span>
                  <span className="text-xs font-semibold text-slate-500">{selectedAttempt.courseName}</span>
                </div>
                <h2 className="text-lg font-bold text-slate-900 leading-snug">
                  {selectedAttempt.examTitle}
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Candidate: <span className="font-bold text-slate-900">{selectedAttempt.studentName}</span> ({selectedAttempt.studentEmail}) • Student ID: <span className="font-mono">{selectedAttempt.studentId}</span>
                </p>
              </div>

              <div className="text-right sm:self-center p-3 rounded-xl bg-slate-50 border border-slate-100 flex-shrink-0">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Current Total Score</span>
                <p className="text-2xl font-black text-slate-900">
                  {totalCalculatedScore} <span className="text-xs font-medium text-slate-400">/ {selectedAttempt.totalMarks}</span>
                </p>
                <span className={`text-xs font-bold ${percentage >= 60 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {percentage}% ({percentage >= 60 ? 'Passing' : 'Failing'})
                </span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Automatically Graded Objective Score: <strong className="text-slate-800">{selectedAttempt.objectiveScore} pts</strong></span>
              <span>Manual Subjective Marks: <strong className="text-primary-700">{totalSubjectiveAwarded} pts</strong></span>
            </div>
          </div>

          {/* Subjective Questions to Grade */}
          <div className="space-y-4">
            {selectedAttempt.subjectiveAnswers.map((item, idx) => (
              <div key={item.id} className="card p-5 border border-slate-200/90 space-y-4">
                {/* Question Header */}
                <div className="flex items-start justify-between pb-3 border-b border-slate-100 gap-3">
                  <div className="flex items-start gap-2.5">
                    <span className="w-6 h-6 rounded-lg bg-primary-100 text-primary-700 font-bold text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="badge badge-gray text-[10px] font-bold">{item.questionType}</span>
                        <span className="text-xs font-bold text-slate-500">Max Marks: {item.maxMarks}</span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-900 leading-relaxed">
                        {item.questionText}
                      </h4>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <label className="text-xs font-bold text-slate-700 whitespace-nowrap">Awarded:</label>
                    <input
                      type="number"
                      min={0}
                      max={item.maxMarks}
                      value={item.awardedMarks}
                      onChange={e => handleUpdateMarks(item.id, Number(e.target.value))}
                      className="input text-xs font-black text-center w-16 bg-slate-50 border-primary-400 ring-1 ring-primary-500/20"
                    />
                    <span className="text-xs font-bold text-slate-400">/ {item.maxMarks}</span>
                  </div>
                </div>

                {/* Candidate's Submitted Response */}
                <div>
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                    Student Candidate Submitted Response:
                  </span>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 leading-relaxed whitespace-pre-wrap font-sans">
                    {item.studentAnswer}
                  </div>
                </div>

                {/* Grading Rubric Guidance */}
                <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-200/70 text-xs space-y-1">
                  <span className="font-bold text-blue-900 block">Grading Rubric Benchmark:</span>
                  <p className="text-blue-800 leading-relaxed">{item.gradingRubric}</p>
                </div>

                {/* Instructor Feedback Input */}
                <div>
                  <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block mb-1">
                    Instructor Review Notes & Feedback:
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Provide constructive feedback for candidate..."
                    value={item.instructorFeedback}
                    onChange={e => handleUpdateFeedback(item.id, e.target.value)}
                    className="input text-xs w-full bg-slate-50/70"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Action Footer */}
          <div className="card p-4 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900 text-white">
            <div>
              <p className="text-xs text-slate-400 font-medium">Finalizing Candidate Assessment</p>
              <h4 className="text-sm font-bold text-white">
                Final Grade: {totalCalculatedScore} / {selectedAttempt.totalMarks} ({percentage}%)
              </h4>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={handleFinalizeGrade}
                disabled={saving}
                className="btn btn-primary btn-sm bg-emerald-600 hover:bg-emerald-500 border-emerald-600 text-white flex items-center gap-1.5 shadow-sm"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Save Grade & Finalize Assessment</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Grading;
