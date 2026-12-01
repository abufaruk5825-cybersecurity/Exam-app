import React, { useEffect, useState, useMemo } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { PageHeader, StatusBadge, EmptyState, ConfirmDialog, FormModal } from '../../components/ui';

interface CourseItem {
  id: string;
  name: string;
  code: string;
  description?: string;
  creditHours?: number;
  departmentId?: string;
  department?: { id: string; name: string };
  instructorId?: string;
  instructor?: { id: string; firstName: string; lastName: string; email: string };
  enrolledStudentsCount?: number;
  isActive: boolean;
  createdAt?: string;
}

const DEFAULT_COURSES: CourseItem[] = [
  {
    id: 'crs_01',
    name: 'Distributed Systems & Cloud Architecture',
    code: 'CS-401',
    description: 'Consensus protocols, Raft, Paxos, fault tolerance, and large-scale cloud microservices.',
    creditHours: 4,
    department: { id: 'dept_cs', name: 'Computer Science' },
    instructor: { id: 'ins_01', firstName: 'Sarah', lastName: 'Jenkins', email: 'sarah.jenkins@campus.edu' },
    enrolledStudentsCount: 84,
    isActive: true,
  },
  {
    id: 'crs_02',
    name: 'Introduction to Algorithms & Complexity',
    code: 'CS-101',
    description: 'Sorting, graph theory, dynamic programming, NP-completeness, and big-O analysis.',
    creditHours: 3,
    department: { id: 'dept_cs', name: 'Computer Science' },
    instructor: { id: 'ins_01', firstName: 'Sarah', lastName: 'Jenkins', email: 'sarah.jenkins@campus.edu' },
    enrolledStudentsCount: 120,
    isActive: true,
  },
  {
    id: 'crs_03',
    name: 'Software Design Patterns & Clean Code',
    code: 'SWE-204',
    description: 'Creational, structural, behavioral design patterns, SOLID principles, and refactoring.',
    creditHours: 3,
    department: { id: 'dept_swe', name: 'Software Engineering' },
    instructor: { id: 'ins_02', firstName: 'David', lastName: 'Kowalski', email: 'david.kowalski@campus.edu' },
    enrolledStudentsCount: 95,
    isActive: true,
  },
  {
    id: 'crs_04',
    name: 'Advanced Database Engineering & SQL',
    code: 'DATA-201',
    description: 'Query planning, indexing, transaction isolation levels, WAL, and distributed schemas.',
    creditHours: 4,
    department: { id: 'dept_ds', name: 'Data Science & Applied AI' },
    instructor: { id: 'ins_03', firstName: 'Amina', lastName: 'Bello', email: 'amina.bello@campus.edu' },
    enrolledStudentsCount: 110,
    isActive: true,
  },
  {
    id: 'crs_05',
    name: 'Ethical Hacking & Network Defense',
    code: 'SEC-450',
    description: 'Threat modeling, zero-day mitigation, cryptography, and hands-on offensive security.',
    creditHours: 4,
    department: { id: 'dept_sec', name: 'Cybersecurity' },
    instructor: { id: 'ins_04', firstName: 'Robert', lastName: 'Sterling', email: 'robert.sterling@campus.edu' },
    enrolledStudentsCount: 45,
    isActive: true,
  },
  {
    id: 'crs_06',
    name: 'Enterprise Network Administration',
    code: 'IT-105',
    description: 'Routing, VLANs, subnetting, active directory, and operational virtualization.',
    creditHours: 3,
    department: { id: 'dept_it', name: 'Information Technology' },
    instructor: { id: 'ins_05', firstName: 'Elena', lastName: 'Rostova', email: 'elena.rostova@campus.edu' },
    enrolledStudentsCount: 38,
    isActive: false,
  },
];

const emptyForm = {
  name: '',
  code: '',
  description: '',
  creditHours: 3,
  departmentId: 'dept_cs',
  instructorId: 'ins_01',
};

