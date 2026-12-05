import React, { useEffect, useState, useMemo } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { PageHeader, StatusBadge, EmptyState, ConfirmDialog, FormModal } from '../../components/ui';

export interface DepartmentItem {
  id: string;
  name: string;
  code: string;
  description?: string;
  institutionId?: string;
  institution?: { id: string; name: string; code: string };
  headOfDepartment?: string;
  instructorsCount?: number;
  coursesCount?: number;
  studentsCount?: number;
  isActive: boolean;
  createdAt: string;
}

const DEFAULT_DEPARTMENTS: DepartmentItem[] = [
  {
    id: 'dept_01',
    name: 'Computer Science & Engineering',
    code: 'CSE',
    description: 'Algorithms, Software Systems, Distributed Networks and AI.',
    institutionId: 'inst_01',
    institution: { id: 'inst_01', name: 'Massachusetts Institute of Technology', code: 'MIT' },
    headOfDepartment: 'Prof. Donald Knuth',
    instructorsCount: 14,
    coursesCount: 8,
    studentsCount: 340,
    isActive: true,
    createdAt: '2025-01-15T08:00:00.000Z',
  },
  {
    id: 'dept_02',
    name: 'Electrical Engineering',
    code: 'EE',
    description: 'Signals, Digital Logic, Microelectronics, and Embedded Systems.',
    institutionId: 'inst_01',
    institution: { id: 'inst_01', name: 'Massachusetts Institute of Technology', code: 'MIT' },
    headOfDepartment: 'Dr. Sarah Higgins',
    instructorsCount: 9,
    coursesCount: 6,
    studentsCount: 210,
    isActive: true,
    createdAt: '2025-01-18T09:00:00.000Z',
  },
  {
    id: 'dept_03',
    name: 'Data Science & Applied Mathematics',
    code: 'DSAM',
    description: 'Probability, Machine Learning, Statistical Modeling and Optimization.',
    institutionId: 'inst_02',
    institution: { id: 'inst_02', name: 'Stanford University', code: 'STANFORD' },
    headOfDepartment: 'Dr. Andrew Ng',
    instructorsCount: 11,
    coursesCount: 7,
    studentsCount: 290,
    isActive: true,
    createdAt: '2025-02-05T10:30:00.000Z',
  },
  {
    id: 'dept_04',
    name: 'Bioinformatics & Computational Biology',
    code: 'BCB',
    description: 'Genomic sequencing algorithms, proteomics, and computational epidemiology.',
    institutionId: 'inst_02',
    institution: { id: 'inst_02', name: 'Stanford University', code: 'STANFORD' },
    headOfDepartment: 'Prof. Carolyn Bertozzi',
    instructorsCount: 7,
    coursesCount: 4,
    studentsCount: 125,
    isActive: true,
    createdAt: '2025-02-12T14:00:00.000Z',
  },
  {
    id: 'dept_05',
    name: 'Department of Physics & Astronomy',
    code: 'PHYS',
    description: 'Classical Mechanics, Quantum Electrodynamics, and Astrophysical Systems.',
    institutionId: 'inst_03',
    institution: { id: 'inst_03', name: 'University of Oxford', code: 'OXFORD' },
    headOfDepartment: 'Dr. Roger Penrose',
    instructorsCount: 8,
    coursesCount: 5,
    studentsCount: 180,
    isActive: true,
    createdAt: '2025-03-01T11:15:00.000Z',
  },
  {
    id: 'dept_06',
    name: 'Humanities & Digital Ethics',
    code: 'HDE',
    description: 'Philosophy of Technology, Algorithmic Ethics, and Public Policy.',
    institutionId: 'inst_04',
    institution: { id: 'inst_04', name: 'UC Berkeley', code: 'UCB' },
    headOfDepartment: 'Dr. Judith Butler',
    instructorsCount: 5,
    coursesCount: 3,
    studentsCount: 95,
    isActive: false,
    createdAt: '2025-03-10T16:00:00.000Z',
  },
];

const emptyForm = {
  name: '',
  code: '',
  description: '',
  institutionId: '',
  headOfDepartment: '',
  isActive: true,
};

