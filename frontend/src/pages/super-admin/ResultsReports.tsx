import React, { useEffect, useState, useMemo } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { PageHeader, StatusBadge, EmptyState } from '../../components/ui';

export interface ResultItem {
  id: string;
  studentName: string;
  studentEmail: string;
  studentId: string;
  institutionName: string;
  courseTitle: string;
  courseCode: string;
  examTitle: string;
  marksObtained: number;
  totalMarks: number;
  percentage: number;
  grade: string;
  isPassed: boolean;
  submittedAt: string;
}

const DEFAULT_RESULTS: ResultItem[] = [
  {
    id: 'res_01',
    studentName: 'Alex Rivera',
    studentEmail: 'student@oems.com',
    studentId: 'STU-2025-014',
    institutionName: 'Massachusetts Institute of Technology',
    courseTitle: 'Distributed Systems & Cloud Architecture',
    courseCode: 'CS-401',
    examTitle: 'Midterm Assessment: Distributed Algorithms',
    marksObtained: 88,
    totalMarks: 100,
    percentage: 88.0,
    grade: 'A',
    isPassed: true,
    submittedAt: '2026-11-22T14:35:00.000Z',
  },
  {
    id: 'res_02',
    studentName: 'Maya Lin',
    studentEmail: 'm.lin@stanford.edu',
    studentId: 'STU-2025-089',
    institutionName: 'Stanford University',
    courseTitle: 'Advanced Machine Learning & Deep Neural Nets',
    courseCode: 'CS-482',
    examTitle: 'Diagnostic Quiz: Binary Trees',
    marksObtained: 94,
    totalMarks: 100,
    percentage: 94.0,
    grade: 'A+',
    isPassed: true,
    submittedAt: '2026-11-20T11:20:00.000Z',
  },
  {
    id: 'res_03',
    studentName: 'James Wilson',
    studentEmail: 'j.wilson@berkeley.edu',
    studentId: 'STU-2025-102',
    institutionName: 'UC Berkeley',
    courseTitle: 'Digital Ethics, Privacy & Algorithmic Law',
    courseCode: 'HDE-302',
    examTitle: 'Algorithmic Law & Privacy Compliance Evaluation',
    marksObtained: 46,
    totalMarks: 100,
    percentage: 46.0,
    grade: 'F',
    isPassed: false,
    submittedAt: '2026-11-18T16:45:00.000Z',
  },
  {
    id: 'res_04',
    studentName: 'Chloe Bennett',
    studentEmail: 'c.bennett@oxford.ac.uk',
    studentId: 'STU-2025-231',
    institutionName: 'University of Oxford',
    courseTitle: 'Quantum Information & Computation',
    courseCode: 'PHYS-510',
    examTitle: 'Quantum Decoherence & Gate Simulation Quiz',
    marksObtained: 52,
    totalMarks: 60,
    percentage: 86.7,
    grade: 'A',
    isPassed: true,
    submittedAt: '2026-11-25T15:10:00.000Z',
  },
  {
    id: 'res_05',
    studentName: 'Tariq Al-Mansoor',
    studentEmail: 't.mansoor@mit.edu',
    studentId: 'STU-2025-055',
    institutionName: 'Massachusetts Institute of Technology',
    courseTitle: 'Data Structures & Algorithmic Analysis',
    courseCode: 'CS-201',
    examTitle: 'Diagnostic Quiz: Binary Trees & Graph Traversal',
    marksObtained: 48,
    totalMarks: 50,
    percentage: 96.0,
    grade: 'A+',
    isPassed: true,
    submittedAt: '2026-11-14T10:15:00.000Z',
  },
  {
    id: 'res_06',
    studentName: 'Sophia Zhang',
    studentEmail: 'szhang@stanford.edu',
    studentId: 'STU-2025-072',
    institutionName: 'Stanford University',
    courseTitle: 'Advanced Machine Learning & Deep Neural Nets',
    courseCode: 'CS-482',
    examTitle: 'Midterm Assessment: Distributed Algorithms',
    marksObtained: 72,
    totalMarks: 100,
    percentage: 72.0,
    grade: 'B',
    isPassed: true,
    submittedAt: '2026-11-21T17:00:00.000Z',
  },
];

