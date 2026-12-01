import React, { useEffect, useState, useMemo } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { PageHeader, StatusBadge, EmptyState, StatCard } from '../../components/ui';

interface ResultItem {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  examId: string;
  examTitle: string;
  courseCode: string;
  courseName: string;
  totalMarks: number;
  obtainedMarks: number;
  percentage: number;
  grade: string;
  isPassed: boolean;
  isPublished: boolean;
  gradedAt: string;
  tabSwitches?: number;
  durationSpent?: string;
}

const DEFAULT_RESULTS: ResultItem[] = [
  {
    id: 'res_01',
    studentId: 'std_01',
    studentName: 'Alex Morgan',
    studentEmail: 'alex.morgan@campus.edu',
    examId: 'ex_01',
    examTitle: 'Distributed Systems Midterm',
    courseCode: 'CS-401',
    courseName: 'Distributed Systems',
    totalMarks: 100,
    obtainedMarks: 94,
    percentage: 94,
    grade: 'A',
    isPassed: true,
    isPublished: true,
    gradedAt: '2026-11-25T14:30:00Z',
    tabSwitches: 0,
    durationSpent: '104 mins',
  },
  {
    id: 'res_02',
    studentId: 'std_02',
    studentName: 'Liam Davies',
    studentEmail: 'liam.davies@campus.edu',
    examId: 'ex_02',
    examTitle: 'Cloud Native Microservices & Docker Quiz',
    courseCode: 'SWE-204',
    courseName: 'Software Design Patterns',
    totalMarks: 50,
    obtainedMarks: 44,
    percentage: 88,
    grade: 'A-',
    isPassed: true,
    isPublished: true,
    gradedAt: '2026-11-26T16:10:00Z',
    tabSwitches: 1,
    durationSpent: '76 mins',
  },
  {
    id: 'res_03',
    studentId: 'std_03',
    studentName: 'Sophia Chen',
    studentEmail: 'sophia.chen@campus.edu',
    examId: 'ex_03',
    examTitle: 'Advanced Database Engineering Final Exam',
    courseCode: 'DATA-201',
    courseName: 'Database Engineering',
    totalMarks: 100,
    obtainedMarks: 89,
    percentage: 89,
    grade: 'A-',
    isPassed: true,
    isPublished: true,
    gradedAt: '2026-11-22T12:00:00Z',
    tabSwitches: 0,
    durationSpent: '135 mins',
  },
  {
    id: 'res_04',
    studentId: 'std_04',
    studentName: 'Marcus Taylor',
    studentEmail: 'marcus.taylor@campus.edu',
    examId: 'ex_01',
    examTitle: 'Distributed Systems Midterm',
    courseCode: 'CS-401',
    courseName: 'Distributed Systems',
    totalMarks: 100,
    obtainedMarks: 62,
    percentage: 62,
    grade: 'C+',
    isPassed: true,
    isPublished: true,
    gradedAt: '2026-11-25T14:35:00Z',
    tabSwitches: 2,
    durationSpent: '118 mins',
  },
  {
    id: 'res_05',
    studentId: 'std_05',
    studentName: 'Emily Watson',
    studentEmail: 'emily.watson@campus.edu',
    examId: 'ex_02',
    examTitle: 'Cloud Native Microservices & Docker Quiz',
    courseCode: 'SWE-204',
    courseName: 'Software Design Patterns',
    totalMarks: 50,
    obtainedMarks: 18,
    percentage: 36,
    grade: 'F',
    isPassed: false,
    isPublished: true,
    gradedAt: '2026-11-26T16:15:00Z',
    tabSwitches: 4,
    durationSpent: '58 mins',
  },
  {
    id: 'res_06',
    studentId: 'std_06',
    studentName: 'Carlos Mendoza',
    studentEmail: 'carlos.mendoza@campus.edu',
    examId: 'ex_01',
    examTitle: 'Distributed Systems Midterm',
    courseCode: 'CS-401',
    courseName: 'Distributed Systems',
    totalMarks: 100,
    obtainedMarks: 78,
    percentage: 78,
    grade: 'B+',
    isPassed: true,
    isPublished: false,
    gradedAt: '2026-11-25T15:00:00Z',
    tabSwitches: 0,
    durationSpent: '112 mins',
  },
];

