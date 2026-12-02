import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { Link } from 'react-router-dom';
import { PageHeader, EmptyState } from '../../components/ui';

const DEFAULT_EXAMS = [
  {
    id: 'exm_live_01',
    title: 'Diagnostic Quiz: Binary Trees & Graph Traversal',
    type: 'QUIZ',
    course: { name: 'Data Structures & Algorithmic Analysis', code: 'CS-201' },
    durationMinutes: 45,
    totalMarks: 50,
    passingScore: 30,
    startDate: new Date(Date.now() - 3600000).toISOString(),
    endDate: new Date(Date.now() + 86400000).toISOString(),
  },
  {
    id: 'exm_live_02',
    title: 'Ethics in AI & GDPR Policy Case Assessment',
    type: 'MIDTERM',
    course: { name: 'Digital Ethics, Privacy & Algorithmic Law', code: 'HDE-302' },
    durationMinutes: 60,
    totalMarks: 60,
    passingScore: 35,
    startDate: new Date(Date.now() - 7200000).toISOString(),
    endDate: new Date(Date.now() + 172800000).toISOString(),
  },
  {
    id: 'exm_live_03',
    title: 'Distributed Consensus Protocols & Replication Evaluation',
    type: 'MIDTERM',
    course: { name: 'Distributed Systems & Cloud Architecture', code: 'CS-401' },
    durationMinutes: 90,
    totalMarks: 100,
    passingScore: 60,
    startDate: new Date(Date.now() - 1800000).toISOString(),
    endDate: new Date(Date.now() + 259200000).toISOString(),
  },
];

const MyExam: React.FC = () => {
  const [exams, setExams] = useState<any[]>(DEFAULT_EXAMS);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/examinations?status=PUBLISHED')
      .then(res => {
        const d = res.data.data;
        const list = Array.isArray(d) ? d : (d?.exams || d?.examinations || []);
        if (list.length > 0) {
          setExams(list);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const fmtDt = (d?: string) => {
    if (!d) return null;
    return new Date(d).toLocaleString('en-US', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  };

  const filtered = exams.filter(e => !search ||
    e.title?.toLowerCase().includes(search.toLowerCase()) ||
    e.course?.name?.toLowerCase().includes(search.toLowerCase()) ||
    e.course?.code?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        title="Available Examinations"
        subtitle={`${filtered.length} examination${filtered.length !== 1 ? 's' : ''} currently open for submission`}
        breadcrumb={[{ label: 'Student' }, { label: 'Available Exams' }]}
      />

      {/* Search */}
      <div className="relative max-w-sm">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"
          fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search exams by title or course…"
          className="input pl-9 text-xs sm:text-sm bg-white"
        />
      </div>

      {loading && exams.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="skeleton h-20 rounded-t-2xl" />
              <div className="p-5 space-y-3">
                <div className="skeleton h-4 w-3/4 rounded" />
                <div className="skeleton h-3 w-1/2 rounded" />
                <div className="skeleton h-10 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            title={search ? 'No exams match your search' : 'No exams available'}
            description={search ? 'Try a different search term.' : 'Check back later — your instructor may publish new exams.'}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(exam => {
            const hasStarted = !exam.startDate || new Date(exam.startDate) <= new Date();
            const hasEnded   = exam.endDate && new Date(exam.endDate) < new Date();
            const isOpen     = hasStarted && !hasEnded;

            return (
              <div
                key={exam.id}
                className="card overflow-hidden bg-white hover:shadow-card-md transition-all flex flex-col justify-between border border-slate-200/90"
              >
                <div>
                  {/* Top card banner */}
                  <div className="p-5 bg-gradient-to-r from-navy-900 to-primary-900 text-white">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-mono font-bold bg-white/20 px-2 py-0.5 rounded text-white border border-white/20">
                        {exam.course?.code || 'CRS'}
                      </span>
                      <span className={`badge text-[10px] font-bold ${
                        isOpen ? 'bg-emerald-500 text-white' : hasEnded ? 'bg-slate-500 text-white' : 'bg-amber-400 text-slate-900'
                      }`}>
                        {isOpen ? 'Open Now' : hasEnded ? 'Closed' : 'Starts Soon'}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-white line-clamp-2 leading-snug">{exam.title}</h3>
                    <p className="text-xs text-slate-300 mt-1 truncate">{exam.course?.name}</p>
                  </div>

                  {/* Metadata */}
                  <div className="p-5 space-y-3">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <p className="text-slate-400 text-[10px] font-bold uppercase">Duration</p>
                        <p className="font-bold text-slate-800 mt-0.5">⏱️ {exam.durationMinutes} mins</p>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <p className="text-slate-400 text-[10px] font-bold uppercase">Total Marks</p>
                        <p className="font-bold text-slate-800 mt-0.5">🎯 {exam.totalMarks} (Pass: {exam.passingScore})</p>
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-500 space-y-1 pt-1">
                      {exam.startDate && (
                        <p>Opens: <strong>{fmtDt(exam.startDate)}</strong></p>
                      )}
                      {exam.endDate && (
                        <p className="text-rose-600 font-medium">Closes: <strong>{fmtDt(exam.endDate)}</strong></p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-0">
                  <Link
                    to={`/student/exam/${exam.id}/instructions`}
                    className={`btn w-full text-center flex items-center justify-center gap-2 font-bold ${
                      isOpen ? 'btn-primary shadow-sm' : 'btn-outline opacity-70'
                    }`}
                  >
                    <span>{isOpen ? 'Start Examination' : 'View Instructions'}</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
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

export default MyExam;
