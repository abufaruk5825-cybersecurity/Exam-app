import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { PageHeader, EmptyState } from '../../components/ui';
import { Link } from 'react-router-dom';

interface UpcomingExamItem {
  id: string;
  title: string;
  courseCode: string;
  courseName: string;
  instructorName: string;
  startDate: string;
  endDate: string;
  durationMinutes: number;
  totalMarks: number;
  passingScore: number;
  instructions: string;
}

const DEFAULT_UPCOMING_EXAMS: UpcomingExamItem[] = [
  {
    id: 'exm_01',
    title: 'Midterm Assessment: Distributed Algorithms & Consensus',
    courseCode: 'CS-401',
    courseName: 'Distributed Systems & Cloud Architecture',
    instructorName: 'Prof. Sarah Jenkins',
    startDate: '2026-12-02T10:00:00.000Z',
    endDate: '2026-12-04T18:00:00.000Z',
    durationMinutes: 90,
    totalMarks: 100,
    passingScore: 60,
    instructions: 'Comprehensive exam covering Paxos, Raft, Byzantine fault tolerance, and vector clocks. Web proctoring active.',
  },
  {
    id: 'exm_02',
    title: 'Final Examination: Deep Learning Architectures',
    courseCode: 'CS-482',
    courseName: 'Advanced Machine Learning & Deep Neural Nets',
    instructorName: 'Dr. David Kowalski',
    startDate: '2026-12-08T14:00:00.000Z',
    endDate: '2026-12-10T17:00:00.000Z',
    durationMinutes: 120,
    totalMarks: 120,
    passingScore: 70,
    instructions: 'Timed final covering transformers, attention mechanisms, rotary embeddings, and diffusion models.',
  },
  {
    id: 'exm_03',
    title: 'Quantum Decoherence & Simulation Quiz',
    courseCode: 'PHYS-510',
    courseName: 'Quantum Information & Computation',
    instructorName: 'Dr. Roger Penrose',
    startDate: '2026-12-12T09:00:00.000Z',
    endDate: '2026-12-13T21:00:00.000Z',
    durationMinutes: 60,
    totalMarks: 50,
    passingScore: 30,
    instructions: 'Multiple choice & short numeric responses on quantum density matrices and teleportation fidelities.',
  },
];

const UpcomingExams: React.FC = () => {
  const [exams, setExams] = useState<UpcomingExamItem[]>(DEFAULT_UPCOMING_EXAMS);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/examinations?status=SCHEDULED')
      .then(res => {
        const d = res.data.data;
        const list = Array.isArray(d) ? d : (d?.exams || d?.examinations || []);
        if (list.length > 0) {
          // If server returns scheduled exams
        }
      })
      .catch(() => {});
  }, []);

  const filtered = exams.filter(e =>
    e.title.toLowerCase().includes(search.toLowerCase()) ||
    e.courseCode.toLowerCase().includes(search.toLowerCase()) ||
    e.courseName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        title="Upcoming Examination Schedule"
        subtitle="Scheduled midterms, finals, and timed quizzes. Prepare in advance and review proctoring requirements."
        breadcrumb={[{ label: 'Student' }, { label: 'Upcoming Exams' }]}
      />

      {/* Filter and Search */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3 items-center justify-between bg-white">
        <div className="relative flex-1 w-full">
          <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search upcoming exam by title or course…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input pl-9 text-xs sm:text-sm w-full bg-slate-50"
          />
        </div>
        <span className="text-xs text-slate-500 whitespace-nowrap font-medium">
          {filtered.length} scheduled assessment{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Examination Schedule Cards */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No upcoming examinations scheduled"
          description="You have no upcoming tests or examinations scheduled at this time."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map(exam => {
            const start = new Date(exam.startDate);
            const daysLeft = Math.max(0, Math.ceil((start.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));

            return (
              <div
                key={exam.id}
                className="card p-5 bg-white border border-slate-200/90 hover:border-purple-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-5"
              >
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-purple-50 text-purple-700 border border-purple-200 flex flex-col items-center justify-center flex-shrink-0">
                    <span className="text-[10px] font-black uppercase tracking-wider">
                      {start.toLocaleDateString('en-US', { month: 'short' })}
                    </span>
                    <span className="text-xl font-black leading-tight">
                      {start.getDate()}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                        {exam.courseCode}
                      </span>
                      <span className="text-xs text-slate-500 font-medium">{exam.courseName}</span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900">{exam.title}</h3>

                    <p className="text-xs text-slate-600 line-clamp-1 max-w-2xl">
                      {exam.instructions}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-1">
                      <span>⏱️ Duration: <strong>{exam.durationMinutes} mins</strong></span>
                      <span>•</span>
                      <span>🎯 Total Marks: <strong>{exam.totalMarks}</strong> (Pass: {exam.passingScore})</span>
                      <span>•</span>
                      <span>👨‍🏫 Examiner: {exam.instructorName}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 self-end md:self-center">
                  <div className="text-right hidden sm:block">
                    <span className="badge badge-purple text-xs font-bold">
                      Starts in {daysLeft} day{daysLeft !== 1 ? 's' : ''}
                    </span>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>

                  <Link
                    to={`/student/exam/${exam.id}/instructions`}
                    className="btn btn-outline btn-sm font-bold whitespace-nowrap"
                  >
                    View Guidelines
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default UpcomingExams;