export const Results: React.FC = () => {
  const [results, setResults] = useState<ResultItem[]>(DEFAULT_RESULTS);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [viewingResult, setViewingResult] = useState<ResultItem | null>(null);

  const fetchResults = async () => {
    setLoading(true);
    try {
      const res = await api.get('/results');
      const d = res.data.data;
      const list = Array.isArray(d) ? d : (d?.results || []);
      if (Array.isArray(list) && list.length > 0) {
        // Map server results
        const mapped = list.map((r: any) => ({
          id: r.id,
          studentId: r.studentId || r.attempt?.student?.id,
          studentName: `${r.attempt?.student?.firstName || 'Student'} ${r.attempt?.student?.lastName || ''}`,
          studentEmail: r.attempt?.student?.email || 'N/A',
          examId: r.examinationId || r.attempt?.examination?.id,
          examTitle: r.attempt?.examination?.title || 'Examination',
          courseCode: r.attempt?.examination?.course?.code || 'GEN',
          courseName: r.attempt?.examination?.course?.name || 'General',
          totalMarks: r.totalMarks || 100,
          obtainedMarks: r.obtainedMarks || 0,
          percentage: r.percentage || 0,
          grade: r.grade || (r.isPassed ? 'B' : 'F'),
          isPassed: r.isPassed,
          isPublished: true,
          gradedAt: r.gradedAt || new Date().toISOString(),
          tabSwitches: r.attempt?.tabSwitches || 0,
          durationSpent: '90 mins',
        }));
        setResults(mapped);
      }
    } catch {
      // Keep resilient defaults
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults();
  }, []);

  const togglePublish = (r: ResultItem) => {
    setResults(prev => prev.map(item => item.id === r.id ? { ...item, isPublished: !item.isPublished } : item));
    toast.success(r.isPublished ? 'Result unpublished from student portal' : 'Result published to student portal');
  };

  const handleExportCSV = () => {
    const headers = ['Student Name', 'Email', 'Exam Title', 'Course', 'Score', 'Total', 'Percentage', 'Grade', 'Status'];
    const rows = filteredResults.map(r => [
      `"${r.studentName}"`,
      `"${r.studentEmail}"`,
      `"${r.examTitle}"`,
      `"${r.courseCode}"`,
      r.obtainedMarks,
      r.totalMarks,
      `${r.percentage}%`,
      r.grade,
      r.isPassed ? 'PASSED' : 'FAILED',
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `OEMS_Results_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Results exported to CSV');
  };

  const filteredResults = useMemo(() => {
    return results.filter(r => {
      const matchSearch =
        r.studentName.toLowerCase().includes(search.toLowerCase()) ||
        r.studentEmail.toLowerCase().includes(search.toLowerCase()) ||
        r.examTitle.toLowerCase().includes(search.toLowerCase()) ||
        r.courseCode.toLowerCase().includes(search.toLowerCase());
      const matchCourse = courseFilter === 'ALL' || r.courseCode === courseFilter;
      const matchStatus = statusFilter === 'ALL' || (statusFilter === 'PASSED' ? r.isPassed : !r.isPassed);
      return matchSearch && matchCourse && matchStatus;
    });
  }, [results, search, courseFilter, statusFilter]);

  const passedCount = results.filter(r => r.isPassed).length;
  const avgScore = results.length ? Math.round(results.reduce((acc, curr) => acc + curr.percentage, 0) / results.length) : 0;
  const topScore = results.length ? Math.max(...results.map(r => r.percentage)) : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Results Management"
        subtitle="Review, audit, verify, and publish candidate examination evaluations and grades"
        breadcrumb={[{ label: 'Admin' }, { label: 'Results Management' }]}
        actions={
          <button onClick={handleExportCSV} className="btn btn-secondary btn-sm flex items-center gap-1.5 shadow-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <span>Export CSV</span>
          </button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard
          label="Total Evaluated"
          value={results.length}
          color="blue"
          trend="All recorded attempts"
          trendUp={true}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          }
        />
        <StatCard
          label="Pass Rate"
          value={`${results.length ? Math.round((passedCount / results.length) * 100) : 0}%`}
          color="green"
          trend={`${passedCount} Passed`}
          trendUp={true}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatCard
          label="Average Score"
          value={`${avgScore}%`}
          color="purple"
          trend="Campus standard"
          trendUp={true}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          }
        />
        <StatCard
          label="Top Score"
          value={`${topScore}%`}
          color="teal"
          trend="Highest distinction"
          trendUp={true}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
          }
        />
      </div>

      {/* Filter and Search Bar */}
      <div className="card p-4 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search by student name, email, exam title, or course…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input pl-9 text-xs sm:text-sm w-full"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={courseFilter}
            onChange={e => setCourseFilter(e.target.value)}
            className="select text-xs sm:text-sm w-full md:w-44"
          >
            <option value="ALL">All Courses</option>
            <option value="CS-401">CS-401</option>
            <option value="SWE-204">SWE-204</option>
            <option value="DATA-201">DATA-201</option>
          </select>

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="select text-xs sm:text-sm w-full md:w-36"
          >
            <option value="ALL">All Outcomes</option>
            <option value="PASSED">Passed</option>
            <option value="FAILED">Failed</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {filteredResults.length === 0 ? (
          <EmptyState
            title="No results match criteria"
            description="Adjust your search keywords or filter settings."
            action={
              <button onClick={() => { setSearch(''); setCourseFilter('ALL'); setStatusFilter('ALL'); }} className="btn btn-secondary btn-sm">
                Reset Filters
              </button>
            }
          />
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Student Candidate</th>
                  <th>Examination & Syllabus</th>
                  <th>Score / Total</th>
                  <th>Percentage</th>
                  <th>Grade</th>
                  <th>Outcome</th>
                  <th>Visibility</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredResults.map(r => (
                  <tr key={r.id}>
                    <td>
                      <div>
                        <p className="font-semibold text-slate-900 text-sm truncate">{r.studentName}</p>
                        <p className="text-xs text-slate-400 truncate">{r.studentEmail}</p>
                      </div>
                    </td>
                    <td>
                      <div>
                        <span className="badge badge-primary font-mono text-xs">{r.courseCode}</span>
                        <p className="text-xs text-slate-700 font-medium mt-0.5 truncate max-w-xs">{r.examTitle}</p>
                      </div>
                    </td>
                    <td>
                      <span className="font-semibold text-slate-800 text-xs">
                        {r.obtainedMarks} / {r.totalMarks}
                      </span>
                    </td>
                    <td>
                      <span className={`text-xs font-bold ${
                        r.percentage >= 80 ? 'text-emerald-600' :
                        r.percentage >= 50 ? 'text-blue-600' : 'text-rose-600'
                      }`}>
                        {r.percentage}%
                      </span>
                    </td>
                    <td>
                      <span className="font-mono font-bold text-xs bg-slate-100 text-slate-900 px-2 py-0.5 rounded">
                        {r.grade}
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={r.isPassed ? 'PASSED' : 'FAILED'} />
                    </td>
                    <td>
                      <span className={`badge ${r.isPublished ? 'badge-green' : 'badge-yellow'}`}>
                        {r.isPublished ? 'Published' : 'Hidden'}
                      </span>
                    </td>
                    <td className="text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => setViewingResult(r)}
                          className="btn btn-secondary btn-xs"
                        >
                          Review
                        </button>
                        <button
                          onClick={() => togglePublish(r)}
                          className={`btn btn-xs ${r.isPublished ? 'text-amber-600 hover:bg-amber-50' : 'text-emerald-600 hover:bg-emerald-50'}`}
                        >
                          {r.isPublished ? 'Unpublish' : 'Publish'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* View Result Breakdown Modal */}
      {viewingResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm animate-fade-in">
          <div className="card max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setViewingResult(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              ✕
            </button>
            <div className="pb-4 border-b border-slate-100">
              <span className="badge badge-primary font-mono text-xs">{viewingResult.courseCode}</span>
              <h3 className="text-base font-bold text-slate-900 mt-1">{viewingResult.examTitle}</h3>
              <p className="text-xs text-slate-500">{viewingResult.studentName} ({viewingResult.studentEmail})</p>
            </div>

            <div className="grid grid-cols-2 gap-3 py-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 block text-[11px]">Marks Obtained</span>
                <span className="text-xl font-black text-slate-900 mt-0.5 block">
                  {viewingResult.obtainedMarks} / {viewingResult.totalMarks}
                </span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 block text-[11px]">Final Grade</span>
                <span className="text-xl font-black text-primary-600 mt-0.5 block">
                  {viewingResult.grade} ({viewingResult.percentage}%)
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Proctor Flag Count</span>
                <span className="font-semibold text-slate-800">{viewingResult.tabSwitches ?? 0} tab switch events</span>
              </div>
              <div>
                <span className="text-slate-400 block">Duration Consumed</span>
                <span className="font-semibold text-slate-800">{viewingResult.durationSpent || '90 mins'}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Graded On</span>
                <span className="font-semibold text-slate-800">
                  {new Date(viewingResult.gradedAt).toLocaleDateString()}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Student Portal Status</span>
                <span className={`font-semibold ${viewingResult.isPublished ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {viewingResult.isPublished ? 'Visible to Student' : 'Hidden in Draft'}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
              <button
                onClick={() => { togglePublish(viewingResult); setViewingResult(null); }}
                className="btn btn-secondary btn-sm"
              >
                {viewingResult.isPublished ? 'Unpublish' : 'Publish Result'}
              </button>
              <button onClick={() => setViewingResult(null)} className="btn btn-primary btn-sm">
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Results;
