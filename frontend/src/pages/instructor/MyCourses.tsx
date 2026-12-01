import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { PageHeader, StatusBadge, EmptyState } from '../../components/ui';

export interface AssignedCourse {
  id: string;
  code: string;
  name: string;
  department: string;
  semester: string;
  academicYear: string;
  creditHours: number;
  enrolledStudentsCount: number;
  activeExamsCount: number;
  totalExamsCount: number;
  averageScore: number;
  description: string;
  syllabusHighlights: string[];
}

const DEFAULT_ASSIGNED_COURSES: AssignedCourse[] = [
  {
    id: 'crs_01',
    code: 'CS-401',
    name: 'Distributed Systems & Cloud Architecture',
    department: 'Computer Science & Engineering',
    semester: 'Fall',
    academicYear: '2025-2026',
    creditHours: 4,
    enrolledStudentsCount: 148,
    activeExamsCount: 1,
    totalExamsCount: 5,
    averageScore: 78.6,
    description: 'Fundamental principles of distributed consensus, fault-tolerant replication (Raft, Paxos), cloud microservice topologies, and distributed transactions.',
    syllabusHighlights: [
      'RPC & Client-Server Architectures',
      'Logical Clocks & Vector Timestamps',
      'Raft & Paxos Consensus Algorithms',
      'CAP Theorem & Distributed Data Stores',
      'Eventual Consistency & CRDTs'
    ],
  },
  {
    id: 'crs_02',
    code: 'CS-482',
    name: 'Advanced Machine Learning & Deep Neural Nets',
    department: 'Computer Science & Engineering',
    semester: 'Fall',
    academicYear: '2025-2026',
    creditHours: 4,
    enrolledStudentsCount: 95,
    activeExamsCount: 1,
    totalExamsCount: 4,
    averageScore: 74.2,
    description: 'Deep neural network architectures, attention mechanisms, Transformer encoders/decoders, diffusion models, reinforcement learning from human feedback, and self-supervised pretraining.',
    syllabusHighlights: [
      'Backpropagation & Optimization Dynamics',
      'Convolutional & Recurrent Networks',
      'Self-Attention & Multi-Head Transformers',
      'Diffusion Models & Generative AI',
      'Model Safety, Alignment & RLHF'
    ],
  },
  {
    id: 'crs_03',
    code: 'CS-201',
    name: 'Data Structures & Algorithmic Analysis',
    department: 'Computer Science & Engineering',
    semester: 'Spring',
    academicYear: '2025-2026',
    creditHours: 3,
    enrolledStudentsCount: 120,
    activeExamsCount: 0,
    totalExamsCount: 6,
    averageScore: 82.1,
    description: 'Rigorous analysis of foundational data structures: balanced binary search trees, hash tables, disjoint sets, graph algorithms, and asymptotic complexity.',
    syllabusHighlights: [
      'Big-O, Omega, and Theta Asymptotic Bounds',
      'AVL Trees, Red-Black Trees & Treaps',
      'Dijkstra, Bellman-Ford & Minimum Spanning Trees',
      'Dynamic Programming Paradigms',
      'NP-Completeness & Approximation'
    ],
  },
  {
    id: 'crs_04',
    code: 'PHYS-510',
    name: 'Quantum Information & Computation',
    department: 'Engineering Sciences & Physics',
    semester: 'Fall',
    academicYear: '2025-2026',
    creditHours: 4,
    enrolledStudentsCount: 48,
    activeExamsCount: 1,
    totalExamsCount: 3,
    averageScore: 75.8,
    description: 'Quantum superposition, entanglement, quantum logic gates, Shor algorithm, Grover search, quantum error correction, and decoherence modeling.',
    syllabusHighlights: [
      'Qubits, Bloch Sphere & Density Matrices',
      'Bell Inequalities & Quantum Teleportation',
      'Quantum Circuit Synthesis',
      'Shor Algorithm & Quantum Cryptography',
      'Quantum Decoherence & Surface Codes'
    ],
  },
];