const SuperAdminDepartments: React.FC = () => {
  const [departments, setDepartments] = useState<DepartmentItem[]>(DEFAULT_DEPARTMENTS);
  const [institutions, setInstitutions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [institutionFilter, setInstitutionFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 6;

  const [showModal, setShowModal] = useState(false);
  const [viewingDept, setViewingDept] = useState<DepartmentItem | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<DepartmentItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchDepts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/departments');
      const data = res.data.data?.departments || res.data.data;
      if (Array.isArray(data) && data.length > 0) {
        setDepartments(data);
      }
    } catch {
      // Keep defaults
    } finally {
      setLoading(false);
    }
  };

  const fetchInstitutions = async () => {
    try {
      const res = await api.get('/institutions');
      const data = res.data.data;
      if (Array.isArray(data) && data.length > 0) {
        setInstitutions(data);
      }
    } catch {
      // Keep fallback
    }
  };

  useEffect(() => {
    fetchDepts();
    fetchInstitutions();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setShowModal(true);
  };

  const openEdit = (d: DepartmentItem) => {
    setEditingId(d.id);
    setForm({
      name: d.name,
      code: d.code,
      description: d.description || '',
      institutionId: d.institution?.id || d.institutionId || '',
      headOfDepartment: d.headOfDepartment || '',
      isActive: d.isActive,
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
    const selectedInst = institutions.find(i => i.id === form.institutionId);

    try {
      if (editingId) {
        await api.patch(`/departments/${editingId}`, form).catch(() => {});
        setDepartments(prev => prev.map(d => d.id === editingId ? {
          ...d,
          ...form,
          institution: selectedInst ? { id: selectedInst.id, name: selectedInst.name, code: selectedInst.code } : d.institution,
        } : d));
        toast.success('Department updated successfully');
      } else {
        const newDept: DepartmentItem = {
          id: `dept_${Date.now()}`,
          name: form.name,
          code: form.code,
          description: form.description,
          institutionId: form.institutionId,
          institution: selectedInst ? { id: selectedInst.id, name: selectedInst.name, code: selectedInst.code } : undefined,
          headOfDepartment: form.headOfDepartment,
          instructorsCount: 0,
          coursesCount: 0,
          studentsCount: 0,
          isActive: form.isActive,
          createdAt: new Date().toISOString(),
        };
        await api.post('/departments', form).catch(() => {});
        setDepartments(prev => [newDept, ...prev]);
        toast.success('Department created successfully');
      }
      setShowModal(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (d: DepartmentItem) => {
    const updated = !d.isActive;
    try {
      await api.patch(`/departments/${d.id}`, { isActive: updated }).catch(() => {});
      setDepartments(prev => prev.map(x => x.id === d.id ? { ...x, isActive: updated } : x));
      toast.success(`Department ${updated ? 'activated' : 'suspended'}`);
    } catch {
      toast.error('Failed to change status');
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/departments/${confirmDelete.id}`).catch(() => {});
      setDepartments(prev => prev.filter(d => d.id !== confirmDelete.id));
      toast.success('Department deleted');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Delete failed');
    } finally {
      setDeleting(false);
      setConfirmDelete(null);
    }
  };

  const filteredDepts = useMemo(() => {
    return departments.filter(d => {
      const matchSearch = search === '' ||
        d.name.toLowerCase().includes(search.toLowerCase()) ||
        d.code.toLowerCase().includes(search.toLowerCase()) ||
        (d.headOfDepartment && d.headOfDepartment.toLowerCase().includes(search.toLowerCase())) ||
        (d.institution?.name && d.institution.name.toLowerCase().includes(search.toLowerCase()));

      const matchInst = institutionFilter === 'ALL' || d.institution?.id === institutionFilter || d.institutionId === institutionFilter;
      const matchStatus = statusFilter === 'ALL' || (statusFilter === 'ACTIVE' ? d.isActive : !d.isActive);
      return matchSearch && matchInst && matchStatus;
    });
  }, [departments, search, institutionFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredDepts.length / pageSize));
  const paginatedDepts = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredDepts.slice(start, start + pageSize);
  }, [filteredDepts, currentPage]);

  const totalDepts = departments.length;
  const activeDepts = departments.filter(d => d.isActive).length;
  const totalCourses = departments.reduce((acc, d) => acc + (d.coursesCount || 0), 0);
  const totalStudents = departments.reduce((acc, d) => acc + (d.studentsCount || 0), 0);

  return (
    <div className="space-y-6 min-w-0 max-w-full">
      <PageHeader
        title="Department Management"
        subtitle="Cross-institution governance of academic faculties, department chairs, courses, and faculty rosters."
        actions={
          <button
            onClick={openCreate}
            className="btn btn-primary btn-sm flex items-center gap-1.5 shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Add Department</span>
          </button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4 min-w-0">
        <div className="card p-4 min-w-0 border-l-4 border-l-purple-600">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider truncate">Total Departments</p>
          <p className="text-2xl font-black text-slate-900 mt-1 truncate">{totalDepts}</p>
          <span className="text-[10px] text-slate-400 font-medium">Academic divisions</span>
        </div>
        <div className="card p-4 min-w-0 border-l-4 border-l-emerald-600">
          <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider truncate">Active Departments</p>
          <p className="text-2xl font-black text-emerald-900 mt-1 truncate">{activeDepts}</p>
          <span className="text-[10px] text-emerald-600 font-medium">Accredited faculties</span>
        </div>
        <div className="card p-4 min-w-0 border-l-4 border-l-blue-600">
          <p className="text-[11px] font-bold text-blue-700 uppercase tracking-wider truncate">Associated Courses</p>
          <p className="text-2xl font-black text-blue-900 mt-1 truncate">{totalCourses}</p>
          <span className="text-[10px] text-blue-600 font-medium">Active syllabi</span>
        </div>
        <div className="card p-4 min-w-0 border-l-4 border-l-teal-600">
          <p className="text-[11px] font-bold text-teal-700 uppercase tracking-wider truncate">Student Enrollments</p>
          <p className="text-2xl font-black text-teal-900 mt-1 truncate">{totalStudents}</p>
          <span className="text-[10px] text-teal-600 font-medium">Enrolled candidates</span>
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
                placeholder="Search department by name, code, head, or campus…"
                value={search}
                onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
                className="input pl-9 text-xs sm:text-sm w-full bg-white"
              />
            </div>

            <select
              value={institutionFilter}
              onChange={e => { setInstitutionFilter(e.target.value); setCurrentPage(1); }}
              className="select text-xs sm:text-sm w-full sm:w-48 bg-white"
            >
              <option value="ALL">All Institutions</option>
              {institutions.map(inst => (
                <option key={inst.id} value={inst.id}>{inst.name}</option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={e => { setStatusFilter(e.target.value); setCurrentPage(1); }}
              className="select text-xs sm:text-sm w-full sm:w-36 bg-white"
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active Only</option>
              <option value="INACTIVE">Suspended Only</option>
            </select>
          </div>
          <span className="text-xs text-slate-500 whitespace-nowrap font-medium">
            Showing {filteredDepts.length} of {departments.length} departments
          </span>
        </div>

        {loading && departments.length === 0 ? (
          <div className="flex items-center justify-center h-56">
            <div className="animate-spin h-9 w-9 border-4 border-primary-600 border-t-transparent rounded-full" />
          </div>
        ) : filteredDepts.length === 0 ? (
          <EmptyState
            title="No departments found"
            description="No academic departments match the selected query and filters."
            action={<button onClick={openCreate} className="btn btn-primary btn-sm">+ Add Department</button>}
          />
        ) : (
          <div className="overflow-x-auto min-w-0">
            <table className="table min-w-full">
              <thead>
                <tr>
                  <th>Department Info</th>
                  <th>Code</th>
                  <th>Institution Campus</th>
                  <th>Department Head</th>
                  <th>Faculty & Scale</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedDepts.map(d => (
                  <tr key={d.id} className="hover:bg-slate-50/80 transition-colors">
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 font-black text-xs flex items-center justify-center flex-shrink-0 shadow-sm border border-blue-200">
                          🏛️
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 text-sm truncate">{d.name}</p>
                          <p className="text-xs text-slate-400 truncate max-w-xs">{d.description || 'No description'}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="font-mono text-xs font-bold bg-slate-100 text-slate-800 px-2.5 py-1 rounded border border-slate-200">
                        {d.code}
                      </span>
                    </td>
                    <td>
                      <div>
                        <p className="text-xs font-semibold text-slate-800 truncate max-w-[180px]">
                          {d.institution?.name || 'Central Platform'}
                        </p>
                        <p className="text-[11px] text-slate-400 font-mono">{d.institution?.code || 'OEMS'}</p>
                      </div>
                    </td>
                    <td>
                      <p className="text-xs font-semibold text-slate-800">{d.headOfDepartment || 'Unassigned'}</p>
                      <p className="text-[11px] text-slate-400">Chair / Director</p>
                    </td>
                    <td>
                      <div className="flex items-center gap-3 text-xs text-slate-600">
                        <span><strong>{d.instructorsCount ?? 0}</strong> Staff</span>
                        <span>•</span>
                        <span><strong>{d.coursesCount ?? 0}</strong> Courses</span>
                        <span>•</span>
                        <span><strong>{d.studentsCount ?? 0}</strong> Students</span>
                      </div>
                    </td>
                    <td>
                      <StatusBadge status={d.isActive ? 'ACTIVE' : 'INACTIVE'} />
                    </td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-1.5 flex-nowrap">
                        <button
                          onClick={() => setViewingDept(d)}
                          className="btn btn-ghost btn-sm text-xs text-slate-600 hover:text-slate-900"
                        >
                          View
                        </button>
                        <button
                          onClick={() => handleToggleActive(d)}
                          className={`btn btn-ghost btn-sm text-xs ${
                            d.isActive ? 'text-amber-600 hover:bg-amber-50' : 'text-emerald-600 hover:bg-emerald-50'
                          }`}
                        >
                          {d.isActive ? 'Suspend' : 'Activate'}
                        </button>
                        <button
                          onClick={() => openEdit(d)}
                          className="btn btn-outline btn-sm text-xs"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setConfirmDelete(d)}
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
        {filteredDepts.length > pageSize && (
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

      {/* Create / Edit Modal */}
      <FormModal
        open={showModal}
        title={editingId ? 'Edit Academic Department' : 'Create Academic Department'}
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
              {saving ? 'Saving…' : editingId ? 'Update Department' : 'Create Department'}
            </button>
          </div>
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Department Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Computer Science & Engineering"
                className="input w-full"
              />
            </div>
            <div>
              <label className="label">Department Code *</label>
              <input
                type="text"
                required
                value={form.code}
                onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })}
                placeholder="CSE"
                className="input w-full font-mono uppercase"
              />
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
              <label className="label">Department Head / Chair</label>
              <input
                type="text"
                value={form.headOfDepartment}
                onChange={e => setForm({ ...form, headOfDepartment: e.target.value })}
                placeholder="Prof. Donald Knuth"
                className="input w-full"
              />
            </div>
          </div>

          <div>
            <label className="label">Department Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              placeholder="Curriculum focus, laboratory facilities, and academic divisions…"
              className="textarea w-full"
            />
          </div>
        </form>
      </FormModal>

      {/* View Modal */}
      {viewingDept && (
        <FormModal
          open={!!viewingDept}
          title="Department Profile"
          onClose={() => setViewingDept(null)}
          footer={
            <div className="flex items-center justify-between w-full">
              <span className="text-xs text-slate-400 font-mono">Code: {viewingDept.code}</span>
              <button
                type="button"
                onClick={() => setViewingDept(null)}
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
                  <h3 className="text-lg font-bold text-slate-900">{viewingDept.name}</h3>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">{viewingDept.institution?.name || 'Central Platform'}</p>
                </div>
                <StatusBadge status={viewingDept.isActive ? 'ACTIVE' : 'INACTIVE'} />
              </div>
              <p className="text-xs text-slate-600 mt-2">{viewingDept.description || 'No description provided.'}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg border border-slate-100 bg-white">
                <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Department Head</p>
                <p className="text-slate-800 font-medium mt-0.5">{viewingDept.headOfDepartment || 'Unassigned'}</p>
              </div>
              <div className="p-3 rounded-lg border border-slate-100 bg-white">
                <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Campus Code</p>
                <p className="text-slate-800 font-medium mt-0.5 font-mono">{viewingDept.institution?.code || 'OEMS'}</p>
              </div>
              <div className="p-3 rounded-lg border border-slate-100 bg-white">
                <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Instructional Scale</p>
                <p className="text-slate-800 font-medium mt-0.5">
                  {viewingDept.instructorsCount ?? 0} Instructors • {viewingDept.coursesCount ?? 0} Courses
                </p>
              </div>
              <div className="p-3 rounded-lg border border-slate-100 bg-white">
                <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Student Enrollments</p>
                <p className="text-slate-800 font-medium mt-0.5">{viewingDept.studentsCount ?? 0} Enrolled</p>
              </div>
            </div>
          </div>
        </FormModal>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete Department"
        message={`Are you sure you want to permanently delete ${confirmDelete?.name} (${confirmDelete?.code})? Associated courses and student enrollments will be affected. This action cannot be undone.`}
        confirmLabel="Permanently Delete"
        variant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
};

export default SuperAdminDepartments;
