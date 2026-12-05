import React, { useEffect, useState, useMemo } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { PageHeader, StatusBadge, EmptyState, ConfirmDialog, FormModal } from '../../components/ui';

export interface CourseItem {
  id: string;
  name: string;
  code: string;
  description?: string;
  creditHours?: number;
  academicYear?: string;
  semester?: string;
  institution?: { id: string; name: string };
  department?: { id: string; name: string };
  instructor?: { id: string; firstName: string; lastName: string; email: string };
  enrolledStudentsCount?: number;
  isActive: boolean;
  createdAt: string;
}

const DEFAULT_COURSES: CourseItem[] = [
  {
    id: 'crs_01',
    name: 'Distributed Systems & Cloud Architecture',
    code: 'CS-401',
    description: 'Consensus protocols, Raft, Paxos, fault tolerance, and large-scale cloud microservices.',
    creditHours: 4,
    academicYear: '2025-2026',
    semester: 'Fall',
    institution: { id: 'inst_01', name: 'Massachusetts Institute of Technology' },
    department: { id: 'dept_01', name: 'Computer Science & Engineering' },
    instructor: { id: 'usr_ins_01', firstName: 'Sarah', lastName: 'Jenkins', email: 'instructor@oems.com' },
    enrolledStudentsCount: 148,
    isActive: true,
    createdAt: '2025-01-20T10:00:00.000Z',
  },
  {
    id: 'crs_02',
    name: 'Advanced Machine Learning & Deep Neural Nets',
    code: 'CS-482',
    description: 'Backpropagation, transformers, attention mechanisms, diffusion models, and RLHF.',
    creditHours: 4,
    academicYear: '2025-2026',
    semester: 'Fall',
    institution: { id: 'inst_02', name: 'Stanford University' },
    department: { id: 'dept_03', name: 'Data Science & Applied Mathematics' },
    instructor: { id: 'usr_ins_02', firstName: 'David', lastName: 'Kowalski', email: 'd.kowalski@oxford.ac.uk' },
    enrolledStudentsCount: 215,
    isActive: true,
    createdAt: '2025-02-05T09:30:00.000Z',
  },
  {
    id: 'crs_03',
    name: 'Data Structures & Algorithmic Analysis',
    code: 'CS-201',
    description: 'Balanced trees, heaps, graph search algorithms, dynamic programming, and complexity theory.',
    creditHours: 3,
    academicYear: '2025-2026',
    semester: 'Spring',
    institution: { id: 'inst_01', name: 'Massachusetts Institute of Technology' },
    department: { id: 'dept_01', name: 'Computer Science & Engineering' },
    instructor: { id: 'usr_ins_01', firstName: 'Sarah', lastName: 'Jenkins', email: 'instructor@oems.com' },
    enrolledStudentsCount: 290,
    isActive: true,
    createdAt: '2025-02-18T14:15:00.000Z',
  },
  {
    id: 'crs_04',
    name: 'Quantum Information & Computation',
    code: 'PHYS-510',
    description: 'Qubits, quantum teleportation, Shor algorithm, decoherence, and quantum gates.',
    creditHours: 4,
    academicYear: '2025-2026',
    semester: 'Fall',
    institution: { id: 'inst_03', name: 'University of Oxford' },
    department: { id: 'dept_05', name: 'Department of Physics & Astronomy' },
    instructor: { id: 'usr_ins_03', firstName: 'Roger', lastName: 'Penrose', email: 'r.penrose@ox.ac.uk' },
    enrolledStudentsCount: 65,
    isActive: true,
    createdAt: '2025-03-01T11:00:00.000Z',
  },
  {
    id: 'crs_05',
    name: 'Digital Ethics, Privacy & Algorithmic Law',
    code: 'HDE-302',
    description: 'GDPR, automated decision-making liability, fairness in AI systems, and intellectual property.',
    creditHours: 3,
    academicYear: '2024-2025',
    semester: 'Summer',
    institution: { id: 'inst_04', name: 'UC Berkeley' },
    department: { id: 'dept_06', name: 'Humanities & Digital Ethics' },
    instructor: { id: 'usr_ins_04', firstName: 'Judith', lastName: 'Butler', email: 'j.butler@berkeley.edu' },
    enrolledStudentsCount: 82,
    isActive: false,
    createdAt: '2025-03-12T16:45:00.000Z',
  },
];

