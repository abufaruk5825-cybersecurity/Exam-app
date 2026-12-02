import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';

const DEFAULT_EXAM_DETAILS: Record<string, any> = {
  exm_live_01: {
    id: 'exm_live_01',
    title: 'Diagnostic Quiz: Binary Trees & Graph Traversal',
    course: { name: 'Data Structures & Algorithmic Analysis', code: 'CS-201' },
    durationMinutes: 45,
    totalMarks: 50,
    passingScore: 30,
    questionsCount: 15,
    instructions: 'Timed assessment testing AVL balance factors, Dijkstra shortest path algorithm, and DFS/BFS tree traversals.',
  },
  exm_live_02: {
    id: 'exm_live_02',
    title: 'Ethics in AI & GDPR Policy Case Assessment',
    course: { name: 'Digital Ethics, Privacy & Algorithmic Law', code: 'HDE-302' },
    durationMinutes: 60,
    totalMarks: 60,
    passingScore: 35,
    questionsCount: 12,
    instructions: 'Case study analysis regarding algorithmic bias, rights of data subjects, and model audit accountability.',
  },
  exm_live_03: {
    id: 'exm_live_03',
    title: 'Distributed Consensus Protocols & Replication Evaluation',
    course: { name: 'Distributed Systems & Cloud Architecture', code: 'CS-401' },
    durationMinutes: 90,
    totalMarks: 100,
    passingScore: 60,
    questionsCount: 20,
    instructions: 'Comprehensive exam covering Paxos, Raft, Byzantine fault tolerance, and vector clocks.',
  },
};

const ExamInstructions: React.FC = () => {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();
  const fallback = (examId && DEFAULT_EXAM_DETAILS[examId]) || {
    id: examId || 'exm_default',
    title: 'Academic Course Examination',
    course: { name: 'General Enrolled Course', code: 'CRS' },
    durationMinutes: 60,
    totalMarks: 100,
    passingScore: 50,
    questionsCount: 15,
    instructions: 'Standard computerized examination with automated time tracking and local response caching.',
  };

  const [exam, setExam] = useState<any>(fallback);
  const [agreed, setAgreed] = useState(false);

  useEffect(() => {
    if (!examId) return;
    api.get(`/examinations/${examId}`)
      .then(res => {
        const d = res.data.data || res.data;
        if (d && d.title) setExam(d);
      })
      .catch(() => {});
  }, [examId]);

  const qCount = exam.questions?.length ?? exam._count?.questions ?? exam.questionsCount ?? 15;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header card */}
      <div className="card overflow-hidden bg-white border border-slate-200/90 shadow-sm">
        {/* Top gradient */}
        <div className="relative overflow-hidden px-7 py-7 bg-gradient-to-br from-primary-600 to-navy-900 text-white">
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-3">
              <span className="badge bg-white/20 text-white border border-white/25 text-xs font-bold">
                Online Examination Instructions
              </span>
            </div>
            <h1 className="text-2xl font-bold leading-tight">{exam.title}</h1>
            {exam.course?.name && (
              <p className="text-primary-200 mt-1 font-medium">{exam.course.name} ({exam.course.code})</p>
            )}
          </div>
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl pointer-events-none" />
        </div>

        {/* Exam stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-0 divide-x divide-y divide-slate-100 md:divide-y-0 border-t border-slate-100">
          <div className="p-4 text-center">
            <p className="text-[10px] uppercase font-bold text-slate-400">Duration</p>
            <p className="text-base font-black text-slate-800 mt-0.5">{exam.durationMinutes || 60} mins</p>
          </div>
          <div className="p-4 text-center">
            <p className="text-[10px] uppercase font-bold text-slate-400">Total Marks</p>
            <p className="text-base font-black text-slate-800 mt-0.5">{exam.totalMarks || 100}</p>
          </div>
          <div className="p-4 text-center">
            <p className="text-[10px] uppercase font-bold text-slate-400">Passing Score</p>
            <p className="text-base font-black text-emerald-700 mt-0.5">{exam.passingScore || 50}</p>
          </div>
          <div className="p-4 text-center">
            <p className="text-[10px] uppercase font-bold text-slate-400">Questions</p>
            <p className="text-base font-black text-blue-700 mt-0.5">{qCount}</p>
          </div>
        </div>
      </div>

      {/* Rules and guidelines card */}
      <div className="card p-6 bg-white border border-slate-200/90 space-y-4">
        <h3 className="text-base font-bold text-slate-900">Mandatory Examination Rules</h3>

        <ul className="space-y-3 text-xs sm:text-sm text-slate-700">
          <li className="flex items-start gap-3">
            <span className="text-primary-600 font-bold mt-0.5">1.</span>
            <span><strong>Full-Screen Lock:</strong> The examination runs in full-screen mode. Attempting to switch tabs or minimize the browser window triggers security flags.</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-primary-600 font-bold mt-0.5">2.</span>
            <span><strong>Automatic Answer Saving:</strong> Every response is cached locally and synchronized with the proctoring server automatically.</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-primary-600 font-bold mt-0.5">3.</span>
            <span><strong>Timer Countdown:</strong> Once started, the timer cannot be paused. When the countdown reaches zero, your responses are submitted automatically.</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="text-primary-600 font-bold mt-0.5">4.</span>
            <span><strong>Single Attempt Policy:</strong> Once submitted, answers cannot be edited or resubmitted.</span>
          </li>
        </ul>

        <div className="pt-4 border-t border-slate-100">
          <label className="flex items-start gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={agreed}
              onChange={e => setAgreed(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
            />
            <span className="text-xs sm:text-sm text-slate-700 font-medium">
              I have read and agree to uphold all academic integrity regulations for this examination.
            </span>
          </label>
        </div>

        <div className="flex items-center justify-between pt-4">
          <Link to="/student/exams" className="btn btn-outline btn-sm">
            ← Cancel & Return
          </Link>

          <button
            onClick={() => navigate(`/student/exam/${examId}/take`)}
            disabled={!agreed}
            className={`btn btn-primary btn-sm flex items-center gap-2 font-bold shadow-sm ${
              !agreed ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            <span>Proceed to Examination</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExamInstructions;
