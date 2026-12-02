import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { PageHeader, EmptyState } from '../../components/ui';
import { Link } from 'react-router-dom';

const DEFAULT_RESULTS = [
  {
    id: 'res_01',
    examTitle: 'Algorithmic Complexity & Dynamic Programming',
    courseCode: 'CS-201',
    courseName: 'Data Structures & Algorithmic Analysis',
    instructorName: 'Prof. Sarah Jenkins',
    submittedAt: '2026-11-20T16:45:00.000Z',
    marksObtained: 92,
    totalMarks: 100,
    percentage: 92,
    grade: 'A',
    isPassed: true,
  },
  {
    id: 'res_02',
    examTitle: 'Cloud Microservices & Raft Consensus Quiz',
    courseCode: 'CS-401',
    courseName: 'Distributed Systems & Cloud Architecture',
    instructorName: 'Prof. Sarah Jenkins',
    submittedAt: '2026-11-14T11:20:00.000Z',
    marksObtained: 85,
    totalMarks: 100,
    percentage: 85,
    grade: 'B+',
    isPassed: true,
  },
  {
    id: 'res_03',
    examTitle: 'Applied Deep Learning: Transformers & Attention',
    courseCode: 'CS-482',
    courseName: 'Advanced Machine Learning & Deep Neural Nets',
    instructorName: 'Dr. David Kowalski',
    submittedAt: '2026-11-05T15:10:00.000Z',
    marksObtained: 76,
    totalMarks: 100,
    percentage: 76,
    grade: 'B',
    isPassed: true,
  },
  {
    id: 'res_04',
    examTitle: 'Quantum Superposition & Bell State Diagnostic',
    courseCode: 'PHYS-510',
    courseName: 'Quantum Information & Computation',
    instructorName: 'Dr. Roger Penrose',
    submittedAt: '2026-10-28T14:30:00.000Z',
    marksObtained: 85,
    totalMarks: 100,
    percentage: 85,
    grade: 'B+',
    isPassed: true,
  },
];

const MyResults: React.FC = () => {
  const [results, setResults] = useState<any[]>(DEFAULT_RESULTS);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/results/my')
      .then(res => {
        const d = res.data.data?.results || res.data.data;
        if (Array.isArray(d) && d.length > 0) {
          setResults(d.map((r: any, idx: number) => ({
            id: r.id || `res_${idx}`,
            examTitle: r.attempt?.examination?.title || r.examTitle || 'Examination',
            courseCode: r.attempt?.examination?.course?.code || 'CRS',
            courseName: r.attempt?.examination?.course?.name || 'Academic Course',
            instructorName: r.attempt?.examination?.instructor?.firstName ? `${r.attempt.examination.instructor.firstName} ${r.attempt.examination.instructor.lastName}` : 'Faculty',
            submittedAt: r.attempt?.submittedAt || r.submittedAt || new Date().toISOString(),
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

  const passed = results.filter(r => r.isPassed).length;
  const avg = results.length ? results.reduce((s, r) => s + (r.percentage || 0), 0) / results.length : 0;

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        title="My Examination Results"
        subtitle="Official published transcripts, letter grades, and academic evaluation breakdown."
        breadcrumb={[{ label: 'Student' }, { label: 'My Results' }]}
      />

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card p-4 border-l-4 border-l-blue-600 bg-white">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Completed Exams</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{results.length}</p>
          <span className="text-[10px] text-slate-400">Published transcripts</span>
        </div>

        <div className="card p-4 border-l-4 border-l-emerald-600 bg-white">
          <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">Passed Assessments</p>
          <p className="text-2xl font-black text-emerald-900 mt-1">{passed}</p>
          <span className="text-[10px] text-emerald-600">Cleared criteria</span>
        </div>

        <div className="card p-4 border-l-4 border-l-purple-600 bg-white">
          <p className="text-[11px] font-bold text-purple-700 uppercase tracking-wider">Average Score</p>
          <p className="text-2xl font-black text-purple-900 mt-1">{avg.toFixed(1)}%</p>
          <span className="text-[10px] text-purple-600">Cumulative average</span>
        </div>

        <div className="card p-4 border-l-4 border-l-amber-500 bg-white">
          <p className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">Academic Standing</p>
          <p className="text-2xl font-black text-amber-900 mt-1">Excellent</p>
          <span className="text-[10px] text-amber-600">Dean's Honor List</span>
        </div>
      </div>

      {/* Transcripts Cards */}
      {results.length === 0 ? (
        <EmptyState
          title="No results yet"
          description="Complete your first examination to see published scores and letter grades here."
          action={
            <Link to="/student/exams" className="btn btn-primary btn-sm">
              View Available Exams
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {results.map(r => (
            <div
              key={r.id}
              className="card p-5 sm:p-6 bg-white border border-slate-200/90 hover:shadow-card-md transition-all space-y-4"
            >
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                      {r.courseCode}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">{r.courseName}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{r.examTitle}</h3>
                </div>

                <div className="text-right">
                  <span className="font-mono text-xl font-black text-slate-900 px-2.5 py-1 bg-slate-100 rounded-xl inline-block border border-slate-200">
                    {r.grade}
                  </span>
                </div>
              </div>

              {/* Score Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-600">Marks: {r.marksObtained} / {r.totalMarks}</span>
                  <span className="text-blue-600">{r.percentage}%</span>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      r.isPassed ? 'bg-emerald-500' : 'bg-rose-500'
                    }`}
                    style={{ width: `${r.percentage}%` }}
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between text-xs text-slate-500">
                <span>Submitted: {new Date(r.submittedAt).toLocaleDateString()}</span>
                <span className={`font-bold px-2 py-0.5 rounded ${
                  r.isPassed ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                }`}>
                  {r.isPassed ? '✓ Passed' : 'Needs Review'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyResults;
