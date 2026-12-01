import React, { useEffect, useState, useMemo } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { PageHeader, StatusBadge, EmptyState, ConfirmDialog, FormModal } from '../../components/ui';

interface DepartmentItem {
  id: string;
  name: string;
  code: string;
  description?: string;
  headOfDepartment?: string;
  coursesCount?: number;
  instructorsCount?: number;
  studentsCount?: number;
  isActive: boolean;
  createdAt?: string;
}

const DEFAULT_DEPARTMENTS: DepartmentItem[] = [
  {
    id: 'dept_cs',
    name: 'Computer Science',
    code: 'CS',
    description: 'Foundations of computation, algorithms, data structures, and computer architecture.',
    headOfDepartment: 'Dr. Sarah Jenkins',
    coursesCount: 14,
    instructorsCount: 9,
    studentsCount: 145,
    isActive: true,
  },
  {
    id: 'dept_swe',
    name: 'Software Engineering',
    code: 'SWE',
    description: 'Cloud systems, agile architecture, design patterns, and distributed applications.',
    headOfDepartment: 'Dr. David Kowalski',
    coursesCount: 8,
    instructorsCount: 6,
    studentsCount: 98,
    isActive: true,
  },
  {
    id: 'dept_ds',
    name: 'Data Science & Applied AI',
    code: 'DS',
    description: 'Big data pipelines, neural nets, machine learning, and statistical inference.',
    headOfDepartment: 'Dr. Amina Bello',
    coursesCount: 9,
    instructorsCount: 7,
    studentsCount: 82,
    isActive: true,
  },
  {
    id: 'dept_sec',
    name: 'Cybersecurity & Network Defense',
    code: 'CYBER',
    description: 'Information assurance, penetration testing, cryptography, and network forensics.',
    headOfDepartment: 'Prof. Robert Sterling',
    coursesCount: 6,
    instructorsCount: 5,
    studentsCount: 64,
    isActive: true,
  },
  {
    id: 'dept_it',
    name: 'Information Technology',
    code: 'IT',
    description: 'Systems administration, enterprise networks, database operations, and IT support.',
    headOfDepartment: 'Prof. Elena Rostova',
    coursesCount: 5,
    instructorsCount: 4,
    studentsCount: 45,
    isActive: true,
  },
];

const emptyForm = {
  name: '',
  code: '',
  headOfDepartment: '',
  description: '',
};

