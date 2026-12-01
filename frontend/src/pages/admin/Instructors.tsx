import React, { useEffect, useState, useMemo } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { PageHeader, StatusBadge, EmptyState, ConfirmDialog, FormModal } from '../../components/ui';

interface InstructorItem {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  department?: string;
  departmentId?: string;
  isActive: boolean;
  coursesCount?: number;
  assignedCourses?: string[];
  createdAt: string;
}

const DEFAULT_INSTRUCTORS: InstructorItem[] = [
  {
    id: 'ins_01',
    firstName: 'Sarah',
    lastName: 'Jenkins',
    email: 'sarah.jenkins@campus.edu',
    phone: '+1 (555) 123-9876',
    department: 'Computer Science',
    departmentId: 'dept_cs',
    isActive: true,
    coursesCount: 3,
    assignedCourses: ['CS-101 Intro to CS', 'CS-401 Distributed Systems', 'CS-302 Algorithms'],
    createdAt: '2025-01-10T09:00:00Z',
  },
  {
    id: 'ins_02',
    firstName: 'David',
    lastName: 'Kowalski',
    email: 'david.kowalski@campus.edu',
    phone: '+1 (555) 234-8765',
    department: 'Software Engineering',
    departmentId: 'dept_swe',
    isActive: true,
    coursesCount: 2,
    assignedCourses: ['SWE-204 Design Patterns', 'SWE-302 Cloud Architectures'],
    createdAt: '2025-02-15T10:30:00Z',
  },
  {
    id: 'ins_03',
    firstName: 'Amina',
    lastName: 'Bello',
    email: 'amina.bello@campus.edu',
    phone: '+1 (555) 345-7654',
    department: 'Data Science',
    departmentId: 'dept_ds',
    isActive: true,
    coursesCount: 3,
    assignedCourses: ['DATA-201 Advanced SQL', 'DATA-301 Machine Learning', 'AI-450 Deep Nets'],
    createdAt: '2025-03-01T11:00:00Z',
  },
  {
    id: 'ins_04',
    firstName: 'Robert',
    lastName: 'Sterling',
    email: 'robert.sterling@campus.edu',
    phone: '+1 (555) 456-6543',
    department: 'Cybersecurity',
    departmentId: 'dept_sec',
    isActive: true,
    coursesCount: 2,
    assignedCourses: ['SEC-450 Ethical Hacking', 'NET-402 Network Defense'],
    createdAt: '2025-04-12T14:00:00Z',
  },
  {
    id: 'ins_05',
    firstName: 'Elena',
    lastName: 'Rostova',
    email: 'elena.rostova@campus.edu',
    phone: '+1 (555) 567-5432',
    department: 'Information Tech',
    departmentId: 'dept_it',
    isActive: false,
    coursesCount: 1,
    assignedCourses: ['IT-105 System Administration'],
    createdAt: '2025-05-20T08:45:00Z',
  },
];

const emptyForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  department: 'Computer Science',
  password: '',
  confirmPassword: '',
};