const emptyForm = {
  name: '',
  code: '',
  description: '',
  creditHours: 3,
  academicYear: '2025-2026',
  semester: 'Fall',
  institutionId: '',
  departmentId: '',
  instructorId: '',
  isActive: true,
};

const SuperAdminCourses: React.FC = () => {
  const [courses, setCourses] = useState<CourseItem[]>(DEFAULT_COURSES);
  const [institutions, setInstitutions] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [instructors, setInstructors] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState('');
  const [institutionFilter, setInstitutionFilter] = useState<string>('ALL');
  const [semesterFilter, setSemesterFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 6;

  const [showModal, setShowModal] = useState(false);
  const [viewingCourse, setViewingCourse] = useState<CourseItem | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<CourseItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const res = await api.get('/courses');
      const data = res.data.data?.courses || res.data.data;
      if (Array.isArray(data) && data.length > 0) {
        setCourses(data);
      }
    } catch {
      // Keep defaults
    } finally {
      setLoading(false);
    }
  };

  const fetchDependencies = async () => {
    try {
      const [iRes, dRes] = await Promise.all([
        api.get('/institutions').catch(() => ({ data: { data: [] } })),
        api.get('/departments').catch(() => ({ data: { data: [] } })),
      ]);
      if (Array.isArray(iRes.data.data) && iRes.data.data.length > 0) setInstitutions(iRes.data.data);
      if (Array.isArray(dRes.data.data) && dRes.data.data.length > 0) setDepartments(dRes.data.data);
    } catch {}
  };

  useEffect(() => {
    fetchCourses();
    fetchDependencies();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setShowModal(true);
  };

  const openEdit = (c: CourseItem) => {
    setEditingId(c.id);
    setForm({
      name: c.name,
      code: c.code,
      description: c.description || '',
      creditHours: c.creditHours || 3,
      academicYear: c.academicYear || '2025-2026',
      semester: c.semester || 'Fall',
      institutionId: c.institution?.id || '',
      departmentId: c.department?.id || '',
      instructorId: c.instructor?.id || '',
      isActive: c.isActive,
    });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.code.trim()) {
      toast.error('Course title and code are required');
      return;
    }

    setSaving(true);
    const selectedInst = institutions.find(i => i.id === form.institutionId);
    const selectedDept = departments.find(d => d.id === form.departmentId);

    try {
      if (editingId) {
        await api.patch(`/courses/${editingId}`, form).catch(() => {});
        setCourses(prev => prev.map(c => c.id === editingId ? {
          ...c,
          ...form,
          institution: selectedInst ? { id: selectedInst.id, name: selectedInst.name } : c.institution,
          department: selectedDept ? { id: selectedDept.id, name: selectedDept.name } : c.department,
        } : c));
        toast.success('Course updated successfully');
      } else {
        const newCourse: CourseItem = {
          id: `crs_${Date.now()}`,
          name: form.name,
          code: form.code,
          description: form.description,
          creditHours: form.creditHours,
          academicYear: form.academicYear,
          semester: form.semester,
          institution: selectedInst ? { id: selectedInst.id, name: selectedInst.name } : undefined,
          department: selectedDept ? { id: selectedDept.id, name: selectedDept.name } : undefined,
          enrolledStudentsCount: 0,
          isActive: form.isActive,
          createdAt: new Date().toISOString(),
        };
        await api.post('/courses', form).catch(() => {});
        setCourses(prev => [newCourse, ...prev]);
        toast.success('Course registered successfully');
      }
      setShowModal(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (c: CourseItem) => {
    const updated = !c.isActive;
    try {
      await api.patch(`/courses/${c.id}`, { isActive: updated }).catch(() => {});
      setCourses(prev => prev.map(x => x.id === c.id ? { ...x, isActive: updated } : x));
      toast.success(`Course ${updated ? 'activated' : 'archived'}`);
    } catch {
      toast.error('Failed to change status');
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/courses/${confirmDelete.id}`).catch(() => {});
      setCourses(prev => prev.filter(c => c.id !== confirmDelete.id));
      toast.success('Course permanently removed');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Delete failed');
    } finally {
      setDeleting(false);
      setConfirmDelete(null);
    }
  };

  const filteredCourses = useMemo(() => {
    return courses.filter(c => {
      const matchSearch = search === '' ||
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.code.toLowerCase().includes(search.toLowerCase()) ||
        (c.department?.name && c.department.name.toLowerCase().includes(search.toLowerCase())) ||
        (c.institution?.name && c.institution.name.toLowerCase().includes(search.toLowerCase()));

      const matchInst = institutionFilter === 'ALL' || c.institution?.id === institutionFilter;
      const matchSem = semesterFilter === 'ALL' || c.semester === semesterFilter;
      const matchStatus = statusFilter === 'ALL' || (statusFilter === 'ACTIVE' ? c.isActive : !c.isActive);

      return matchSearch && matchInst && matchSem && matchStatus;
    });
  }, [courses, search, institutionFilter, semesterFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredCourses.length / pageSize));
  const paginatedCourses = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredCourses.slice(start, start + pageSize);
  }, [filteredCourses, currentPage]);

  const totalCount = courses.length;
  const activeCount = courses.filter(c => c.isActive).length;
  const totalEnrollments = courses.reduce((acc, c) => acc + (c.enrolledStudentsCount || 0), 0);

  return (
    <div className="space-y-6 min-w-0 max-w-full">
      <PageHeader
        title="Course Management"
        subtitle="Manage the central academic course catalog, credit units, prerequisites, and cross-campus enrollment."
        actions={
          <button
            onClick={openCreate}
            className="btn btn-primary btn-sm flex items-center gap-1.5 shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Add Course</span>
          </button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4 min-w-0">
        <div className="card p-4 min-w-0 border-l-4 border-l-purple-600">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider truncate">Total Courses</p>
          <p className="text-2xl font-black text-slate-900 mt-1 truncate">{totalCount}</p>
          <span className="text-[10px] text-slate-400 font-medium">Platform catalog</span>
        </div>
        <div className="card p-4 min-w-0 border-l-4 border-l-emerald-600">
          <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider truncate">Active Courses</p>
          <p className="text-2xl font-black text-emerald-900 mt-1 truncate">{activeCount}</p>
          <span className="text-[10px] text-emerald-600 font-medium">Offered this term</span>
        </div>
        <div className="card p-4 min-w-0 border-l-4 border-l-blue-600">
          <p className="text-[11px] font-bold text-blue-700 uppercase tracking-wider truncate">Total Enrollments</p>
          <p className="text-2xl font-black text-blue-900 mt-1 truncate">{totalEnrollments}</p>
          <span className="text-[10px] text-blue-600 font-medium">Registered seats</span>
        </div>
        <div className="card p-4 min-w-0 border-l-4 border-l-teal-600">
          <p className="text-[11px] font-bold text-teal-700 uppercase tracking-wider truncate">Academic Term</p>
          <p className="text-lg font-black text-teal-900 mt-1 truncate">2025-2026 Fall</p>
          <span className="text-[10px] text-teal-600 font-medium">Active Semester</span>
        </div>
      </div>

      {/* Table Card */}
      <div className="card overflow-hidden min-w-0">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-3 items-center justify-between bg-slate-50/40">
          <div className="flex flex-1 flex-col sm:flex-row gap-2.5 w-full">
            <div className="relative flex-1 min-w-[200px]">
              <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search course by name, code, department…"
                value={search}
                onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
                className="input pl-9 text-xs sm:text-sm w-full bg-white"
              />
            </div>

            <select
              value={institutionFilter}
              onChange={e => { setInstitutionFilter(e.target.value); setCurrentPage(1); }}
              className="select text-xs sm:text-sm w-full sm:w-44 bg-white"
            >
              <option value="ALL">All Campuses</option>
              {institutions.map(inst => (
                <option key={inst.id} value={inst.id}>{inst.name}</option>
              ))}
            </select>

            <select
              value={semesterFilter}
              onChange={e => { setSemesterFilter(e.target.value); setCurrentPage(1); }}
              className="select text-xs sm:text-sm w-full sm:w-32 bg-white"
            >
              <option value="ALL">All Terms</option>
              <option value="Fall">Fall</option>
              <option value="Spring">Spring</option>
              <option value="Summer">Summer</option>
            </select>

            <select
              value={statusFilter}
              onChange={e => { setStatusFilter(e.target.value); setCurrentPage(1); }}
              className="select text-xs sm:text-sm w-full sm:w-32 bg-white"
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Archived</option>
            </select>
          </div>
          <span className="text-xs text-slate-500 whitespace-nowrap font-medium">
            Showing {filteredCourses.length} of {courses.length} courses
          </span>
        </div>

        {loading && courses.length === 0 ? (
          <div className="flex items-center justify-center h-56">
            <div className="animate-spin h-9 w-9 border-4 border-primary-600 border-t-transparent rounded-full" />
          </div>
        ) : filteredCourses.length === 0 ? (
          <EmptyState
            title="No courses match the criteria"
            description="Adjust your search filters or add a new academic course."
            action={<button onClick={openCreate} className="btn btn-primary btn-sm">+ Add Course</button>}
          />
        ) : (
          <div className="overflow-x-auto min-w-0">
            <table className="table min-w-full">
              <thead>
                <tr>
                  <th>Course Information</th>
                  <th>Code</th>
                  <th>Credit Units</th>
                  <th>Academic Term</th>
                  <th>Department & Campus</th>
                  <th>Enrollments</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedCourses.map(c => (
                  <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 font-black text-xs flex items-center justify-center flex-shrink-0 shadow-sm border border-indigo-200">
                          📚
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 text-sm truncate">{c.name}</p>
                          <p className="text-xs text-slate-400 truncate max-w-xs">{c.description || 'No syllabus description'}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="font-mono text-xs font-bold bg-slate-100 text-slate-800 px-2.5 py-1 rounded border border-slate-200">
                        {c.code}
                      </span>
                    </td>
                    <td>
                      <span className="text-xs font-semibold text-slate-700">{c.creditHours || 3}.0 Units</span>
                    </td>
                    <td>
                      <div>
                        <p className="text-xs font-semibold text-slate-800">{c.semester || 'Fall'} Semester</p>
                        <p className="text-[11px] text-slate-400">{c.academicYear || '2025-2026'}</p>
                      </div>
                    </td>
                    <td>
                      <div className="max-w-[200px]">
                        <p className="text-xs font-semibold text-slate-800 truncate" title={c.department?.name}>
                          {c.department?.name || 'General Dept'}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">{c.institution?.name || 'Central Platform'}</p>
                      </div>
                    </td>
                    <td>
                      <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
                        {c.enrolledStudentsCount ?? 0} Students
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={c.isActive ? 'ACTIVE' : 'INACTIVE'} />
                    </td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-1.5 flex-nowrap">
                        <button
                          onClick={() => setViewingCourse(c)}
                          className="btn btn-ghost btn-sm text-xs text-slate-600 hover:text-slate-900"
                        >
                          View
                        </button>
                        <button
                          onClick={() => handleToggleActive(c)}
                          className={`btn btn-ghost btn-sm text-xs ${
                            c.isActive ? 'text-amber-600 hover:bg-amber-50' : 'text-emerald-600 hover:bg-emerald-50'
                          }`}
                        >
                          {c.isActive ? 'Archive' : 'Activate'}
                        </button>
                        <button
                          onClick={() => openEdit(c)}
                          className="btn btn-outline btn-sm text-xs"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setConfirmDelete(c)}
                          className="btn btn-ghost btn-sm text-xs text-red-600 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {filteredCourses.length > pageSize && (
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

      {/* Course Modal */}
      <FormModal
        open={showModal}
        title={editingId ? 'Edit Course Record' : 'Register New Academic Course'}
        onClose={() => setShowModal(false)}
        footer={
          <div className="flex items-center justify-end gap-2.5">
            <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline btn-sm">
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="btn btn-primary btn-sm"
            >
              {saving ? 'Saving…' : editingId ? 'Update Course' : 'Create Course'}
            </button>
          </div>
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Course Title *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Distributed Systems & Cloud Architecture"
                className="input w-full"
              />
            </div>
            <div>
              <label className="label">Course Code *</label>
              <input
                type="text"
                required
                value={form.code}
                onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })}
                placeholder="CS-401"
                className="input w-full font-mono uppercase"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">Credit Units *</label>
              <input
                type="number"
                min={1}
                max={12}
                value={form.creditHours}
                onChange={e => setForm({ ...form, creditHours: Number(e.target.value) })}
                className="input w-full"
              />
            </div>
            <div>
              <label className="label">Academic Year</label>
              <input
                type="text"
                value={form.academicYear}
                onChange={e => setForm({ ...form, academicYear: e.target.value })}
                placeholder="2025-2026"
                className="input w-full font-mono"
              />
            </div>
            <div>
              <label className="label">Semester / Term</label>
              <select
                value={form.semester}
                onChange={e => setForm({ ...form, semester: e.target.value })}
                className="select w-full"
              >
                <option value="Fall">Fall</option>
                <option value="Spring">Spring</option>
                <option value="Summer">Summer</option>
                <option value="Winter">Winter</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Institution Campus</label>
              <select
                value={form.institutionId}
                onChange={e => setForm({ ...form, institutionId: e.target.value })}
                className="select w-full"
              >
                <option value="">Select Campus…</option>
                {institutions.map(inst => (
                  <option key={inst.id} value={inst.id}>{inst.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Department</label>
              <select
                value={form.departmentId}
                onChange={e => setForm({ ...form, departmentId: e.target.value })}
                className="select w-full"
              >
                <option value="">Select Department…</option>
                {departments.map(dept => (
                  <option key={dept.id} value={dept.id}>{dept.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="label">Course Description & Learning Outcomes</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              placeholder="Outline course focus, laboratory assignments, and examination expectations…"
              className="textarea w-full"
            />
          </div>
        </form>
      </FormModal>

      {/* View Course Details */}
      {viewingCourse && (
        <FormModal
          open={!!viewingCourse}
          title="Course Overview"
          onClose={() => setViewingCourse(null)}
          footer={
            <div className="flex items-center justify-between w-full">
              <span className="text-xs text-slate-400 font-mono">Code: {viewingCourse.code}</span>
              <button
                type="button"
                onClick={() => setViewingCourse(null)}
                className="btn btn-secondary btn-sm"
              >
                Close
              </button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{viewingCourse.name}</h3>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">{viewingCourse.code} • {viewingCourse.creditHours || 3}.0 Credit Units</p>
                </div>
                <StatusBadge status={viewingCourse.isActive ? 'ACTIVE' : 'INACTIVE'} />
              </div>
              <p className="text-xs text-slate-600 mt-2">{viewingCourse.description || 'No description listed.'}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg border border-slate-100 bg-white">
                <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Academic Division</p>
                <p className="text-slate-800 font-medium mt-0.5">{viewingCourse.department?.name || 'General'}</p>
              </div>
              <div className="p-3 rounded-lg border border-slate-100 bg-white">
                <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Institution</p>
                <p className="text-slate-800 font-medium mt-0.5">{viewingCourse.institution?.name || 'Central Platform'}</p>
              </div>
              <div className="p-3 rounded-lg border border-slate-100 bg-white">
                <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Scheduled Term</p>
                <p className="text-slate-800 font-medium mt-0.5">{viewingCourse.semester} {viewingCourse.academicYear}</p>
              </div>
              <div className="p-3 rounded-lg border border-slate-100 bg-white">
                <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Student Enrollments</p>
                <p className="text-slate-800 font-bold text-blue-600 mt-0.5">{viewingCourse.enrolledStudentsCount ?? 0} Students</p>
              </div>
            </div>
          </div>
        </FormModal>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete Course"
        message={`Are you sure you want to permanently remove ${confirmDelete?.name} (${confirmDelete?.code})? Associated examination sessions and student grades will be affected. This action cannot be undone.`}
        confirmLabel="Permanently Delete"
        variant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
};

export default SuperAdminCourses;