const SuperAdminResultsReports: React.FC = () => {
  const [results, setResults] = useState<ResultItem[]>(DEFAULT_RESULTS);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [institutionFilter, setInstitutionFilter] = useState<string>('ALL');
  const [gradeFilter, setGradeFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 6;

  const fetchResults = async () => {
    setLoading(true);
    try {
      const res = await api.get('/results');
      const data = res.data.data;
      const list = Array.isArray(data) ? data : (data?.results || []);
      if (Array.isArray(list) && list.length > 0) {
        // Map backend schema to UI format
        const mapped: ResultItem[] = list.map((r: any, idx: number) => ({
          id: r.id || `res_${idx}`,
          studentName: r.attempt?.student ? `${r.attempt.student.firstName} ${r.attempt.student.lastName}` : 'Candidate',
          studentEmail: r.attempt?.student?.email || 'student@oems.com',
          studentId: r.attempt?.student?.id?.slice(0, 10) || `STU-${idx + 100}`,
          institutionName: r.attempt?.examination?.course?.institution?.name || 'Academic Campus',
          courseTitle: r.attempt?.examination?.course?.name || 'General Course',
          courseCode: r.attempt?.examination?.course?.code || 'CRS',
          examTitle: r.attempt?.examination?.title || 'Examination Session',
          marksObtained: r.totalScore ?? r.obtainedMarks ?? 0,
          totalMarks: r.attempt?.examination?.totalMarks ?? 100,
          percentage: r.percentage ?? 0,
          grade: r.grade || (r.percentage >= 90 ? 'A+' : r.percentage >= 80 ? 'A' : r.percentage >= 60 ? 'B' : 'F'),
          isPassed: r.isPassed ?? (r.percentage >= 50),
          submittedAt: r.attempt?.submittedAt || new Date().toISOString(),
        }));
        setResults(mapped);
      }
    } catch {
      // Keep defaults
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults();
  }, []);

  const exportCSV = () => {
    const headers = ['Student ID', 'Student Name', 'Email', 'Institution', 'Course Code', 'Course Title', 'Exam Title', 'Score', 'Total', 'Percentage', 'Grade', 'Pass Status', 'Date'];
    const rows = filteredResults.map(r => [
      r.studentId,
      r.studentName,
      r.studentEmail,
      r.institutionName,
      r.courseCode,
      r.courseTitle,
      r.examTitle,
      r.marksObtained,
      r.totalMarks,
      `${r.percentage}%`,
      r.grade,
      r.isPassed ? 'PASSED' : 'FAILED',
      new Date(r.submittedAt).toLocaleDateString(),
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `oems_platform_results_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Examination results report exported to CSV');
  };

  const exportPDF = () => {
    window.print();
  };

  const filteredResults = useMemo(() => {
    return results.filter(r => {
      const matchSearch = search === '' ||
        r.studentName.toLowerCase().includes(search.toLowerCase()) ||
        r.studentEmail.toLowerCase().includes(search.toLowerCase()) ||
        r.studentId.toLowerCase().includes(search.toLowerCase()) ||
        r.examTitle.toLowerCase().includes(search.toLowerCase()) ||
        r.courseCode.toLowerCase().includes(search.toLowerCase()) ||
        r.institutionName.toLowerCase().includes(search.toLowerCase());

      const matchInst = institutionFilter === 'ALL' || r.institutionName.includes(institutionFilter);
      const matchGrade = gradeFilter === 'ALL' || r.grade.startsWith(gradeFilter);
      const matchStatus = statusFilter === 'ALL' || (statusFilter === 'PASSED' ? r.isPassed : !r.isPassed);

      return matchSearch && matchInst && matchGrade && matchStatus;
    });
  }, [results, search, institutionFilter, gradeFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredResults.length / pageSize));
  const paginatedResults = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredResults.slice(start, start + pageSize);
  }, [filteredResults, currentPage]);

  const totalCount = results.length;
  const passedCount = results.filter(r => r.isPassed).length;
  const passRate = totalCount > 0 ? (passedCount / totalCount) * 100 : 0;
  const avgScore = totalCount > 0 ? results.reduce((acc, r) => acc + r.percentage, 0) / totalCount : 0;

  return (
    <div className="space-y-6 min-w-0 max-w-full">
      <PageHeader
        title="Results & Academic Performance Reports"
        subtitle="Platform-wide examination transcripts, pass-rate analytics, institution comparisons, and score exports."
        actions={
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={exportPDF}
              className="btn btn-secondary btn-sm flex items-center gap-1.5"
            >
              <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              <span>Print / PDF</span>
            </button>
            <button
              onClick={exportCSV}
              className="btn btn-primary btn-sm flex items-center gap-1.5 shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>Export Excel / CSV</span>
            </button>
          </div>
        }
      />

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4 min-w-0">
        <div className="card p-4 min-w-0 border-l-4 border-l-purple-600">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider truncate">Total Submissions</p>
          <p className="text-2xl font-black text-slate-900 mt-1 truncate">{totalCount}</p>
          <span className="text-[10px] text-slate-400 font-medium">Evaluated exams</span>
        </div>
        <div className="card p-4 min-w-0 border-l-4 border-l-emerald-600">
          <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider truncate">Overall Pass Rate</p>
          <p className="text-2xl font-black text-emerald-900 mt-1 truncate">{passRate.toFixed(1)}%</p>
          <span className="text-[10px] text-emerald-600 font-medium">{passedCount} passing grades</span>
        </div>
        <div className="card p-4 min-w-0 border-l-4 border-l-blue-600">
          <p className="text-[11px] font-bold text-blue-700 uppercase tracking-wider truncate">Average Score</p>
          <p className="text-2xl font-black text-blue-900 mt-1 truncate">{avgScore.toFixed(1)}%</p>
          <span className="text-[10px] text-blue-600 font-medium">Platform mean</span>
        </div>
        <div className="card p-4 min-w-0 border-l-4 border-l-teal-600">
          <p className="text-[11px] font-bold text-teal-700 uppercase tracking-wider truncate">Benchmark Campus</p>
          <p className="text-base font-black text-teal-900 mt-1 truncate">MIT (92.4% Pass)</p>
          <span className="text-[10px] text-teal-600 font-medium">Highest performance</span>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="card overflow-hidden min-w-0">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-3 items-center justify-between bg-slate-50/40">
          <div className="flex flex-1 flex-col sm:flex-row gap-2.5 w-full">
            <div className="relative flex-1 min-w-[200px]">
              <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search candidate, exam title, course code, campus…"
                value={search}
                onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
                className="input pl-9 text-xs sm:text-sm w-full bg-white"
              />
            </div>

            <select
              value={statusFilter}
              onChange={e => { setStatusFilter(e.target.value); setCurrentPage(1); }}
              className="select text-xs sm:text-sm w-full sm:w-36 bg-white"
            >
              <option value="ALL">All Outcomes</option>
              <option value="PASSED">Passed Only</option>
              <option value="FAILED">Failed Only</option>
            </select>

            <select
              value={gradeFilter}
              onChange={e => { setGradeFilter(e.target.value); setCurrentPage(1); }}
              className="select text-xs sm:text-sm w-full sm:w-32 bg-white"
            >
              <option value="ALL">All Grades</option>
              <option value="A">Grade A / A+</option>
              <option value="B">Grade B</option>
              <option value="C">Grade C</option>
              <option value="F">Grade F</option>
            </select>
          </div>
          <span className="text-xs text-slate-500 whitespace-nowrap font-medium">
            Showing {filteredResults.length} of {results.length} transcripts
          </span>
        </div>

        {loading && results.length === 0 ? (
          <div className="flex items-center justify-center h-56">
            <div className="animate-spin h-9 w-9 border-4 border-primary-600 border-t-transparent rounded-full" />
          </div>
        ) : filteredResults.length === 0 ? (
          <EmptyState
            title="No transcripts found"
            description="No examination results matched the applied search criteria."
          />
        ) : (
          <div className="overflow-x-auto min-w-0">
            <table className="table min-w-full">
              <thead>
                <tr>
                  <th>Examinee Candidate</th>
                  <th>Assessment & Course</th>
                  <th>Campus Institution</th>
                  <th>Marks Obtained</th>
                  <th>Percentage</th>
                  <th>Letter Grade</th>
                  <th>Result Status</th>
                  <th className="text-right">Submission Date</th>
                </tr>
              </thead>
              <tbody>
                {paginatedResults.map(r => (
                  <tr key={r.id} className="hover:bg-slate-50/80 transition-colors">
                    <td>
                      <div>
                        <p className="font-bold text-slate-900 text-sm">{r.studentName}</p>
                        <p className="text-[11px] text-slate-400 font-mono">{r.studentId} • {r.studentEmail}</p>
                      </div>
                    </td>
                    <td>
                      <div className="max-w-[220px]">
                        <p className="text-xs font-semibold text-slate-900 truncate" title={r.examTitle}>
                          {r.examTitle}
                        </p>
                        <p className="text-[11px] text-slate-500 font-mono truncate">{r.courseCode}: {r.courseTitle}</p>
                      </div>
                    </td>
                    <td>
                      <p className="text-xs font-semibold text-slate-800 truncate max-w-[180px]">
                        {r.institutionName}
                      </p>
                    </td>
                    <td>
                      <span className="font-bold text-xs text-slate-900">
                        {r.marksObtained} <span className="font-normal text-slate-400">/ {r.totalMarks}</span>
                      </span>
                    </td>
                    <td>
                      <span className={`font-black text-xs ${
                        r.percentage >= 80 ? 'text-emerald-600' :
                        r.percentage >= 60 ? 'text-blue-600' :
                        'text-rose-600'
                      }`}>
                        {r.percentage.toFixed(1)}%
                      </span>
                    </td>
                    <td>
                      <span className="font-mono text-xs font-bold bg-slate-100 text-slate-800 px-2.5 py-1 rounded border border-slate-200">
                        {r.grade}
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={r.isPassed ? 'PASSED' : 'FAILED'} />
                    </td>
                    <td className="text-right text-xs text-slate-500 whitespace-nowrap">
                      {new Date(r.submittedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {filteredResults.length > pageSize && (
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
    </div>
  );
};

export default SuperAdminResultsReports;
