import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { PageHeader, EmptyState, StatusBadge } from '../../components/ui';

const DEFAULT_ATTEMPTS = [
  {
    id: 'att_01',
    examTitle: 'Algorithmic Complexity & Dynamic Programming',
    courseCode: 'CS-201',
    courseName: 'Data Structures & Algorithmic Analysis',
    submittedAt: '2026-11-20T16:45:00.000Z',
    durationSpent: '42 mins',
    marksObtained: 92,
    totalMarks: 100,
    percentage: 92,
    grade: 'A',
    isPassed: true,
  },
  {
    id: 'att_02',
    examTitle: 'Cloud Microservices & Raft Consensus Quiz',
    courseCode: 'CS-401',
    courseName: 'Distributed Systems & Cloud Architecture',
    submittedAt: '2026-11-14T11:20:00.000Z',
    durationSpent: '58 mins',
    marksObtained: 85,
    totalMarks: 100,
    percentage: 85,
    grade: 'B+',
    isPassed: true,
  },
  {
    id: 'att_03',
    examTitle: 'Applied Deep Learning: Transformers & Attention',
    courseCode: 'CS-482',
    courseName: 'Advanced Machine Learning & Deep Neural Nets',
    submittedAt: '2026-11-05T15:10:00.000Z',
    durationSpent: '85 mins',
    marksObtained: 76,
    totalMarks: 100,
    percentage: 76,
    grade: 'B',
    isPassed: true,
  },
  {
    id: 'att_04',
    examTitle: 'Quantum Superposition & Bell State Diagnostic',
    courseCode: 'PHYS-510',
    courseName: 'Quantum Information & Computation',
    submittedAt: '2026-10-28T14:30:00.000Z',
    durationSpent: '38 mins',
    marksObtained: 85,
    totalMarks: 100,
    percentage: 85,
    grade: 'B+',
    isPassed: true,
  },
];

const ExamHistory: React.FC = () => {
  const [results, setResults] = useState<any[]>(DEFAULT_ATTEMPTS);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const PER_PAGE = 8;

  useEffect(() => {
    api.get('/results/my')
      .then(res => {
        const d = res.data.data?.results || res.data.data;
        if (Array.isArray(d) && d.length > 0) {
          setResults(d.map((r: any, idx: number) => ({
            id: r.id || `att_${idx}`,
            examTitle: r.attempt?.examination?.title || r.examTitle || 'Examination',
            courseCode: r.attempt?.examination?.course?.code || 'CRS',
            courseName: r.attempt?.examination?.course?.name || 'Academic Course',
            submittedAt: r.attempt?.submittedAt || r.submittedAt || new Date().toISOString(),
            durationSpent: `${r.attempt?.durationMinutes || 45} mins`,
            marksObtained: r.totalScore ?? r.obtainedMarks ?? 0,
            totalMarks: r.attempt?.examination?.totalMarks ?? 100,
            percentage: r.percentage ?? 0,
            grade: r.grade || (r.percentage >= 90 ? 'A' : r.percentage >= 80 ? 'B+' : r.percentage >= 60 ? 'B' : 'C'),
            isPassed: r.isPassed ?? (r.percentage >= 50),
          })));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = results.filter(r =>
    r.examTitle.toLowerCase().includes(search.toLowerCase()) ||
    r.courseCode.toLowerCase().includes(search.toLowerCase())
  );

  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        title="My Examination History"
        subtitle={`${filtered.length} total attempt${filtered.length !== 1 ? 's' : ''} logged in your academic record.`}
        breadcrumb={[{ label: 'Student' }, { label: 'Exam History' }]}
      />

      {/* Filter and Search */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3 items-center justify-between bg-white">
        <div className="relative flex-1 w-full">
          <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search exam history by title or code…"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="input pl-9 text-xs sm:text-sm w-full bg-slate-50"
          />
        </div>
        <span className="text-xs text-slate-500 whitespace-nowrap font-medium">
          Showing {paginated.length} of {filtered.length} attempts
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            title="No exam history found"
            description="Your completed and submitted exams will appear here."
          />
        </div>
      ) : (
        <div className="card overflow-hidden bg-white border border-slate-200/90">
          <div className="overflow-x-auto">
            <table className="table min-w-full">
              <thead>
                <tr>
                  <th>Examination Details</th>
                  <th>Submission Date</th>
                  <th>Time Spent</th>
                  <th>Score</th>
                  <th>Grade</th>
                  <th>Outcome</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map(r => (
                  <tr key={r.id} className="hover:bg-slate-50/80 transition-colors">
                    <td>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{r.examTitle}</p>
                        <p className="text-xs text-slate-400 font-mono mt-0.5">{r.courseCode} • {r.courseName}</p>
                      </div>
                    </td>
                    <td className="text-xs text-slate-600 font-medium">
                      {new Date(r.submittedAt).toLocaleDateString()}
                    </td>
                    <td className="text-xs text-slate-500">
                      {r.durationSpent}
                    </td>
                    <td>
                      <span className="text-xs font-bold text-slate-900">{r.marksObtained}/{r.totalMarks}</span>
                      <span className="text-[11px] text-slate-500 ml-1.5">({r.percentage}%)</span>
                    </td>
                    <td>
                      <span className="font-mono text-xs font-black bg-slate-100 text-slate-800 px-2 py-0.5 rounded border border-slate-200">
                        {r.grade}
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={r.isPassed ? 'ACTIVE' : 'INACTIVE'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="p-4 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn btn-outline btn-sm text-xs"
              >
                Previous
              </button>
              <span className="text-xs text-slate-500">Page {page} of {totalPages}</span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="btn btn-outline btn-sm text-xs"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ExamHistory;