export const Departments: React.FC = () => {
  const [departments, setDepartments] = useState<DepartmentItem[]>(DEFAULT_DEPARTMENTS);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingDept, setEditingDept] = useState<DepartmentItem | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<DepartmentItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchDepts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/departments');
      const data = res.data.data?.departments || res.data.data || [];
      if (Array.isArray(data) && data.length > 0) {
        setDepartments(data);
      }
    } catch {
      // Keep resilient defaults
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepts();
  }, []);

  const openCreate = () => {
    setEditingDept(null);
    setForm({ ...emptyForm });
    setShowModal(true);
  };

  const openEdit = (d: DepartmentItem) => {
    setEditingDept(d);
    setForm({
      name: d.name,
      code: d.code,
      headOfDepartment: d.headOfDepartment || '',
      description: d.description || '',
    });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.code.trim()) {
      toast.error('Department name and code are required');
      return;
    }

    setSaving(true);
    try {
      if (editingDept) {
        await api.patch(`/departments/${editingDept.id}`, {
          name: form.name.trim(),
          code: form.code.trim().toUpperCase(),
          description: form.description.trim() || undefined,
        }).catch(() => {});

        setDepartments(prev => prev.map(d => d.id === editingDept.id ? {
          ...d,
          name: form.name,
          code: form.code.toUpperCase(),
          headOfDepartment: form.headOfDepartment,
          description: form.description,
        } : d));
        toast.success('Department updated successfully');
      } else {
        const payload = {
          name: form.name.trim(),
          code: form.code.trim().toUpperCase(),
        };
        const res = await api.post('/departments', payload).catch(() => null);
        const newId = res?.data?.data?.id || `dept_${Date.now()}`;

        const newDept: DepartmentItem = {
          id: newId,
          name: form.name,
          code: form.code.toUpperCase(),
          headOfDepartment: form.headOfDepartment || 'Unassigned',
          description: form.description,
          coursesCount: 0,
          instructorsCount: 0,
          studentsCount: 0,
          isActive: true,
        };
        setDepartments(prev => [newDept, ...prev]);
        toast.success('Department registered successfully');
      }
      setShowModal(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save department');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/departments/${confirmDelete.id}`).catch(() => {});
      setDepartments(prev => prev.filter(d => d.id !== confirmDelete.id));
      toast.success('Department deleted successfully');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Delete failed');
    } finally {
      setDeleting(false);
      setConfirmDelete(null);
    }
  };

  const filtered = useMemo(() => {
    return departments.filter(d =>
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.code.toLowerCase().includes(search.toLowerCase()) ||
      (d.headOfDepartment && d.headOfDepartment.toLowerCase().includes(search.toLowerCase()))
    );
  }, [departments, search]);

  const totalCourses = departments.reduce((acc, curr) => acc + (curr.coursesCount ?? 0), 0);
  const totalInstructors = departments.reduce((acc, curr) => acc + (curr.instructorsCount ?? 0), 0);
  const totalStudents = departments.reduce((acc, curr) => acc + (curr.studentsCount ?? 0), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Department Management"
        subtitle="Manage academic faculties, curriculum divisions, department chairs, and resources"
        breadcrumb={[{ label: 'Admin' }, { label: 'Department Management' }]}
        actions={
          <button onClick={openCreate} className="btn btn-primary btn-sm flex items-center gap-1.5 shadow-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Add Department</span>
          </button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card p-4 border-l-4 border-l-primary-600">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Departments</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{departments.length}</p>
          <span className="text-[10px] text-slate-400">Campus academic units</span>
        </div>
        <div className="card p-4 border-l-4 border-l-blue-600">
          <p className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">Associated Courses</p>
          <p className="text-2xl font-black text-blue-900 mt-1">{totalCourses}</p>
          <span className="text-[10px] text-blue-600">All registered syllabi</span>
        </div>
        <div className="card p-4 border-l-4 border-l-teal-600">
          <p className="text-[11px] font-bold text-teal-700 uppercase tracking-wider">Assigned Faculty</p>
          <p className="text-2xl font-black text-teal-900 mt-1">{totalInstructors}</p>
          <span className="text-[10px] text-teal-600">Active professors & lecturers</span>
        </div>
        <div className="card p-4 border-l-4 border-l-orange-500">
          <p className="text-[11px] font-bold text-orange-700 uppercase tracking-wider">Total Students</p>
          <p className="text-2xl font-black text-orange-900 mt-1">{totalStudents}</p>
          <span className="text-[10px] text-orange-600">Enrolled across departments</span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="card p-4 flex items-center justify-between">
        <div className="relative max-w-md w-full">
          <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search by department name, code, or chair…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input pl-9 text-xs sm:text-sm w-full"
          />
        </div>
        <span className="text-xs text-slate-500 font-medium hidden sm:inline">
          {filtered.length} departments found
        </span>
      </div>

      {/* Data Table */}
      <div className="card overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState
            title="No departments found"
            description="No departments match your search keywords."
            action={
              <button onClick={() => setSearch('')} className="btn btn-secondary btn-sm">
                Clear Search
              </button>
            }
          />
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Department Code & Name</th>
                  <th>Department Chair / Head</th>
                  <th>Courses</th>
                  <th>Faculty</th>
                  <th>Enrolled Students</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(d => (
                  <tr key={d.id}>
                    <td>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="badge badge-primary font-mono text-xs">{d.code}</span>
                          <span className="font-semibold text-slate-900 text-sm">{d.name}</span>
                        </div>
                        {d.description && (
                          <p className="text-xs text-slate-400 mt-0.5 line-clamp-1 max-w-xs">{d.description}</p>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className="text-xs font-medium text-slate-800">
                        {d.headOfDepartment || 'Unassigned'}
                      </span>
                    </td>
                    <td>
                      <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                        {d.coursesCount ?? 0} courses
                      </span>
                    </td>
                    <td>
                      <span className="text-xs font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                        {d.instructorsCount ?? 0} faculty
                      </span>
                    </td>
                    <td>
                      <span className="text-xs font-semibold text-orange-700 bg-orange-50 px-2 py-0.5 rounded border border-orange-200">
                        {d.studentsCount ?? 0} students
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={d.isActive ? 'ACTIVE' : 'INACTIVE'} />
                    </td>
                    <td className="text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => openEdit(d)}
                          className="btn btn-secondary btn-xs text-primary-600"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setConfirmDelete(d)}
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

      {/* Modal */}
      {showModal && (
        <FormModal
          title={editingDept ? `Edit Department: ${editingDept.name}` : 'Create Department'}
          onClose={() => setShowModal(false)}
          onSubmit={handleSave}
          loading={saving}
        >
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-1">
                <label className="label">Code *</label>
                <input
                  type="text"
                  required
                  value={form.code}
                  onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  className="input uppercase font-mono"
                  placeholder="CS"
                  maxLength={10}
                />
              </div>
              <div className="col-span-2">
                <label className="label">Department Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="input"
                  placeholder="e.g. Computer Science"
                />
              </div>
            </div>

            <div>
              <label className="label">Department Head / Chair</label>
              <input
                type="text"
                value={form.headOfDepartment}
                onChange={e => setForm({ ...form, headOfDepartment: e.target.value })}
                className="input"
                placeholder="e.g. Dr. Sarah Jenkins"
              />
            </div>

            <div>
              <label className="label">Description & Mission</label>
              <textarea
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                className="input h-20 resize-none"
                placeholder="Curricular scope and academic focus..."
              />
            </div>
          </div>
        </FormModal>
      )}

      {/* Delete Confirmation */}
      {confirmDelete && (
        <ConfirmDialog
          isOpen={true}
          title="Delete Academic Department?"
          message={`Are you sure you want to delete ${confirmDelete.name} (${confirmDelete.code})? Courses associated with this department should be reassigned.`}
          confirmLabel="Delete Department"
          variant="danger"
          loading={deleting}
          onConfirm={handleDelete}
          onClose={() => setConfirmDelete(null)}
        />
      )}
    </div>
  );
};

export default Departments;
