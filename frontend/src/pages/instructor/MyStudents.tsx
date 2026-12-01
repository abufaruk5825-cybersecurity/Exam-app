import React, { useState, useEffect, useMemo } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { PageHeader, StatusBadge, EmptyState } from '../../components/ui';

export interface StudentRosterItem {
  id: string;
  studentId: string;
  name: string;
  email: string;
  courseId: string;
  courseName: string;
  courseCode: string;
  examsAttempted: number;
  averageScore: number;
  completionRate: number; // %
  lastActive: string;
  status: 'HONORS' | 'ACTIVE' | 'WARNING';
}

const DEFAULT_STUDENTS: StudentRosterItem[] = [
  {
    id: 'usr_stu_01',
    studentId: 'MIT-2025-081',
    name: 'Alex Rivera',
    email: 'student@oems.com',
    courseId: 'crs_01',
    courseName: 'Distributed Systems & Cloud Architecture',
    courseCode: 'CS-401',
    examsAttempted: 4,
    averageScore: 91.5,
    completionRate: 100,
    lastActive: '2026-11-28T09:15:00.000Z',
    status: 'HONORS',
  },
  {
    id: 'usr_stu_02',
    studentId: 'STAN-2025-119',
    name: 'Maya Lin',
    email: 'm.lin@stanford.edu',
    courseId: 'crs_02',
    courseName: 'Advanced Machine Learning & Deep Neural Nets',
    courseCode: 'CS-482',
    examsAttempted: 3,
    averageScore: 84.2,
    completionRate: 100,
    lastActive: '2026-11-28T08:40:00.000Z',
    status: 'ACTIVE',
  },
  {
    id: 'usr_stu_03',
    studentId: 'UCB-2024-904',
    name: 'James Wilson',
    email: 'j.wilson@berkeley.edu',
    courseId: 'crs_03',
    courseName: 'Data Structures & Algorithmic Analysis',
    courseCode: 'CS-201',
    examsAttempted: 5,
    averageScore: 56.4,
    completionRate: 80,
    lastActive: '2026-11-27T22:30:00.000Z',
    status: 'WARNING',
  },
  {
    id: 'usr_stu_04',
    studentId: 'MIT-2025-241',
    name: 'Sofia Chen',
    email: 's.chen@mit.edu',
    courseId: 'crs_01',
    courseName: 'Distributed Systems & Cloud Architecture',
    courseCode: 'CS-401',
    examsAttempted: 4,
    averageScore: 94.8,
    completionRate: 100,
    lastActive: '2026-11-27T20:10:00.000Z',
    status: 'HONORS',
  },
  {
    id: 'usr_stu_05',
    studentId: 'OXF-2025-052',
    name: 'Liam Davis',
    email: 'l.davis@oxford.ac.uk',
    courseId: 'crs_04',
    courseName: 'Quantum Information & Computation',
    courseCode: 'PHYS-510',
    examsAttempted: 2,
    averageScore: 78.0,
    completionRate: 100,
    lastActive: '2026-11-27T18:05:00.000Z',
    status: 'ACTIVE',
  },
  {
    id: 'usr_stu_06',
    studentId: 'MIT-2025-302',
    name: 'Marcus Holloway',
    email: 'm.holloway@mit.edu',
    courseId: 'crs_01',
    courseName: 'Distributed Systems & Cloud Architecture',
    courseCode: 'CS-401',
    examsAttempted: 3,
    averageScore: 68.5,
    completionRate: 75,
    lastActive: '2026-11-26T14:20:00.000Z',
    status: 'ACTIVE',
  },
  {
    id: 'usr_stu_07',
    studentId: 'STAN-2025-412',
    name: 'Daniel Kim',
    email: 'd.kim@stanford.edu',
    courseId: 'crs_02',
    courseName: 'Advanced Machine Learning & Deep Neural Nets',
    courseCode: 'CS-482',
    examsAttempted: 3,
    averageScore: 88.0,
    completionRate: 100,
    lastActive: '2026-11-27T14:30:00.000Z',
    status: 'ACTIVE',
  },
  {
    id: 'usr_stu_08',
    studentId: 'STAN-2025-509',
    name: 'Emma Watson',
    email: 'e.watson@stanford.edu',
    courseId: 'crs_02',
    courseName: 'Advanced Machine Learning & Deep Neural Nets',
    courseCode: 'CS-482',
    examsAttempted: 3,
    averageScore: 72.4,
    completionRate: 100,
    lastActive: '2026-11-26T16:00:00.000Z',
    status: 'ACTIVE',
  },
];

