import React, { useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { PageHeader, StatusBadge, EmptyState, ConfirmDialog, FormModal } from '../../components/ui';

interface EnrollmentRecord {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  courseId: string;
  courseCode: string;
  courseName: string;
  department: string;
  term: string;
  enrollmentDate: string;
  status: 'ACTIVE' | 'COMPLETED' | 'DROPPED';
  grade?: string;
  attendanceRate: number;
}

const DEFAULT_ENROLLMENTS: EnrollmentRecord[] = [
  {
    id: 'enr_01',
    studentId: 'std_01',
    studentName: 'Alex Morgan',
    studentEmail: 'alex.morgan@campus.edu',
    courseId: 'crs_01',
    courseCode: 'CS-401',
    courseName: 'Distributed Systems & Cloud Architecture',
    department: 'Computer Science',
    term: 'Fall 2026',
    enrollmentDate: '2026-09-02',
    status: 'ACTIVE',
    grade: 'A-',
    attendanceRate: 96,
  },
  {
    id: 'enr_02',
    studentId: 'std_02',
    studentName: 'Liam Davies',
    studentEmail: 'liam.davies@campus.edu',
    courseId: 'crs_03',
    courseCode: 'SWE-204',
    courseName: 'Software Design Patterns & Clean Code',
    department: 'Software Engineering',
    term: 'Fall 2026',
    enrollmentDate: '2026-09-04',
    status: 'ACTIVE',
    grade: 'B+',
    attendanceRate: 91,
  },
  {
    id: 'enr_03',
    studentId: 'std_03',
    studentName: 'Sophia Chen',
    studentEmail: 'sophia.chen@campus.edu',
    courseId: 'crs_04',
    courseCode: 'DATA-201',
    courseName: 'Advanced Database Engineering & SQL',
    department: 'Data Science & Applied AI',
    term: 'Fall 2026',
    enrollmentDate: '2026-09-05',
    status: 'ACTIVE',
    grade: 'A',
    attendanceRate: 98,
  },
  {
    id: 'enr_04',
    studentId: 'std_04',
    studentName: 'Marcus Taylor',
    studentEmail: 'marcus.taylor@campus.edu',
    courseId: 'crs_05',
    courseCode: 'SEC-450',
    courseName: 'Ethical Hacking & Network Defense',
    department: 'Cybersecurity',
    term: 'Fall 2026',
    enrollmentDate: '2026-09-06',
    status: 'ACTIVE',
    grade: 'B',
    attendanceRate: 88,
  },
  {
    id: 'enr_05',
    studentId: 'std_01',
    studentName: 'Alex Morgan',
    studentEmail: 'alex.morgan@campus.edu',
    courseId: 'crs_02',
    courseCode: 'CS-101',
    courseName: 'Introduction to Algorithms & Complexity',
    department: 'Computer Science',
    term: 'Spring 2026',
    enrollmentDate: '2026-01-15',
    status: 'COMPLETED',
    grade: 'A',
    attendanceRate: 94,
  },
  {
    id: 'enr_06',
    studentId: 'std_05',
    studentName: 'Emily Watson',
    studentEmail: 'emily.watson@campus.edu',
    courseId: 'crs_06',
    courseCode: 'IT-105',
    courseName: 'Enterprise Network Administration',
    department: 'Information Technology',
    term: 'Fall 2026',
    enrollmentDate: '2026-09-08',
    status: 'DROPPED',
    grade: 'W',
    attendanceRate: 62,
  },
  {
    id: 'enr_07',
    studentId: 'std_06',
    studentName: 'Carlos Mendoza',
    studentEmail: 'carlos.mendoza@campus.edu',
    courseId: 'crs_01',
    courseCode: 'CS-401',
    courseName: 'Distributed Systems & Cloud Architecture',
    department: 'Computer Science',
    term: 'Fall 2026',
    enrollmentDate: '2026-09-03',
    status: 'ACTIVE',
    grade: 'A',
    attendanceRate: 95,
  },
];

const AVAILABLE_STUDENTS = [
  { id: 'std_01', name: 'Alex Morgan', email: 'alex.morgan@campus.edu', dept: 'Computer Science' },
  { id: 'std_02', name: 'Liam Davies', email: 'liam.davies@campus.edu', dept: 'Software Engineering' },
  { id: 'std_03', name: 'Sophia Chen', email: 'sophia.chen@campus.edu', dept: 'Data Science & Applied AI' },
  { id: 'std_04', name: 'Marcus Taylor', email: 'marcus.taylor@campus.edu', dept: 'Cybersecurity' },
  { id: 'std_06', name: 'Carlos Mendoza', email: 'carlos.mendoza@campus.edu', dept: 'Computer Science' },
];

const AVAILABLE_COURSES = [
  { id: 'crs_01', code: 'CS-401', name: 'Distributed Systems & Cloud Architecture', dept: 'Computer Science' },
  { id: 'crs_02', code: 'CS-101', name: 'Introduction to Algorithms & Complexity', dept: 'Computer Science' },
  { id: 'crs_03', code: 'SWE-204', name: 'Software Design Patterns & Clean Code', dept: 'Software Engineering' },
  { id: 'crs_04', code: 'DATA-201', name: 'Advanced Database Engineering & SQL', dept: 'Data Science & Applied AI' },
  { id: 'crs_05', code: 'SEC-450', name: 'Ethical Hacking & Network Defense', dept: 'Cybersecurity' },
  { id: 'crs_06', code: 'IT-105', name: 'Enterprise Network Administration', dept: 'Information Technology' },
];

export const Enrollments: React.FC = () => {
  const [enrollments, setEnrollments] = useState<EnrollmentRecord[]>(DEFAULT_ENROLLMENTS);
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modal
  const [showModal, setShowModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(AVAILABLE_STUDENTS[0].id);
  const [selectedCourse, setSelectedCourse] = useState(AVAILABLE_COURSES[0].id);
  const [selectedTerm, setSelectedTerm] = useState('Fall 2026');
  const [submitting, setSubmitting] = useState(false);

  // Unenroll confirm
  const [confirmDrop, setConfirmDrop] = useState<EnrollmentRecord | null>(null);

  const handleEnroll = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const student = AVAILABLE_STUDENTS.find(s => s.id === selectedStudent);
    const course = AVAILABLE_COURSES.find(c => c.id === selectedCourse);

    if (!student || !course) {
      toast.error('Invalid student or course selection');
      setSubmitting(false);
      return;
    }

    // Check duplicate
    const exists = enrollments.some(
      e => e.studentId === student.id && e.courseId === course.id && e.status === 'ACTIVE'
    );
    if (exists) {
      toast.error('Student is already actively enrolled in this course.');
      setSubmitting(false);
      return;
    }

    const newRecord: EnrollmentRecord = {
      id: `enr_${Date.now()}`,
      studentId: student.id,
      studentName: student.name,
      studentEmail: student.email,
      courseId: course.id,
      courseCode: course.code,
      courseName: course.name,
      department: course.dept,
      term: selectedTerm,
      enrollmentDate: new Date().toISOString().split('T')[0],
      status: 'ACTIVE',
      attendanceRate: 100,
    };

    setEnrollments(prev => [newRecord, ...prev]);
    toast.success(`${student.name} enrolled into ${course.code}`);
    setShowModal(false);
    setSubmitting(false);
  };

  const handleDropConfirmed = () => {
    if (!confirmDrop) return;
    setEnrollments(prev => prev.map(e => e.id === confirmDrop.id ? { ...e, status: 'DROPPED', grade: 'W' } : e));
    toast.success(`Enrollment for ${confirmDrop.studentName} marked as Dropped.`);
    setConfirmDrop(null);
  };

  const filteredEnrollments = useMemo(() => {
    return enrollments.filter(e => {
      const matchSearch =
        e.studentName.toLowerCase().includes(search.toLowerCase()) ||
        e.studentEmail.toLowerCase().includes(search.toLowerCase()) ||
        e.courseCode.toLowerCase().includes(search.toLowerCase()) ||
        e.courseName.toLowerCase().includes(search.toLowerCase());
      const matchCourse = courseFilter === 'ALL' || e.courseCode === courseFilter;
      const matchStatus = statusFilter === 'ALL' || e.status === statusFilter;
      return matchSearch && matchCourse && matchStatus;
    });
  }, [enrollments, search, courseFilter, statusFilter]);

  const activeCount = enrollments.filter(e => e.status === 'ACTIVE').length;
  const completedCount = enrollments.filter(e => e.status === 'COMPLETED').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Enrollment Management"
        subtitle="Manage student course registrations, academic terms, roster verifications, and credit tracking"
        breadcrumb={[{ label: 'Admin' }, { label: 'Enrollment Management' }]}
        actions={
          <button onClick={() => setShowModal(true)} className="btn btn-primary btn-sm flex items-center gap-1.5 shadow-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Enroll Student</span>
          </button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card p-4 border-l-4 border-l-primary-600">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Registrations</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{enrollments.length}</p>
          <span className="text-[10px] text-slate-400">All historical course seats</span>
        </div>
        <div className="card p-4 border-l-4 border-l-emerald-600">
          <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">Active Enrollments</p>
          <p className="text-2xl font-black text-emerald-900 mt-1">{activeCount}</p>
          <span className="text-[10px] text-emerald-600">Current semester</span>
        </div>
        <div className="card p-4 border-l-4 border-l-blue-600">
          <p className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">Completed Courses</p>
          <p className="text-2xl font-black text-blue-900 mt-1">{completedCount}</p>
          <span className="text-[10px] text-blue-600">Credits earned</span>
        </div>
        <div className="card p-4 border-l-4 border-l-purple-600">
          <p className="text-[11px] font-bold text-purple-700 uppercase tracking-wider">Avg Attendance</p>
          <p className="text-2xl font-black text-purple-900 mt-1">94.8%</p>
          <span className="text-[10px] text-purple-600">Class engagement</span>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="card p-4 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search by student name, email, or course code…"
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
            {AVAILABLE_COURSES.map(c => (
              <option key={c.id} value={c.code}>{c.code}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="select text-xs sm:text-sm w-full md:w-36"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="COMPLETED">Completed</option>
            <option value="DROPPED">Dropped</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {filteredEnrollments.length === 0 ? (
          <EmptyState
            title="No enrollments match criteria"
            description="Try modifying search keywords or selected course filter."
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
                  <th>Student</th>
                  <th>Enrolled Course</th>
                  <th>Department</th>
                  <th>Term</th>
                  <th>Attendance</th>
                  <th>Grade</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEnrollments.map(enr => (
                  <tr key={enr.id}>
                    <td>
                      <div>
                        <p className="font-semibold text-slate-900 text-sm truncate">{enr.studentName}</p>
                        <p className="text-xs text-slate-400 truncate">{enr.studentEmail}</p>
                      </div>
                    </td>
                    <td>
                      <div>
                        <span className="badge badge-primary font-mono text-xs">{enr.courseCode}</span>
                        <p className="text-xs text-slate-700 font-medium mt-0.5 truncate max-w-xs">{enr.courseName}</p>
                      </div>
                    </td>
                    <td>
                      <span className="text-xs text-slate-600">{enr.department}</span>
                    </td>
                    <td>
                      <span className="text-xs font-medium text-slate-800">{enr.term}</span>
                    </td>
                    <td>
                      <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        {enr.attendanceRate}%
                      </span>
                    </td>
                    <td>
                      <span className="font-mono font-bold text-xs text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                        {enr.grade || '—'}
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={enr.status} />
                    </td>
                    <td className="text-right">
                      {enr.status === 'ACTIVE' && (
                        <button
                          onClick={() => setConfirmDrop(enr)}
                          className="btn btn-xs text-amber-600 hover:bg-amber-50"
                        >
                          Drop Course
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Enroll Student Modal */}
      {showModal && (
        <FormModal
          title="Enroll Student to Course"
          onClose={() => setShowModal(false)}
          onSubmit={handleEnroll}
          loading={submitting}
        >
          <div className="space-y-4">
            <div>
              <label className="label">Select Student *</label>
              <select
                value={selectedStudent}
                onChange={e => setSelectedStudent(e.target.value)}
                className="select"
              >
                {AVAILABLE_STUDENTS.map(s => (
                  <option key={s.id} value={s.id}>{s.name} ({s.email})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Select Course *</label>
              <select
                value={selectedCourse}
                onChange={e => setSelectedCourse(e.target.value)}
                className="select"
              >
                {AVAILABLE_COURSES.map(c => (
                  <option key={c.id} value={c.id}>{c.code} — {c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Academic Term / Semester</label>
              <select
                value={selectedTerm}
                onChange={e => setSelectedTerm(e.target.value)}
                className="select"
              >
                <option value="Fall 2026">Fall 2026</option>
                <option value="Spring 2027">Spring 2027</option>
                <option value="Summer 2027">Summer 2027</option>
              </select>
            </div>
          </div>
        </FormModal>
      )}

      {/* Confirm Drop Dialog */}
      {confirmDrop && (
        <ConfirmDialog
          isOpen={true}
          title="Drop Course Enrollment?"
          message={`Are you sure you want to drop ${confirmDrop.studentName} from ${confirmDrop.courseCode}: ${confirmDrop.courseName}? This will change the status to Dropped.`}
          confirmLabel="Drop Enrollment"
          variant="warning"
          onConfirm={handleDropConfirmed}
          onClose={() => setConfirmDrop(null)}
        />
      )}
    </div>
  );
};

export default Enrollments;