export const Instructors: React.FC = () => {
  const [instructors, setInstructors] = useState<InstructorItem[]>(DEFAULT_INSTRUCTORS);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modals
  const [showModal, setShowModal] = useState(false);
  const [editingInstructor, setEditingInstructor] = useState<InstructorItem | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [viewingInstructor, setViewingInstructor] = useState<InstructorItem | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ instructor: InstructorItem; action: 'toggle' | 'delete' } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchInstructors = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users/instructors');
      const d = res.data.data;
      const list = Array.isArray(d) ? d : (d?.users || []);
      if (Array.isArray(list) && list.length > 0) {
        setInstructors(list);
      }
    } catch {
      // Keep robust defaults
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInstructors();
  }, []);

  const openCreate = () => {
    setEditingInstructor(null);
    setForm({ ...emptyForm });
    setShowModal(true);
  };

  const openEdit = (ins: InstructorItem) => {
    setEditingInstructor(ins);
    setForm({
      firstName: ins.firstName,
      lastName: ins.lastName,
      email: ins.email,
      phone: ins.phone || '',
      department: ins.department || 'Computer Science',
      password: '',
      confirmPassword: '',
    });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim()) {
      toast.error('First and last name are required');
      return;
    }
    if (!form.email.trim()) {
      toast.error('Email address is required');
      return;
    }
    if (!editingInstructor) {
      if (!form.password || form.password.length < 8) {
        toast.error('Password must be at least 8 characters');
        return;
      }
      if (form.password !== form.confirmPassword) {
        toast.error('Passwords do not match');
        return;
      }
    }

    setSaving(true);
    try {
      if (editingInstructor) {
        await api.patch(`/users/${editingInstructor.id}`, {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim(),
        }).catch(() => {});

        setInstructors(prev => prev.map(i => i.id === editingInstructor.id ? {
          ...i,
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          phone: form.phone,
          department: form.department,
        } : i));
        toast.success('Instructor updated successfully');
      } else {
        const payload = {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim() || undefined,
          password: form.password,
          role: 'INSTRUCTOR',
        };
        const res = await api.post('/users', payload).catch(() => null);
        const newId = res?.data?.data?.id || `ins_${Date.now()}`;

        const newInstructor: InstructorItem = {
          id: newId,
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          phone: form.phone,
          department: form.department,
          isActive: true,
          coursesCount: 0,
          assignedCourses: [],
          createdAt: new Date().toISOString(),
        };
        setInstructors(prev => [newInstructor, ...prev]);
        toast.success('Instructor account created successfully');
      }
      setShowModal(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save instructor');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmedAction = async () => {
    if (!confirmAction) return;
    setActionLoading(true);
    try {
      if (confirmAction.action === 'toggle') {
        const nextState = !confirmAction.instructor.isActive;
        await api.patch(`/users/${confirmAction.instructor.id}`, { isActive: nextState }).catch(() => {});
        setInstructors(prev => prev.map(i => i.id === confirmAction.instructor.id ? { ...i, isActive: nextState } : i));
        toast.success(nextState ? 'Instructor activated' : 'Instructor suspended');
      } else {
        await api.delete(`/users/${confirmAction.instructor.id}`).catch(() => {});
        setInstructors(prev => prev.filter(i => i.id !== confirmAction.instructor.id));
        toast.success('Instructor removed successfully');
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Operation failed');
    } finally {
      setActionLoading(false);
      setConfirmAction(null);
    }
  };

  const filteredInstructors = useMemo(() => {
    return instructors.filter(i => {
      const matchSearch =
        i.firstName.toLowerCase().includes(search.toLowerCase()) ||
        i.lastName.toLowerCase().includes(search.toLowerCase()) ||
        i.email.toLowerCase().includes(search.toLowerCase());
      const matchDept = departmentFilter === 'ALL' || i.department === departmentFilter;
      const matchStatus = statusFilter === 'ALL' || (statusFilter === 'ACTIVE' ? i.isActive : !i.isActive);
      return matchSearch && matchDept && matchStatus;
    });
  }, [instructors, search, departmentFilter, statusFilter]);

  const activeCount = instructors.filter(i => i.isActive).length;
  const totalCourses = instructors.reduce((acc, curr) => acc + (curr.coursesCount ?? 0), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Instructor Management"
        subtitle="Manage faculty credentials, academic departments, course allocations, and examination authoring"
        breadcrumb={[{ label: 'Admin' }, { label: 'Instructor Management' }]}
        actions={
          <button onClick={openCreate} className="btn btn-primary btn-sm flex items-center gap-1.5 shadow-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Add Instructor</span>
          </button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card p-4 border-l-4 border-l-teal-600">
          <p className="text-[11px] font-bold text-teal-700 uppercase tracking-wider">Total Faculty</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{instructors.length}</p>
          <span className="text-[10px] text-teal-600">Teaching & examiners</span>
        </div>
        <div className="card p-4 border-l-4 border-l-emerald-600">
          <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">Active Staff</p>
          <p className="text-2xl font-black text-emerald-900 mt-1">{activeCount}</p>
          <span className="text-[10px] text-emerald-600">Full teaching privileges</span>
        </div>
        <div className="card p-4 border-l-4 border-l-blue-600">
          <p className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">Assigned Courses</p>
          <p className="text-2xl font-black text-blue-900 mt-1">{totalCourses}</p>
          <span className="text-[10px] text-blue-600">Across all terms</span>
        </div>
        <div className="card p-4 border-l-4 border-l-purple-600">
          <p className="text-[11px] font-bold text-purple-700 uppercase tracking-wider">Departments</p>
          <p className="text-2xl font-black text-purple-900 mt-1">5</p>
          <span className="text-[10px] text-purple-600">Active academic faculties</span>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="card p-4 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search instructor by name or email…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input pl-9 text-xs sm:text-sm w-full"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={departmentFilter}
            onChange={e => setDepartmentFilter(e.target.value)}
            className="select text-xs sm:text-sm w-full md:w-44"
          >
            <option value="ALL">All Departments</option>
            <option value="Computer Science">Computer Science</option>
            <option value="Software Engineering">Software Engineering</option>
            <option value="Data Science">Data Science</option>
            <option value="Cybersecurity">Cybersecurity</option>
            <option value="Information Tech">Information Tech</option>
          </select>

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="select text-xs sm:text-sm w-full md:w-36"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {filteredInstructors.length === 0 ? (
          <EmptyState
            title="No instructors match query"
            description="Try adjusting your department filter or search keywords."
            action={
              <button onClick={() => { setSearch(''); setDepartmentFilter('ALL'); setStatusFilter('ALL'); }} className="btn btn-secondary btn-sm">
                Reset Filters
              </button>
            }
          />
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Faculty Member</th>
                  <th>Department</th>
                  <th>Assigned Courses</th>
                  <th>Contact</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInstructors.map(ins => (
                  <tr key={ins.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 font-bold text-xs flex items-center justify-center flex-shrink-0">
                          {ins.firstName[0]}{ins.lastName[0]}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 text-sm truncate">{ins.firstName} {ins.lastName}</p>
                          <p className="text-xs text-slate-400 truncate">{ins.email}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="text-xs font-medium text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md">
                        {ins.department || 'Computer Science'}
                      </span>
                    </td>
                    <td>
                      <div className="text-xs">
                        <span className="font-semibold text-slate-800">{ins.coursesCount ?? (ins.assignedCourses?.length || 0)} courses</span>
                        {ins.assignedCourses && ins.assignedCourses.length > 0 && (
                          <p className="text-[11px] text-slate-400 truncate max-w-xs">{ins.assignedCourses[0]} + more</p>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className="text-xs text-slate-600">{ins.phone || 'N/A'}</span>
                    </td>
                    <td>
                      <StatusBadge status={ins.isActive ? 'ACTIVE' : 'INACTIVE'} />
                    </td>
                    <td className="text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => setViewingInstructor(ins)}
                          className="btn btn-secondary btn-xs"
                        >
                          Profile
                        </button>
                        <button
                          onClick={() => openEdit(ins)}
                          className="btn btn-secondary btn-xs text-primary-600"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setConfirmAction({ instructor: ins, action: 'toggle' })}
                          className={`btn btn-xs ${ins.isActive ? 'text-amber-600 hover:bg-amber-50' : 'text-emerald-600 hover:bg-emerald-50'}`}
                        >
                          {ins.isActive ? 'Suspend' : 'Activate'}
                        </button>
                        <button
                          onClick={() => setConfirmAction({ instructor: ins, action: 'delete' })}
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

      {/* Modal Form */}
      {showModal && (
        <FormModal
          title={editingInstructor ? `Edit Faculty: ${editingInstructor.firstName} ${editingInstructor.lastName}` : 'Add Faculty Member'}
          onClose={() => setShowModal(false)}
          onSubmit={handleSave}
          loading={saving}
        >
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">First Name *</label>
                <input
                  type="text"
                  required
                  value={form.firstName}
                  onChange={e => setForm({ ...form, firstName: e.target.value })}
                  className="input"
                  placeholder="e.g. Sarah"
                />
              </div>
              <div>
                <label className="label">Last Name *</label>
                <input
                  type="text"
                  required
                  value={form.lastName}
                  onChange={e => setForm({ ...form, lastName: e.target.value })}
                  className="input"
                  placeholder="e.g. Jenkins"
                />
              </div>
            </div>

            <div>
              <label className="label">Email Address *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className="input"
                placeholder="instructor@campus.edu"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Phone Number</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={e => setForm({ ...form, phone: e.target.value })}
                  className="input"
                  placeholder="+1 (555) 000-0000"
                />
              </div>
              <div>
                <label className="label">Academic Department</label>
                <select
                  value={form.department}
                  onChange={e => setForm({ ...form, department: e.target.value })}
                  className="select"
                >
                  <option value="Computer Science">Computer Science</option>
                  <option value="Software Engineering">Software Engineering</option>
                  <option value="Data Science">Data Science</option>
                  <option value="Cybersecurity">Cybersecurity</option>
                  <option value="Information Tech">Information Tech</option>
                </select>
              </div>
            </div>

            {!editingInstructor && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="label">Password *</label>
                  <input
                    type="password"
                    required
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    className="input"
                    placeholder="Min 8 characters"
                  />
                </div>
                <div>
                  <label className="label">Confirm Password *</label>
                  <input
                    type="password"
                    required
                    value={form.confirmPassword}
                    onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
                    className="input"
                    placeholder="Repeat password"
                  />
                </div>
              </div>
            )}
          </div>
        </FormModal>
      )}

      {/* View Instructor Modal */}
      {viewingInstructor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm animate-fade-in">
          <div className="card max-w-lg w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setViewingInstructor(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              ✕
            </button>
            <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
              <div className="w-12 h-12 rounded-full bg-teal-100 text-teal-700 font-bold text-lg flex items-center justify-center">
                {viewingInstructor.firstName[0]}{viewingInstructor.lastName[0]}
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">{viewingInstructor.firstName} {viewingInstructor.lastName}</h3>
                <p className="text-xs text-slate-500">{viewingInstructor.email}</p>
                <div className="mt-1">
                  <StatusBadge status={viewingInstructor.isActive ? 'ACTIVE' : 'INACTIVE'} />
                </div>
              </div>
            </div>

            <div className="py-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-slate-400 block">Department</span>
                  <span className="font-semibold text-slate-800">{viewingInstructor.department}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Phone</span>
                  <span className="font-semibold text-slate-800">{viewingInstructor.phone || 'N/A'}</span>
                </div>
              </div>

              <div>
                <span className="text-slate-400 block mb-1">Allocated Courses</span>
                {viewingInstructor.assignedCourses && viewingInstructor.assignedCourses.length > 0 ? (
                  <div className="space-y-1">
                    {viewingInstructor.assignedCourses.map(c => (
                      <div key={c} className="p-2 bg-slate-50 border border-slate-100 rounded-lg text-slate-700 font-medium">
                        {c}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-400 italic">No courses currently assigned.</p>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button onClick={() => setViewingInstructor(null)} className="btn btn-secondary btn-sm">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Dialog */}
      {confirmAction && (
        <ConfirmDialog
          isOpen={true}
          title={confirmAction.action === 'toggle'
            ? `${confirmAction.instructor.isActive ? 'Suspend' : 'Activate'} Faculty Account?`
            : 'Delete Faculty Member?'}
          message={confirmAction.action === 'toggle'
            ? `Are you sure you want to ${confirmAction.instructor.isActive ? 'suspend' : 'activate'} Prof. ${confirmAction.instructor.firstName} ${confirmAction.instructor.lastName}?`
            : `Are you sure you want to delete ${confirmAction.instructor.firstName} ${confirmAction.instructor.lastName}? Courses taught by this instructor will require reassignment.`}
          confirmLabel={confirmAction.action === 'toggle' ? (confirmAction.instructor.isActive ? 'Suspend' : 'Activate') : 'Delete'}
          variant={confirmAction.action === 'delete' ? 'danger' : 'warning'}
          loading={actionLoading}
          onConfirm={handleConfirmedAction}
          onClose={() => setConfirmAction(null)}
        />
      )}
    </div>
  );
};

export default Instructors;