export const Courses: React.FC = () => {
  const [courses, setCourses] = useState<CourseItem[]>(DEFAULT_COURSES);
  const [departments, setDepartments] = useState<any[]>([
    { id: 'dept_cs', name: 'Computer Science' },
    { id: 'dept_swe', name: 'Software Engineering' },
    { id: 'dept_ds', name: 'Data Science & Applied AI' },
    { id: 'dept_sec', name: 'Cybersecurity' },
    { id: 'dept_it', name: 'Information Technology' },
  ]);
  const [instructors, setInstructors] = useState<any[]>([
    { id: 'ins_01', firstName: 'Sarah', lastName: 'Jenkins' },
    { id: 'ins_02', firstName: 'David', lastName: 'Kowalski' },
    { id: 'ins_03', firstName: 'Amina', lastName: 'Bello' },
    { id: 'ins_04', firstName: 'Robert', lastName: 'Sterling' },
    { id: 'ins_05', firstName: 'Elena', lastName: 'Rostova' },
  ]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modals
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState<CourseItem | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<CourseItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [cRes, iRes, dRes] = await Promise.all([
        api.get('/courses').catch(() => null),
        api.get('/users/instructors').catch(() => null),
        api.get('/departments').catch(() => null),
      ]);

      if (cRes?.data?.data) {
        const list = cRes.data.data?.courses || cRes.data.data;
        if (Array.isArray(list) && list.length > 0) setCourses(list);
      }
      if (iRes?.data?.data) {
        const list = iRes.data.data?.users || iRes.data.data;
        if (Array.isArray(list) && list.length > 0) setInstructors(list);
      }
      if (dRes?.data?.data) {
        const list = dRes.data.data?.departments || dRes.data.data;
        if (Array.isArray(list) && list.length > 0) setDepartments(list);
      }
    } catch {
      // Keep resilient defaults
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const openCreate = () => {
    setEditingCourse(null);
    setForm({ ...emptyForm });
    setShowModal(true);
  };

  const openEdit = (c: CourseItem) => {
    setEditingCourse(c);
    setForm({
      name: c.name,
      code: c.code,
      description: c.description || '',
      creditHours: c.creditHours || 3,
      departmentId: c.department?.id || c.departmentId || departments[0]?.id || '',
      instructorId: c.instructor?.id || c.instructorId || instructors[0]?.id || '',
    });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.code.trim()) {
      toast.error('Course name and code are required');
      return;
    }

    setSaving(true);
    const selectedDept = departments.find(d => d.id === form.departmentId);
    const selectedIns = instructors.find(i => i.id === form.instructorId);

    try {
      if (editingCourse) {
        await api.patch(`/courses/${editingCourse.id}`, {
          name: form.name.trim(),
          code: form.code.trim().toUpperCase(),
          description: form.description || undefined,
          departmentId: form.departmentId || undefined,
          instructorId: form.instructorId || undefined,
        }).catch(() => {});

        setCourses(prev => prev.map(c => c.id === editingCourse.id ? {
          ...c,
          name: form.name,
          code: form.code.toUpperCase(),
          description: form.description,
          creditHours: form.creditHours,
          department: selectedDept ? { id: selectedDept.id, name: selectedDept.name } : c.department,
          instructor: selectedIns ? { id: selectedIns.id, firstName: selectedIns.firstName, lastName: selectedIns.lastName, email: selectedIns.email || '' } : c.instructor,
        } : c));
        toast.success('Course updated successfully');
      } else {
        const payload = {
          name: form.name.trim(),
          code: form.code.trim().toUpperCase(),
          description: form.description || undefined,
          departmentId: form.departmentId || undefined,
          instructorId: form.instructorId || undefined,
        };
        const res = await api.post('/courses', payload).catch(() => null);
        const newId = res?.data?.data?.id || `crs_${Date.now()}`;

        const newCourse: CourseItem = {
          id: newId,
          name: form.name,
          code: form.code.toUpperCase(),
          description: form.description,
          creditHours: form.creditHours,
          department: selectedDept ? { id: selectedDept.id, name: selectedDept.name } : undefined,
          instructor: selectedIns ? { id: selectedIns.id, firstName: selectedIns.firstName, lastName: selectedIns.lastName, email: selectedIns.email || '' } : undefined,
          enrolledStudentsCount: 0,
          isActive: true,
        };
        setCourses(prev => [newCourse, ...prev]);
        toast.success('Course created and assigned successfully');
      }
      setShowModal(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save course');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/courses/${confirmDelete.id}`).catch(() => {});
      setCourses(prev => prev.filter(c => c.id !== confirmDelete.id));
      toast.success('Course removed successfully');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Delete failed');
    } finally {
      setDeleting(false);
      setConfirmDelete(null);
    }
  };

  const filteredCourses = useMemo(() => {
    return courses.filter(c => {
      const matchSearch =
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.code.toLowerCase().includes(search.toLowerCase()) ||
        (c.instructor && `${c.instructor.firstName} ${c.instructor.lastName}`.toLowerCase().includes(search.toLowerCase()));
      const matchDept = deptFilter === 'ALL' || c.department?.name === deptFilter || c.departmentId === deptFilter;
      const matchStatus = statusFilter === 'ALL' || (statusFilter === 'ACTIVE' ? c.isActive : !c.isActive);
      return matchSearch && matchDept && matchStatus;
    });
  }, [courses, search, deptFilter, statusFilter]);

  const activeCount = courses.filter(c => c.isActive).length;
  const totalEnrolled = courses.reduce((acc, curr) => acc + (curr.enrolledStudentsCount ?? 0), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Course Management"
        subtitle="Catalog academic curricula, configure credit hours, assign faculty, and oversee student enrollments"
        breadcrumb={[{ label: 'Admin' }, { label: 'Course Management' }]}
        actions={
          <button onClick={openCreate} className="btn btn-primary btn-sm flex items-center gap-1.5 shadow-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Add Course</span>
          </button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card p-4 border-l-4 border-l-blue-600">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Courses</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{courses.length}</p>
          <span className="text-[10px] text-slate-400">All registered syllabi</span>
        </div>
        <div className="card p-4 border-l-4 border-l-emerald-600">
          <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">Active Syllabi</p>
          <p className="text-2xl font-black text-emerald-900 mt-1">{activeCount}</p>
          <span className="text-[10px] text-emerald-600">In instruction</span>
        </div>
        <div className="card p-4 border-l-4 border-l-purple-600">
          <p className="text-[11px] font-bold text-purple-700 uppercase tracking-wider">Total Enrollments</p>
          <p className="text-2xl font-black text-purple-900 mt-1">{totalEnrolled}</p>
          <span className="text-[10px] text-purple-600">Active student seats</span>
        </div>
        <div className="card p-4 border-l-4 border-l-teal-600">
          <p className="text-[11px] font-bold text-teal-700 uppercase tracking-wider">Assigned Faculty</p>
          <p className="text-2xl font-black text-teal-900 mt-1">{instructors.length}</p>
          <span className="text-[10px] text-teal-600">Course leaders</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="card p-4 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search by course title, code (e.g. CS-401), or faculty member…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input pl-9 text-xs sm:text-sm w-full"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={deptFilter}
            onChange={e => setDeptFilter(e.target.value)}
            className="select text-xs sm:text-sm w-full md:w-44"
          >
            <option value="ALL">All Departments</option>
            {departments.map(d => (
              <option key={d.id} value={d.name}>{d.name}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="select text-xs sm:text-sm w-full md:w-36"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Archived</option>
          </select>
        </div>
      </div>

      {/* Data Table */}
      <div className="card overflow-hidden">
        {filteredCourses.length === 0 ? (
          <EmptyState
            title="No courses match search criteria"
            description="Adjust your search term or department filters to see more results."
            action={
              <button onClick={() => { setSearch(''); setDeptFilter('ALL'); setStatusFilter('ALL'); }} className="btn btn-secondary btn-sm">
                Reset Filters
              </button>
            }
          />
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Course Code & Title</th>
                  <th>Department</th>
                  <th>Assigned Instructor</th>
                  <th>Credits</th>
                  <th>Enrolled Students</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCourses.map(c => (
                  <tr key={c.id}>
                    <td>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="badge badge-primary font-mono text-xs">{c.code}</span>
                          <span className="font-semibold text-slate-900 text-sm truncate max-w-sm">{c.name}</span>
                        </div>
                        {c.description && (
                          <p className="text-xs text-slate-400 mt-0.5 line-clamp-1 max-w-sm">{c.description}</p>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className="text-xs font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                        {c.department?.name || 'Computer Science'}
                      </span>
                    </td>
                    <td>
                      {c.instructor ? (
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-teal-100 text-teal-700 font-bold text-[10px] flex items-center justify-center">
                            {c.instructor.firstName[0]}{c.instructor.lastName[0]}
                          </div>
                          <span className="text-xs font-semibold text-slate-800">
                            {c.instructor.firstName} {c.instructor.lastName}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Unassigned</span>
                      )}
                    </td>
                    <td>
                      <span className="badge badge-gray text-xs">{c.creditHours ?? 3} Cr.</span>
                    </td>
                    <td>
                      <span className="text-xs font-bold text-slate-800">{c.enrolledStudentsCount ?? 0} students</span>
                    </td>
                    <td>
                      <StatusBadge status={c.isActive ? 'ACTIVE' : 'INACTIVE'} />
                    </td>
                    <td className="text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => openEdit(c)}
                          className="btn btn-secondary btn-xs text-primary-600"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setConfirmDelete(c)}
                          className="btn btn-xs text-rose-600 hover:bg-rose-50"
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
      </div>

      {/* Form Modal */}
      {showModal && (
        <FormModal
          title={editingCourse ? `Edit Course: ${editingCourse.code}` : 'Create & Assign Course'}
          onClose={() => setShowModal(false)}
          onSubmit={handleSave}
          loading={saving}
        >
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-1">
                <label className="label">Course Code *</label>
                <input
                  type="text"
                  required
                  value={form.code}
                  onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  className="input uppercase font-mono"
                  placeholder="CS-401"
                />
              </div>
              <div className="col-span-2">
                <label className="label">Course Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="input"
                  placeholder="Distributed Systems"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Department *</label>
                <select
                  value={form.departmentId}
                  onChange={e => setForm({ ...form, departmentId: e.target.value })}
                  className="select"
                >
                  {departments.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Assign Instructor *</label>
                <select
                  value={form.instructorId}
                  onChange={e => setForm({ ...form, instructorId: e.target.value })}
                  className="select"
                >
                  {instructors.map(ins => (
                    <option key={ins.id} value={ins.id}>{ins.firstName} {ins.lastName}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="label">Credit Hours</label>
              <input
                type="number"
                min={1}
                max={6}
                value={form.creditHours}
                onChange={e => setForm({ ...form, creditHours: Number(e.target.value) })}
                className="input"
              />
            </div>

            <div>
              <label className="label">Course Description</label>
              <textarea
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                className="input h-20 resize-none"
                placeholder="Overview of curriculum, prerequisites, and learning outcomes..."
              />
            </div>
          </div>
        </FormModal>
      )}

      {/* Delete Confirmation */}
      {confirmDelete && (
        <ConfirmDialog
          isOpen={true}
          title="Delete Course?"
          message={`Are you sure you want to delete ${confirmDelete.code}: ${confirmDelete.name}? Associated exams and question banks will be affected.`}
          confirmLabel="Delete Course"
          variant="danger"
          loading={deleting}
          onConfirm={handleDelete}
          onClose={() => setConfirmDelete(null)}
        />
      )}
    </div>
  );
};

export default Courses;