export const MyCourses: React.FC = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<AssignedCourse[]>(DEFAULT_ASSIGNED_COURSES);
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedTerm, setSelectedTerm] = useState('ALL');
  const [viewingCourse, setViewingCourse] = useState<AssignedCourse | null>(null);

  useEffect(() => {
    // Non-blocking sync with backend assigned courses
    api.get('/courses')
      .then(res => {
        const raw = res.data?.data;
        const list = Array.isArray(raw) ? raw : (raw?.courses || []);
        if (list.length > 0) {
          const mapped: AssignedCourse[] = list.map((c: any) => ({
            id: c.id,
            code: c.code || 'CS',
            name: c.name,
            department: c.department?.name || 'Computer Science',
            semester: c.semester || 'Fall',
            academicYear: c.academicYear || '2025-2026',
            creditHours: c.creditHours || 3,
            enrolledStudentsCount: c.enrolledStudentsCount || c._count?.students || 65,
            activeExamsCount: c.activeExamsCount || 1,
            totalExamsCount: c.totalExamsCount || 3,
            averageScore: c.averageScore || 78.0,
            description: c.description || 'Comprehensive curriculum covering foundational theory, laboratory assignments, and examination assessments.',
            syllabusHighlights: c.syllabusHighlights || [
              'Core Theoretical Framework',
              'Laboratory Problem Sets',
              'Midterm Assessment',
              'Advanced Special Topics',
              'Comprehensive Final Exam'
            ],
          }));
          setCourses(mapped);
        }
      })
      .catch(() => {});
  }, []);

  const departments = useMemo(() => {
    const set = new Set(courses.map(c => c.department));
    return Array.from(set);
  }, [courses]);

  const filteredCourses = useMemo(() => {
    return courses.filter(c => {
      const matchSearch =
        search === '' ||
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.code.toLowerCase().includes(search.toLowerCase()) ||
        c.description.toLowerCase().includes(search.toLowerCase());

      const matchDept = selectedDept === 'ALL' || c.department === selectedDept;
      const matchTerm = selectedTerm === 'ALL' || c.semester === selectedTerm;

      return matchSearch && matchDept && matchTerm;
    });
  }, [courses, search, selectedDept, selectedTerm]);

  return (
    <div className="space-y-6 max-w-full">
      {/* ── Page Header ────────────────────────────────────────────── */}
      <PageHeader
        title="My Courses"
        subtitle="Manage assigned academic courses, syllabi, enrolled student rosters, and course-specific examination series."
        actions={
          <div className="flex items-center gap-2.5">
            <Link
              to="/instructor/exams/create"
              className="btn btn-primary btn-sm flex items-center gap-1.5 shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>Create New Exam</span>
            </Link>
          </div>
        }
      />

      {/* ── Filter & Search Toolbar ─────────────────────────────────── */}
      <div className="card p-4 min-w-0">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="flex flex-1 flex-col sm:flex-row gap-2.5 w-full">
            <div className="relative flex-1 min-w-[200px]">
              <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search course title, code, or syllabus…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="input pl-9 text-xs sm:text-sm w-full bg-white"
              />
            </div>

            <select
              value={selectedDept}
              onChange={e => setSelectedDept(e.target.value)}
              className="select text-xs sm:text-sm w-full sm:w-56 bg-white"
            >
              <option value="ALL">All Departments</option>
              {departments.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

            <select
              value={selectedTerm}
              onChange={e => setSelectedTerm(e.target.value)}
              className="select text-xs sm:text-sm w-full sm:w-36 bg-white"
            >
              <option value="ALL">All Terms</option>
              <option value="Fall">Fall Term</option>
              <option value="Spring">Spring Term</option>
              <option value="Summer">Summer Term</option>
            </select>
          </div>

          <span className="text-xs text-slate-500 font-semibold whitespace-nowrap self-end sm:self-center">
            {filteredCourses.length} Assigned Course{filteredCourses.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* ── Courses Grid ────────────────────────────────────────────── */}
      {filteredCourses.length === 0 ? (
        <div className="card">
          <EmptyState
            title="No matching courses found"
            description="Adjust your search parameters or select 'All Departments'."
            action={
              <button
                onClick={() => { setSearch(''); setSelectedDept('ALL'); setSelectedTerm('ALL'); }}
                className="btn btn-outline btn-sm"
              >
                Reset Filters
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredCourses.map(course => (
            <div
              key={course.id}
              className="card overflow-hidden hover:shadow-card-md transition flex flex-col justify-between border border-slate-200/80"
            >
              {/* Card Header */}
              <div className="p-5 pb-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="badge badge-blue font-bold px-2 py-0.5 text-xs">
                        {course.code}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-400">
                        {course.semester} {course.academicYear} • {course.creditHours} Credits
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 leading-snug">
                      {course.name}
                    </h3>
                    <p className="text-xs text-primary-700 font-medium mt-0.5">
                      {course.department}
                    </p>
                  </div>

                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex-shrink-0">
                    Active
                  </span>
                </div>

                <p className="text-xs text-slate-600 mt-3 line-clamp-2 leading-relaxed">
                  {course.description}
                </p>

                {/* Key Metrics Strip */}
                <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-100 text-center">
                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Enrolled</span>
                    <span className="text-lg font-black text-slate-900">{course.enrolledStudentsCount}</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Exams</span>
                    <span className="text-lg font-black text-indigo-700">{course.totalExamsCount}</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Avg Score</span>
                    <span className="text-lg font-black text-emerald-700">{course.averageScore}%</span>
                  </div>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="px-5 py-3.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                <button
                  onClick={() => setViewingCourse(course)}
                  className="btn btn-secondary btn-xs flex items-center gap-1.5"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Syllabus & Details</span>
                </button>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/instructor/students?course=${course.id}`}
                    className="btn btn-outline btn-xs flex items-center gap-1"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                    <span>Roster ({course.enrolledStudentsCount})</span>
                  </Link>

                  <Link
                    to={`/instructor/exams/create?courseId=${course.id}`}
                    className="btn btn-primary btn-xs flex items-center gap-1"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    <span>New Exam</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Course Details & Syllabus Modal ─────────────────────────── */}
      {viewingCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div>
                <span className="badge badge-blue font-bold px-2 py-0.5 text-xs mb-1 inline-block">
                  {viewingCourse.code}
                </span>
                <h3 className="text-xl font-bold text-slate-900">{viewingCourse.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{viewingCourse.department} • {viewingCourse.creditHours} Credit Hours</p>
              </div>
              <button
                onClick={() => setViewingCourse(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4 my-5 text-sm">
              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Course Overview</h4>
                <p className="text-slate-600 leading-relaxed text-xs sm:text-sm bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  {viewingCourse.description}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Curriculum Modules & Syllabus</h4>
                <div className="space-y-2">
                  {viewingCourse.syllabusHighlights.map((topic, i) => (
                    <div key={i} className="flex items-center gap-3 p-2.5 rounded-lg border border-slate-100 bg-white hover:border-primary-200 transition">
                      <span className="w-6 h-6 rounded-full bg-primary-100 text-primary-700 font-black text-xs flex items-center justify-center flex-shrink-0">
                        {i + 1}
                      </span>
                      <span className="text-xs font-medium text-slate-800">{topic}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Enrolled</span>
                  <span className="text-base font-bold text-slate-900">{viewingCourse.enrolledStudentsCount} Candidates</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Active Exams</span>
                  <span className="text-base font-bold text-primary-600">{viewingCourse.activeExamsCount} Live</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Total Exams</span>
                  <span className="text-base font-bold text-slate-900">{viewingCourse.totalExamsCount} Created</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Benchmark Avg</span>
                  <span className="text-base font-bold text-emerald-600">{viewingCourse.averageScore}%</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                onClick={() => setViewingCourse(null)}
                className="btn btn-secondary btn-sm"
              >
                Close
              </button>
              <Link
                to={`/instructor/exams/create?courseId=${viewingCourse.id}`}
                className="btn btn-primary btn-sm"
              >
                Create Exam for this Course
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyCourses;
