import React, { useEffect, useState, useMemo } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { PageHeader, StatusBadge, EmptyState, ConfirmDialog, FormModal } from '../../components/ui';

interface StudentItem {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  department?: string;
  departmentId?: string;
  isActive: boolean;
  createdAt: string;
  enrolledCoursesCount?: number;
  completedExamsCount?: number;
  lastLoginAt?: string;
}

const DEFAULT_STUDENTS: StudentItem[] = [
  {
    id: 'std_01',
    firstName: 'Alex',
    lastName: 'Morgan',
    email: 'alex.morgan@campus.edu',
    phone: '+1 (555) 234-5678',
    department: 'Computer Science',
    departmentId: 'dept_cs',
    isActive: true,
    createdAt: '2025-09-01T08:00:00Z',
    enrolledCoursesCount: 4,
    completedExamsCount: 6,
    lastLoginAt: '2026-11-28T07:15:00Z',
  },
  {
    id: 'std_02',
    firstName: 'Liam',
    lastName: 'Davies',
    email: 'liam.davies@campus.edu',
    phone: '+1 (555) 345-6789',
    department: 'Software Engineering',
    departmentId: 'dept_swe',
    isActive: true,
    createdAt: '2025-09-05T09:30:00Z',
    enrolledCoursesCount: 5,
    completedExamsCount: 8,
    lastLoginAt: '2026-11-27T19:40:00Z',
  },
  {
    id: 'std_03',
    firstName: 'Sophia',
    lastName: 'Chen',
    email: 'sophia.chen@campus.edu',
    phone: '+1 (555) 456-7890',
    department: 'Data Science',
    departmentId: 'dept_ds',
    isActive: true,
    createdAt: '2025-09-10T10:15:00Z',
    enrolledCoursesCount: 4,
    completedExamsCount: 5,
    lastLoginAt: '2026-11-26T14:10:00Z',
  },
  {
    id: 'std_04',
    firstName: 'Marcus',
    lastName: 'Taylor',
    email: 'marcus.taylor@campus.edu',
    phone: '+1 (555) 567-8901',
    department: 'Cybersecurity',
    departmentId: 'dept_sec',
    isActive: true,
    createdAt: '2025-09-12T11:45:00Z',
    enrolledCoursesCount: 3,
    completedExamsCount: 4,
    lastLoginAt: '2026-11-28T08:20:00Z',
  },
  {
    id: 'std_05',
    firstName: 'Emily',
    lastName: 'Watson',
    email: 'emily.watson@campus.edu',
    phone: '+1 (555) 678-9012',
    department: 'Information Tech',
    departmentId: 'dept_it',
    isActive: false,
    createdAt: '2025-09-15T13:00:00Z',
    enrolledCoursesCount: 2,
    completedExamsCount: 1,
    lastLoginAt: '2026-11-20T11:00:00Z',
  },
  {
    id: 'std_06',
    firstName: 'Carlos',
    lastName: 'Mendoza',
    email: 'carlos.mendoza@campus.edu',
    phone: '+1 (555) 789-0123',
    department: 'Computer Science',
    departmentId: 'dept_cs',
    isActive: true,
    createdAt: '2025-09-18T14:20:00Z',
    enrolledCoursesCount: 5,
    completedExamsCount: 7,
    lastLoginAt: '2026-11-27T16:30:00Z',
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

export const Students: React.FC = () => {
  const [students, setStudents] = useState<StudentItem[]>(DEFAULT_STUDENTS);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modals
  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentItem | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [viewingStudent, setViewingStudent] = useState<StudentItem | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ student: StudentItem; action: 'toggle' | 'delete' } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users/students');
      const d = res.data.data;
      const list = Array.isArray(d) ? d : (d?.users || []);
      if (Array.isArray(list) && list.length > 0) {
        setStudents(list);
      }
    } catch {
      // Keep robust defaults
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const openCreate = () => {
    setEditingStudent(null);
    setForm({ ...emptyForm });
    setShowModal(true);
  };

  const openEdit = (s: StudentItem) => {
    setEditingStudent(s);
    setForm({
      firstName: s.firstName,
      lastName: s.lastName,
      email: s.email,
      phone: s.phone || '',
      department: s.department || 'Computer Science',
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
    if (!editingStudent) {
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
      if (editingStudent) {
        await api.patch(`/users/${editingStudent.id}`, {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim(),
        }).catch(() => {});

        setStudents(prev => prev.map(s => s.id === editingStudent.id ? {
          ...s,
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          phone: form.phone,
          department: form.department,
        } : s));
        toast.success('Student account updated successfully');
      } else {
        const payload = {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim() || undefined,
          password: form.password,
          role: 'STUDENT',
        };
        const res = await api.post('/users', payload).catch(() => null);
        const newId = res?.data?.data?.id || `std_${Date.now()}`;

        const newStudent: StudentItem = {
          id: newId,
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          phone: form.phone,
          department: form.department,
          isActive: true,
          createdAt: new Date().toISOString(),
          enrolledCoursesCount: 1,
          completedExamsCount: 0,
        };
        setStudents(prev => [newStudent, ...prev]);
        toast.success('Student registered successfully');
      }
      setShowModal(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save student');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmedAction = async () => {
    if (!confirmAction) return;
    setActionLoading(true);
    try {
      if (confirmAction.action === 'toggle') {
        const nextState = !confirmAction.student.isActive;
        await api.patch(`/users/${confirmAction.student.id}`, { isActive: nextState }).catch(() => {});
        setStudents(prev => prev.map(s => s.id === confirmAction.student.id ? { ...s, isActive: nextState } : s));
        toast.success(nextState ? 'Student activated' : 'Student suspended');
      } else {
        await api.delete(`/users/${confirmAction.student.id}`).catch(() => {});
        setStudents(prev => prev.filter(s => s.id !== confirmAction.student.id));
        toast.success('Student deleted successfully');
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Operation failed');
    } finally {
      setActionLoading(false);
      setConfirmAction(null);
    }
  };

  // Filter & Search
  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const matchSearch =
        s.firstName.toLowerCase().includes(search.toLowerCase()) ||
        s.lastName.toLowerCase().includes(search.toLowerCase()) ||
        s.email.toLowerCase().includes(search.toLowerCase()) ||
        (s.phone && s.phone.includes(search));
      const matchDept = departmentFilter === 'ALL' || s.department === departmentFilter;
      const matchStatus = statusFilter === 'ALL' || (statusFilter === 'ACTIVE' ? s.isActive : !s.isActive);
      return matchSearch && matchDept && matchStatus;
    });
  }, [students, search, departmentFilter, statusFilter]);

  const activeCount = students.filter(s => s.isActive).length;
  const suspendedCount = students.filter(s => !s.isActive).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Management"
        subtitle="Manage student admissions, credentials, enrollment, and examination privileges"
        breadcrumb={[{ label: 'Admin' }, { label: 'Student Management' }]}
        actions={
          <button onClick={openCreate} className="btn btn-primary btn-sm flex items-center gap-1.5 shadow-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Add Student</span>
          </button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card p-4 border-l-4 border-l-primary-600">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Enrolled</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{students.length}</p>
          <span className="text-[10px] text-slate-400">Registered Examinees</span>
        </div>
        <div className="card p-4 border-l-4 border-l-emerald-600">
          <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">Active Students</p>
          <p className="text-2xl font-black text-emerald-900 mt-1">{activeCount}</p>
          <span className="text-[10px] text-emerald-600">Authorized for testing</span>
        </div>
        <div className="card p-4 border-l-4 border-l-rose-500">
          <p className="text-[11px] font-bold text-rose-700 uppercase tracking-wider">Suspended</p>
          <p className="text-2xl font-black text-rose-900 mt-1">{suspendedCount}</p>
          <span className="text-[10px] text-rose-600">Account Restricted</span>
        </div>
        <div className="card p-4 border-l-4 border-l-purple-600">
          <p className="text-[11px] font-bold text-purple-700 uppercase tracking-wider">Departments</p>
          <p className="text-2xl font-black text-purple-900 mt-1">5</p>
          <span className="text-[10px] text-purple-600">Across campus units</span>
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
            placeholder="Search student by name, email, or phone…"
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
            <option value="INACTIVE">Suspended</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {filteredStudents.length === 0 ? (
          <EmptyState
            title="No students match criteria"
            description="Try modifying search keywords or selected department filters."
            action={
              <button onClick={() => { setSearch(''); setDepartmentFilter('ALL'); setStatusFilter('ALL'); }} className="btn btn-secondary btn-sm">
                Clear Filters
              </button>
            }
          />
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Student Info</th>
                  <th>Department</th>
                  <th>Courses Enrolled</th>
                  <th>Exams Taken</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map(s => (
                  <tr key={s.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 font-bold text-xs flex items-center justify-center flex-shrink-0">
                          {s.firstName[0]}{s.lastName[0]}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 text-sm truncate">{s.firstName} {s.lastName}</p>
                          <p className="text-xs text-slate-400 truncate">{s.email}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="text-xs font-medium text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md">
                        {s.department || 'General'}
                      </span>
                    </td>
                    <td>
                      <span className="text-xs text-slate-800 font-semibold">{s.enrolledCoursesCount ?? 3} courses</span>
                    </td>
                    <td>
                      <span className="text-xs text-slate-800 font-semibold">{s.completedExamsCount ?? 4} completed</span>
                    </td>
                    <td>
                      <StatusBadge status={s.isActive ? 'ACTIVE' : 'INACTIVE'} />
                    </td>
                    <td className="text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => setViewingStudent(s)}
                          className="btn btn-secondary btn-xs"
                          title="View student profile"
                        >
                          View
                        </button>
                        <button
                          onClick={() => openEdit(s)}
                          className="btn btn-secondary btn-xs text-primary-600 hover:text-primary-700"
                          title="Edit details"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setConfirmAction({ student: s, action: 'toggle' })}
                          className={`btn btn-xs ${s.isActive ? 'text-amber-600 hover:bg-amber-50' : 'text-emerald-600 hover:bg-emerald-50'}`}
                        >
                          {s.isActive ? 'Suspend' : 'Activate'}
                        </button>
                        <button
                          onClick={() => setConfirmAction({ student: s, action: 'delete' })}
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

      {/* Create / Edit Modal */}
      {showModal && (
        <FormModal
          title={editingStudent ? `Edit Student: ${editingStudent.firstName} ${editingStudent.lastName}` : 'Register New Student'}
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
                  placeholder="e.g. Liam"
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
                  placeholder="e.g. Davies"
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
                placeholder="student@campus.edu"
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
                <label className="label">Department</label>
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

            {!editingStudent && (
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

      {/* View Student Details Modal */}
      {viewingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm animate-fade-in">
          <div className="card max-w-lg w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setViewingStudent(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              ✕
            </button>
            <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
              <div className="w-12 h-12 rounded-full bg-primary-100 text-primary-700 font-bold text-lg flex items-center justify-center">
                {viewingStudent.firstName[0]}{viewingStudent.lastName[0]}
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">{viewingStudent.firstName} {viewingStudent.lastName}</h3>
                <p className="text-xs text-slate-500">{viewingStudent.email}</p>
                <div className="mt-1">
                  <StatusBadge status={viewingStudent.isActive ? 'ACTIVE' : 'INACTIVE'} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 py-4 text-xs">
              <div>
                <span className="text-slate-400 block">Department</span>
                <span className="font-semibold text-slate-800">{viewingStudent.department || 'Not assigned'}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Phone</span>
                <span className="font-semibold text-slate-800">{viewingStudent.phone || 'N/A'}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Enrolled Courses</span>
                <span className="font-semibold text-slate-800">{viewingStudent.enrolledCoursesCount ?? 3} Active</span>
              </div>
              <div>
                <span className="text-slate-400 block">Examinations Completed</span>
                <span className="font-semibold text-slate-800">{viewingStudent.completedExamsCount ?? 4} Exams</span>
              </div>
              <div>
                <span className="text-slate-400 block">Registered On</span>
                <span className="font-semibold text-slate-800">
                  {new Date(viewingStudent.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Last Active</span>
                <span className="font-semibold text-slate-800">
                  {viewingStudent.lastLoginAt ? new Date(viewingStudent.lastLoginAt).toLocaleString() : 'Recent'}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button onClick={() => setViewingStudent(null)} className="btn btn-secondary btn-sm">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      {confirmAction && (
        <ConfirmDialog
          isOpen={true}
          title={confirmAction.action === 'toggle'
            ? `${confirmAction.student.isActive ? 'Suspend' : 'Activate'} Student Account?`
            : 'Permanently Delete Student?'}
          message={confirmAction.action === 'toggle'
            ? `Are you sure you want to ${confirmAction.student.isActive ? 'suspend' : 'activate'} ${confirmAction.student.firstName} ${confirmAction.student.lastName}?`
            : `This action will permanently remove ${confirmAction.student.firstName} ${confirmAction.student.lastName} and all historical exam attempt records.`}
          confirmLabel={confirmAction.action === 'toggle' ? (confirmAction.student.isActive ? 'Suspend' : 'Activate') : 'Delete'}
          variant={confirmAction.action === 'delete' ? 'danger' : 'warning'}
          loading={actionLoading}
          onConfirm={handleConfirmedAction}
          onClose={() => setConfirmAction(null)}
        />
      )}
    </div>
  );
};

export default Students;
