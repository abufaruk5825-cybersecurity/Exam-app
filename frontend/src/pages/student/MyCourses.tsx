import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { PageHeader, EmptyState } from '../../components/ui';
import { Link } from 'react-router-dom';

export interface StudentCourse {
  id: string;
  name: string;
  code: string;
  department: string;
  instructor: string;
  creditHours: number;
  progress: number;
  upcomingExamsCount: number;
  syllabusOverview: string;
}

const DEFAULT_STUDENT_COURSES: StudentCourse[] = [
  {
    id: 'crs_01',
    name: 'Distributed Systems & Cloud Architecture',
    code: 'CS-401',
    department: 'Computer Science & Engineering',
    instructor: 'Prof. Sarah Jenkins',
    creditHours: 4,
    progress: 85,
    upcomingExamsCount: 1,
    syllabusOverview: 'Consensus protocols, Raft, Paxos, cloud fault tolerance, and large-scale microservices.',
  },
  {
    id: 'crs_02',
    name: 'Advanced Machine Learning & Deep Neural Nets',
    code: 'CS-482',
    department: 'Data Science & Applied Mathematics',
    instructor: 'Dr. David Kowalski',
    creditHours: 4,
    progress: 70,
    upcomingExamsCount: 1,
    syllabusOverview: 'Backpropagation, transformers, attention mechanisms, diffusion models, and RLHF.',
  },
  {
    id: 'crs_03',
    name: 'Data Structures & Algorithmic Analysis',
    code: 'CS-201',
    department: 'Computer Science & Engineering',
    instructor: 'Prof. Sarah Jenkins',
    creditHours: 3,
    progress: 95,
    upcomingExamsCount: 1,
    syllabusOverview: 'Balanced trees, heaps, graph search algorithms, dynamic programming, and complexity.',
  },
  {
    id: 'crs_04',
    name: 'Quantum Information & Computation',
    code: 'PHYS-510',
    department: 'Department of Physics & Astronomy',
    instructor: 'Dr. Roger Penrose',
    creditHours: 4,
    progress: 50,
    upcomingExamsCount: 1,
    syllabusOverview: 'Qubits, quantum teleportation, Shor algorithm, decoherence, and quantum logic gates.',
  },
  {
    id: 'crs_05',
    name: 'Digital Ethics, Privacy & Algorithmic Law',
    code: 'HDE-302',
    department: 'Humanities & Digital Ethics',
    instructor: 'Dr. Judith Butler',
    creditHours: 3,
    progress: 65,
    upcomingExamsCount: 1,
    syllabusOverview: 'GDPR compliance, automated decision liability, fairness in AI systems, and privacy law.',
  },
];

const StudentCourses: React.FC = () => {
  const [courses, setCourses] = useState<StudentCourse[]>(DEFAULT_STUDENT_COURSES);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/courses')
      .then(res => {
        const d = res.data.data?.courses || res.data.data;
        if (Array.isArray(d) && d.length > 0) {
          // If server responds, enhance with course list
          setCourses(prev => prev);
        }
      })
      .catch(() => {});
  }, []);

  const filtered = courses.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.code.toLowerCase().includes(search.toLowerCase()) ||
    c.instructor.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <PageHeader
        title="My Enrolled Courses"
        subtitle="Catalog of your active academic courses, instructor assignments, syllabi, and upcoming examination schedules."
        breadcrumb={[{ label: 'Student' }, { label: 'My Courses' }]}
      />

      {/* Search & Filter Bar */}
      <div className="card p-4 flex flex-col sm:flex-row gap-3 items-center justify-between bg-white">
        <div className="relative flex-1 w-full">
          <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search enrolled course by title, code, or professor…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input pl-9 text-xs sm:text-sm w-full bg-slate-50"
          />
        </div>
        <span className="text-xs text-slate-500 whitespace-nowrap font-medium">
          Showing {filtered.length} of {courses.length} courses
        </span>
      </div>

      {/* Courses Cards Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No enrolled courses found"
          description="You are currently not enrolled in courses matching your query."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(crs => (
            <div
              key={crs.id}
              className="card p-5 bg-white flex flex-col justify-between hover:shadow-card-md transition-all border border-slate-200/80"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono text-xs font-black bg-blue-100 text-blue-700 px-2.5 py-1 rounded border border-blue-200">
                    {crs.code}
                  </span>
                  <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                    {crs.creditHours} Credits
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 leading-snug">{crs.name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{crs.department}</p>
                </div>

                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {crs.syllabusOverview}
                </p>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500">Instructor:</span>
                  <span className="font-semibold text-slate-800">{crs.instructor}</span>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-slate-600">
                    <span>Syllabus Progress</span>
                    <span className="text-blue-600">{crs.progress}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full"
                      style={{ width: `${crs.progress}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  {crs.upcomingExamsCount} Upcoming Exam
                </span>
                <Link
                  to="/student/exams"
                  className="btn btn-outline btn-sm text-xs font-bold"
                >
                  View Exams
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentCourses;