export const MyStudents: React.FC = () => {
  const [students, setStudents] = useState<StudentRosterItem[]>(DEFAULT_STUDENTS);
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedStudent, setSelectedStudent] = useState<StudentRosterItem | null>(null);

  useEffect(() => {
    // Non-blocking sync with backend students
    api.get('/users?role=STUDENT&limit=50')
      .then(res => {
        const raw = res.data?.data;
        const list = Array.isArray(raw) ? raw : (raw?.users || []);
        if (list.length > 0) {
          const mapped: StudentRosterItem[] = list.map((u: any, idx: number) => ({
            id: u.id,
            studentId: `STU-2025-${String(idx + 101).padStart(3, '0')}`,
            name: `${u.firstName} ${u.lastName}`,
            email: u.email,
            courseId: 'crs_01',
            courseName: 'Distributed Systems & Cloud Architecture',
            courseCode: 'CS-401',
            examsAttempted: 3,
            averageScore: 78.5,
            completionRate: 100,
            lastActive: u.updatedAt || new Date().toISOString(),
            status: 'ACTIVE',
          }));
          setStudents(mapped);
        }
      })
      .catch(() => {});
  }, []);

  const coursesList = useMemo(() => {
    const map = new Map<string, string>();
    students.forEach(s => map.set(s.courseId, `${s.courseCode}: ${s.courseName}`));
    return Array.from(map.entries()).map(([id, label]) => ({ id, label }));
  }, [students]);

  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const matchSearch =
        search === '' ||
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.email.toLowerCase().includes(search.toLowerCase()) ||
        s.studentId.toLowerCase().includes(search.toLowerCase());

      const matchCourse = courseFilter === 'ALL' || s.courseId === courseFilter;
      const matchStatus = statusFilter === 'ALL' || s.status === statusFilter;

      return matchSearch && matchCourse && matchStatus;
    });
  }, [students, search, courseFilter, statusFilter]);

  const exportCSV = () => {
    const headers = ['Student ID', 'Full Name', 'Email', 'Course Code', 'Course Title', 'Exams Taken', 'Average Score', 'Completion %', 'Status'];
    const rows = filteredStudents.map(s => [
      s.studentId,
      s.name,
      s.email,
      s.courseCode,
      s.courseName,
      s.examsAttempted,
      `${s.averageScore}%`,
      `${s.completionRate}%`,
      s.status,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.map(x => `"${x}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `instructor_students_roster_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Student roster exported to CSV');
  };

  const getStatusBadge = (status: StudentRosterItem['status']) => {
    switch (status) {
      case 'HONORS':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">Honors (&gt;90%)</span>;
      case 'ACTIVE':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">Good Standing</span>;
      case 'WARNING':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">At Risk (&lt;60%)</span>;
    }
  };

  return (
    <div className="space-y-6 max-w-full">
      {/* ── Page Header ────────────────────────────────────────────── */}
      <PageHeader
        title="My Students"
        subtitle="Manage enrolled students across your assigned academic courses, monitor attendance, and review individual examination performance records."
        actions={
          <div className="flex items-center gap-2.5">
            <button
              onClick={exportCSV}
              className="btn btn-secondary btn-sm flex items-center gap-1.5"
            >
              <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>Export Roster (CSV)</span>
            </button>
          </div>
        }
      />

      {/* ── Metric Summary Strip ────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4 min-w-0">
        <div className="card p-4 border-l-4 border-l-indigo-600">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Students</span>
          <p className="text-2xl font-black text-slate-900 mt-1">{students.length}</p>
          <span className="text-[10px] text-indigo-600 font-medium">Active enrolled seats</span>
        </div>
        <div className="card p-4 border-l-4 border-l-emerald-600">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Honors List</span>
          <p className="text-2xl font-black text-emerald-700 mt-1">
            {students.filter(s => s.status === 'HONORS').length}
          </p>
          <span className="text-[10px] text-emerald-600 font-medium">GPA benchmark &gt;90%</span>
        </div>
        <div className="card p-4 border-l-4 border-l-blue-600">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Avg Completion</span>
          <p className="text-2xl font-black text-blue-700 mt-1">96.8%</p>
          <span className="text-[10px] text-blue-600 font-medium">Submitted assignments</span>
        </div>
        <div className="card p-4 border-l-4 border-l-rose-500">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">At Risk</span>
          <p className="text-2xl font-black text-rose-700 mt-1">
            {students.filter(s => s.status === 'WARNING').length}
          </p>
          <span className="text-[10px] text-rose-600 font-medium">Requires intervention</span>
        </div>
      </div>

      {/* ── Filters & Search Toolbar ─────────────────────────────────── */}
      <div className="card p-4 min-w-0">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="flex flex-1 flex-col sm:flex-row gap-2.5 w-full">
            <div className="relative flex-1 min-w-[200px]">
              <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search candidate name, email, or student ID…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="input pl-9 text-xs sm:text-sm w-full bg-white"
              />
            </div>

            <select
              value={courseFilter}
              onChange={e => setCourseFilter(e.target.value)}
              className="select text-xs sm:text-sm w-full sm:w-64 bg-white"
            >
              <option value="ALL">All Enrolled Courses</option>
              {coursesList.map(c => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="select text-xs sm:text-sm w-full sm:w-36 bg-white"
            >
              <option value="ALL">All Standings</option>
              <option value="HONORS">Honors</option>
              <option value="ACTIVE">Good Standing</option>
              <option value="WARNING">At Risk</option>
            </select>
          </div>

          <span className="text-xs text-slate-500 font-semibold whitespace-nowrap self-end sm:self-center">
            Showing {filteredStudents.length} of {students.length} students
          </span>
        </div>
      </div>

      {/* ── Table Card ──────────────────────────────────────────────── */}
      <div className="card overflow-hidden">
        {filteredStudents.length === 0 ? (
          <EmptyState
            title="No students found"
            description="No candidate accounts matched your search terms."
            action={
              <button
                onClick={() => { setSearch(''); setCourseFilter('ALL'); setStatusFilter('ALL'); }}
                className="btn btn-outline btn-sm"
              >
                Reset Filters
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto min-w-0">
            <table className="table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Student ID</th>
                  <th>Enrolled Course</th>
                  <th>Exams Taken</th>
                  <th>Avg Score</th>
                  <th>Completion Rate</th>
                  <th>Academic Standing</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map(student => (
                  <tr key={student.id} className="hover:bg-slate-50/70 transition">
                    <td>
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 font-bold text-xs flex items-center justify-center flex-shrink-0">
                          {student.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900 leading-snug">{student.name}</p>
                          <p className="text-[11px] text-slate-400">{student.email}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="font-mono text-xs text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                        {student.studentId}
                      </span>
                    </td>
                    <td>
                      <div>
                        <span className="badge badge-blue text-[10px] mr-1">{student.courseCode}</span>
                        <span className="text-xs font-medium text-slate-700">{student.courseName}</span>
                      </div>
                    </td>
                    <td className="text-xs font-semibold text-slate-700">
                      {student.examsAttempted} assessments
                    </td>
                    <td>
                      <span className={`text-xs font-black ${
                        student.averageScore >= 85 ? 'text-emerald-600' :
                        student.averageScore >= 65 ? 'text-blue-600' : 'text-rose-600'
                      }`}>
                        {student.averageScore}%
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div
                            className="bg-primary-600 h-full rounded-full"
                            style={{ width: `${student.completionRate}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-slate-600">{student.completionRate}%</span>
                      </div>
                    </td>
                    <td>
                      {getStatusBadge(student.status)}
                    </td>
                    <td className="text-right">
                      <button
                        onClick={() => setSelectedStudent(student)}
                        className="btn btn-outline btn-xs"
                      >
                        Performance
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Student Performance History Modal ──────────────────────── */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary-100 text-primary-700 font-black text-base flex items-center justify-center flex-shrink-0">
                  {selectedStudent.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">{selectedStudent.name}</h3>
                  <p className="text-xs text-slate-500">{selectedStudent.email} • ID: {selectedStudent.studentId}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedStudent(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4 my-4">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Enrolled Course:</span>
                  <span className="font-bold text-slate-800">{selectedStudent.courseCode} - {selectedStudent.courseName}</span>
                </div>
                <div className="flex items-center justify-between text-xs mt-1.5">
                  <span className="text-slate-500">Cumulative Average Score:</span>
                  <span className="font-bold text-emerald-600">{selectedStudent.averageScore}%</span>
                </div>
                <div className="flex items-center justify-between text-xs mt-1.5">
                  <span className="text-slate-500">Academic Standing:</span>
                  <span>{getStatusBadge(selectedStudent.status)}</span>
                </div>
              </div>

              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Assessment Score Breakdown</h4>
              <div className="space-y-2">
                <div className="p-3 rounded-xl border border-slate-100 bg-white flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-800 block">Quiz 1: Distributed Memory Models</span>
                    <span className="text-[10px] text-slate-400">Completed on Nov 10, 2026</span>
                  </div>
                  <span className="font-black text-slate-900 text-sm">48 / 50 (96%)</span>
                </div>
                <div className="p-3 rounded-xl border border-slate-100 bg-white flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-800 block">Midterm Assessment: Consensus Protocols</span>
                    <span className="text-[10px] text-slate-400">Completed on Nov 20, 2026</span>
                  </div>
                  <span className="font-black text-slate-900 text-sm">86 / 100 (86%)</span>
                </div>
                <div className="p-3 rounded-xl border border-slate-100 bg-white flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-800 block">Diagnostic Problem Set: Vector Clocks</span>
                    <span className="text-[10px] text-slate-400">Completed on Nov 25, 2026</span>
                  </div>
                  <span className="font-black text-slate-900 text-sm">29 / 30 (96.7%)</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                onClick={() => setSelectedStudent(null)}
                className="btn btn-secondary btn-sm"
              >
                Close Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyStudents;
