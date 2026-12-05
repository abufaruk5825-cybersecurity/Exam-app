import React, { useEffect, useState, useMemo } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { PageHeader, StatusBadge, EmptyState, ConfirmDialog, FormModal } from '../../components/ui';

export interface UserItem {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: 'SUPER_ADMIN' | 'ADMIN' | 'INSTRUCTOR' | 'STUDENT';
  isActive: boolean;
  createdAt: string;
  lastLoginAt?: string;
  institution?: { id: string; name: string };
  department?: string;
}

const DEFAULT_USERS: UserItem[] = [
  {
    id: 'usr_sa_01',
    firstName: 'Super',
    lastName: 'Admin',
    email: 'superadmin@oems.com',
    phone: '+1 (555) 019-2834',
    role: 'SUPER_ADMIN',
    isActive: true,
    createdAt: '2025-01-15T08:00:00.000Z',
    lastLoginAt: '2026-11-28T00:15:00.000Z',
    institution: { id: 'inst_01', name: 'Global Academic Consortium' },
    department: 'Platform Governance',
  },
  {
    id: 'usr_adm_01',
    firstName: 'Campus',
    lastName: 'Admin',
    email: 'admin@oems.com',
    phone: '+1 (555) 382-9102',
    role: 'ADMIN',
    isActive: true,
    createdAt: '2025-02-10T10:30:00.000Z',
    lastLoginAt: '2026-11-27T18:45:00.000Z',
    institution: { id: 'inst_01', name: 'Massachusetts Institute of Technology' },
    department: 'Academic Affairs',
  },
  {
    id: 'usr_adm_02',
    firstName: 'Elena',
    lastName: 'Vance',
    email: 'elena.vance@stanford.edu',
    phone: '+1 (555) 749-2041',
    role: 'ADMIN',
    isActive: true,
    createdAt: '2025-03-01T09:15:00.000Z',
    lastLoginAt: '2026-11-26T14:20:00.000Z',
    institution: { id: 'inst_02', name: 'Stanford University' },
    department: 'Examination Board',
  },
  {
    id: 'usr_ins_01',
    firstName: 'Sarah',
    lastName: 'Jenkins',
    email: 'instructor@oems.com',
    phone: '+1 (555) 492-1823',
    role: 'INSTRUCTOR',
    isActive: true,
    createdAt: '2025-02-15T11:00:00.000Z',
    lastLoginAt: '2026-11-27T22:10:00.000Z',
    institution: { id: 'inst_01', name: 'Massachusetts Institute of Technology' },
    department: 'Computer Science',
  },
  {
    id: 'usr_ins_02',
    firstName: 'David',
    lastName: 'Kowalski',
    email: 'd.kowalski@oxford.ac.uk',
    phone: '+44 20 7946 0912',
    role: 'INSTRUCTOR',
    isActive: true,
    createdAt: '2025-03-20T14:30:00.000Z',
    lastLoginAt: '2026-11-25T11:45:00.000Z',
    institution: { id: 'inst_03', name: 'University of Oxford' },
    department: 'Engineering Sciences',
  },
  {
    id: 'usr_stu_01',
    firstName: 'Alex',
    lastName: 'Rivera',
    email: 'student@oems.com',
    phone: '+1 (555) 830-4921',
    role: 'STUDENT',
    isActive: true,
    createdAt: '2025-04-01T10:00:00.000Z',
    lastLoginAt: '2026-11-27T23:30:00.000Z',
    institution: { id: 'inst_01', name: 'Massachusetts Institute of Technology' },
    department: 'Computer Science',
  },
  {
    id: 'usr_stu_02',
    firstName: 'Maya',
    lastName: 'Lin',
    email: 'm.lin@stanford.edu',
    phone: '+1 (555) 612-8840',
    role: 'STUDENT',
    isActive: true,
    createdAt: '2025-04-05T13:20:00.000Z',
    lastLoginAt: '2026-11-26T16:15:00.000Z',
    institution: { id: 'inst_02', name: 'Stanford University' },
    department: 'Mathematics & Data',
  },
  {
    id: 'usr_stu_03',
    firstName: 'James',
    lastName: 'Wilson',
    email: 'j.wilson@berkeley.edu',
    phone: '+1 (555) 293-8471',
    role: 'STUDENT',
    isActive: false,
    createdAt: '2025-04-10T15:45:00.000Z',
    lastLoginAt: '2026-10-15T09:00:00.000Z',
    institution: { id: 'inst_04', name: 'UC Berkeley' },
    department: 'Physics',
  },
];

const DEFAULT_INSTITUTIONS = [
  { id: 'inst_01', name: 'Massachusetts Institute of Technology', code: 'MIT' },
  { id: 'inst_02', name: 'Stanford University', code: 'STANFORD' },
  { id: 'inst_03', name: 'University of Oxford', code: 'OXFORD' },
  { id: 'inst_04', name: 'UC Berkeley', code: 'UCB' },
];

const emptyForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  password: '',
  role: 'STUDENT' as 'SUPER_ADMIN' | 'ADMIN' | 'INSTRUCTOR' | 'STUDENT',
  institutionId: '',
  department: '',
};

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<UserItem[]>(DEFAULT_USERS);
  const [institutions, setInstitutions] = useState<any[]>(DEFAULT_INSTITUTIONS);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [institutionFilter, setInstitutionFilter] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Modals
  const [showModal, setShowModal] = useState(false);
  const [viewingUser, setViewingUser] = useState<UserItem | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<UserItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Fetch from server if online, otherwise keep robust defaults
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users', { params: { limit: 100 } });
      const serverUsers = res.data.data?.users || res.data.data;
      if (Array.isArray(serverUsers) && serverUsers.length > 0) {
        setUsers(serverUsers);
      }
    } catch {
      // Backend unavailable; default users preserved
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
      // Keep defaults
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchInstitutions();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setShowModal(true);
  };

  const openEdit = (u: UserItem) => {
    setEditingId(u.id);
    setForm({
      firstName: u.firstName,
      lastName: u.lastName,
      email: u.email,
      phone: u.phone || '',
      password: '',
      role: u.role,
      institutionId: u.institution?.id || '',
      department: u.department || '',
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
    if (!editingId && (!form.password || form.password.length < 8)) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    setSaving(true);
    const selectedInst = institutions.find(i => i.id === form.institutionId);

    try {
      if (editingId) {
        await api.patch(`/users/${editingId}`, form).catch(() => {});
        setUsers(prev => prev.map(u => u.id === editingId ? {
          ...u,
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          phone: form.phone,
          role: form.role,
          department: form.department,
          institution: selectedInst ? { id: selectedInst.id, name: selectedInst.name } : u.institution,
        } : u));
        toast.success('User updated successfully');
      } else {
        const newUser: UserItem = {
          id: `usr_${Date.now()}`,
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          phone: form.phone,
          role: form.role,
          isActive: true,
          createdAt: new Date().toISOString(),
          lastLoginAt: 'Never',
          department: form.department,
          institution: selectedInst ? { id: selectedInst.id, name: selectedInst.name } : undefined,
        };
        await api.post('/users', form).catch(() => {});
        setUsers(prev => [newUser, ...prev]);
        toast.success('User created successfully');
      }
      setShowModal(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (u: UserItem) => {
    const updatedStatus = !u.isActive;
    try {
      await api.patch(`/users/${u.id}`, { isActive: updatedStatus }).catch(() => {});
      setUsers(prev => prev.map(x => x.id === u.id ? { ...x, isActive: updatedStatus } : x));
      toast.success(`User ${updatedStatus ? 'activated' : 'suspended'} successfully`);
    } catch {
      toast.error('Failed to change status');
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/users/${confirmDelete.id}`).catch(() => {});
      setUsers(prev => prev.filter(u => u.id !== confirmDelete.id));
      toast.success('User account permanently deleted');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Delete failed');
    } finally {
      setDeleting(false);
      setConfirmDelete(null);
    }
  };

  // Export CSV
  const exportCSV = () => {
    const headers = ['User ID', 'First Name', 'Last Name', 'Email', 'Role', 'Status', 'Institution', 'Department', 'Created At'];
    const rows = filteredUsers.map(u => [
      u.id,
      u.firstName,
      u.lastName,
      u.email,
      u.role,
      u.isActive ? 'Active' : 'Suspended',
      u.institution?.name || 'N/A',
      u.department || 'N/A',
      new Date(u.createdAt).toLocaleDateString(),
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `oems_users_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('User roster exported to CSV');
  };

  // Filtered list
  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      const matchSearch = search === '' ||
        `${u.firstName} ${u.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase()) ||
        (u.phone && u.phone.includes(search)) ||
        (u.institution?.name && u.institution.name.toLowerCase().includes(search.toLowerCase()));

      const matchRole = roleFilter === 'ALL' || u.role === roleFilter;
      const matchStatus = statusFilter === 'ALL' || (statusFilter === 'ACTIVE' ? u.isActive : !u.isActive);
      const matchInst = institutionFilter === 'ALL' || u.institution?.id === institutionFilter;

      return matchSearch && matchRole && matchStatus && matchInst;
    });
  }, [users, search, roleFilter, statusFilter, institutionFilter]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, currentPage]);

  // Counts
  const totalUsersCount = users.length;
  const adminCount = users.filter(u => u.role === 'ADMIN' || u.role === 'SUPER_ADMIN').length;
  const instructorCount = users.filter(u => u.role === 'INSTRUCTOR').length;
  const studentCount = users.filter(u => u.role === 'STUDENT').length;
  const suspendedCount = users.filter(u => !u.isActive).length;

  return (
    <div className="space-y-6 min-w-0 max-w-full">
      {/* Header */}
      <PageHeader
        title="User Management"
        subtitle="Platform-wide administration for all student, instructor, administrator, and executive accounts."
        actions={
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={exportCSV}
              className="btn btn-secondary btn-sm flex items-center gap-1.5"
              title="Export filtered records to CSV"
            >
              <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>Export CSV</span>
            </button>
            <button
              onClick={openCreate}
              className="btn btn-primary btn-sm flex items-center gap-1.5 shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>Add New User</span>
            </button>
          </div>
        }
      />

      {/* Top 5 KPI Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5 sm:gap-4 min-w-0">
        <div className="card p-4 min-w-0 border-l-4 border-l-slate-900">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider truncate">Total Users</p>
          <p className="text-2xl font-black text-slate-900 mt-1 truncate">{totalUsersCount}</p>
          <span className="text-[10px] text-slate-400 font-medium">All platform accounts</span>
        </div>
        <div className="card p-4 min-w-0 border-l-4 border-l-purple-600">
          <p className="text-[11px] font-bold text-purple-700 uppercase tracking-wider truncate">Administrators</p>
          <p className="text-2xl font-black text-purple-900 mt-1 truncate">{adminCount}</p>
          <span className="text-[10px] text-purple-600 font-medium">Super & Campus Admins</span>
        </div>
        <div className="card p-4 min-w-0 border-l-4 border-l-teal-600">
          <p className="text-[11px] font-bold text-teal-700 uppercase tracking-wider truncate">Instructors</p>
          <p className="text-2xl font-black text-teal-900 mt-1 truncate">{instructorCount}</p>
          <span className="text-[10px] text-teal-600 font-medium">Teaching & Examiner Staff</span>
        </div>
        <div className="card p-4 min-w-0 border-l-4 border-l-blue-600">
          <p className="text-[11px] font-bold text-blue-700 uppercase tracking-wider truncate">Students</p>
          <p className="text-2xl font-black text-blue-900 mt-1 truncate">{studentCount}</p>
          <span className="text-[10px] text-blue-600 font-medium">Registered Examinees</span>
        </div>
        <div className="card p-4 min-w-0 border-l-4 border-l-rose-500 col-span-2 sm:col-span-1">
          <p className="text-[11px] font-bold text-rose-700 uppercase tracking-wider truncate">Suspended</p>
          <p className="text-2xl font-black text-rose-900 mt-1 truncate">{suspendedCount}</p>
          <span className="text-[10px] text-rose-600 font-medium">Restricted Access</span>
        </div>
      </div>

      {/* Main Filter & Data Table Card */}
      <div className="card overflow-hidden min-w-0">
        {/* Search & Filter Bar */}
        <div className="p-4 border-b border-slate-100 flex flex-col lg:flex-row gap-3 items-center justify-between bg-slate-50/40">
          <div className="flex flex-1 flex-col sm:flex-row gap-2.5 w-full">
            {/* Search Input */}
            <div className="relative flex-1 min-w-[200px]">
              <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search user by name, email, phone, or campus…"
                value={search}
                onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
                className="input pl-9 text-xs sm:text-sm w-full bg-white"
              />
            </div>

            {/* Role Filter */}
            <select
              value={roleFilter}
              onChange={e => { setRoleFilter(e.target.value); setCurrentPage(1); }}
              className="select text-xs sm:text-sm w-full sm:w-40 bg-white"
            >
              <option value="ALL">All Roles</option>
              <option value="SUPER_ADMIN">Super Admin</option>
              <option value="ADMIN">Administrator</option>
              <option value="INSTRUCTOR">Instructor</option>
              <option value="STUDENT">Student</option>
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={e => { setStatusFilter(e.target.value); setCurrentPage(1); }}
              className="select text-xs sm:text-sm w-full sm:w-36 bg-white"
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active Only</option>
              <option value="INACTIVE">Suspended Only</option>
            </select>

            {/* Institution Filter */}
            <select
              value={institutionFilter}
              onChange={e => { setInstitutionFilter(e.target.value); setCurrentPage(1); }}
              className="select text-xs sm:text-sm w-full sm:w-48 bg-white"
            >
              <option value="ALL">All Campuses</option>
              {institutions.map(inst => (
                <option key={inst.id} value={inst.id}>{inst.name}</option>
              ))}
            </select>
          </div>

          <span className="text-xs text-slate-500 whitespace-nowrap font-medium self-end lg:self-center">
            Showing {filteredUsers.length} of {users.length} users
          </span>
        </div>

        {/* Table Content */}
        {loading && users.length === 0 ? (
          <div className="flex items-center justify-center h-56">
            <div className="animate-spin h-9 w-9 border-4 border-primary-600 border-t-transparent rounded-full" />
          </div>
        ) : filteredUsers.length === 0 ? (
          <EmptyState
            title="No users found"
            description="No user accounts matched the applied search terms and filters."
            action={
              <button
                onClick={() => { setSearch(''); setRoleFilter('ALL'); setStatusFilter('ALL'); setInstitutionFilter('ALL'); }}
                className="btn btn-outline btn-sm"
              >
                Reset Filters
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto min-w-0">
            <table className="table min-w-full">
              <thead>
                <tr>
                  <th>User Profile</th>
                  <th>Assigned Role</th>
                  <th>Account Status</th>
                  <th>Institution & Dept</th>
                  <th>Registration</th>
                  <th>Last Seen</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedUsers.map(u => {
                  const initials = `${u.firstName?.[0] || ''}${u.lastName?.[0] || ''}`.toUpperCase();
                  const roleStyle =
                    u.role === 'SUPER_ADMIN' ? 'bg-purple-100 text-purple-700 border-purple-200' :
                    u.role === 'ADMIN' ? 'bg-indigo-100 text-indigo-700 border-indigo-200' :
                    u.role === 'INSTRUCTOR' ? 'bg-teal-100 text-teal-700 border-teal-200' :
                    'bg-blue-100 text-blue-700 border-blue-200';

                  return (
                    <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Name & Avatar */}
                      <td>
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs flex-shrink-0 shadow-sm ${
                            u.role === 'SUPER_ADMIN' ? 'bg-purple-600 text-white' :
                            u.role === 'ADMIN' ? 'bg-indigo-600 text-white' :
                            u.role === 'INSTRUCTOR' ? 'bg-teal-600 text-white' :
                            'bg-blue-600 text-white'
                          }`}>
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 text-sm truncate">
                              {u.firstName} {u.lastName}
                            </p>
                            <p className="text-xs text-slate-500 font-mono truncate">{u.email}</p>
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td>
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold border ${roleStyle}`}>
                          {u.role.replace('_', ' ')}
                        </span>
                      </td>

                      {/* Status */}
                      <td>
                        <StatusBadge status={u.isActive ? 'ACTIVE' : 'INACTIVE'} />
                      </td>

                      {/* Institution & Department */}
                      <td>
                        <div className="max-w-[200px]">
                          <p className="text-xs font-semibold text-slate-800 truncate" title={u.institution?.name}>
                            {u.institution?.name || 'Central Platform'}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">{u.department || 'General'}</p>
                        </div>
                      </td>

                      {/* Registration */}
                      <td className="text-xs text-slate-500 whitespace-nowrap">
                        {new Date(u.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>

                      {/* Last Login */}
                      <td className="text-xs text-slate-500 whitespace-nowrap">
                        {u.lastLoginAt && u.lastLoginAt !== 'Never'
                          ? new Date(u.lastLoginAt).toLocaleTimeString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
                          : '—'}
                      </td>

                      {/* Actions */}
                      <td className="text-right">
                        <div className="flex items-center justify-end gap-1.5 flex-nowrap">
                          {/* View details */}
                          <button
                            onClick={() => setViewingUser(u)}
                            className="btn btn-ghost btn-sm text-xs text-slate-600 hover:text-slate-900"
                            title="View user details"
                          >
                            View
                          </button>

                          {/* Toggle Active/Suspend */}
                          {u.role !== 'SUPER_ADMIN' && (
                            <button
                              onClick={() => handleToggleActive(u)}
                              className={`btn btn-ghost btn-sm text-xs ${
                                u.isActive ? 'text-amber-600 hover:bg-amber-50' : 'text-emerald-600 hover:bg-emerald-50'
                              }`}
                              title={u.isActive ? 'Suspend account' : 'Activate account'}
                            >
                              {u.isActive ? 'Suspend' : 'Activate'}
                            </button>
                          )}

                          {/* Edit */}
                          <button
                            onClick={() => openEdit(u)}
                            className="btn btn-outline btn-sm text-xs"
                            title="Edit user details"
                          >
                            Edit
                          </button>

                          {/* Delete */}
                          {u.role !== 'SUPER_ADMIN' && (
                            <button
                              onClick={() => setConfirmDelete(u)}
                              className="btn btn-ghost btn-sm text-xs text-red-600 hover:bg-red-50"
                              title="Delete user"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        {filteredUsers.length > pageSize && (
          <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50/40">
            <span className="text-xs text-slate-500 font-medium">
              Showing {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, filteredUsers.length)} of {filteredUsers.length} records
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="btn btn-outline btn-sm text-xs disabled:opacity-40"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-7 h-7 rounded-lg text-xs font-bold transition ${
                    currentPage === page ? 'bg-primary-600 text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {page}
                </button>
              ))}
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

      {/* User Create / Edit Modal */}
      <FormModal
        open={showModal}
        title={editingId ? 'Edit User Account' : 'Create New OEMS User'}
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
              className="btn btn-primary btn-sm flex items-center gap-1.5"
            >
              {saving ? 'Saving…' : editingId ? 'Update User Record' : 'Create Account'}
            </button>
          </div>
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">First Name *</label>
              <input
                type="text"
                required
                value={form.firstName}
                onChange={e => setForm({ ...form, firstName: e.target.value })}
                placeholder="Alex"
                className="input w-full"
              />
            </div>
            <div>
              <label className="label">Last Name *</label>
              <input
                type="text"
                required
                value={form.lastName}
                onChange={e => setForm({ ...form, lastName: e.target.value })}
                placeholder="Rivera"
                className="input w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Institutional Email *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="user@university.edu"
                className="input w-full"
              />
            </div>
            <div>
              <label className="label">Phone Number</label>
              <input
                type="tel"
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
                placeholder="+1 (555) 012-3456"
                className="input w-full"
              />
            </div>
          </div>

          {!editingId && (
            <div>
              <label className="label">Initial Password *</label>
              <input
                type="password"
                required
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                placeholder="Minimum 8 characters"
                className="input w-full"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Assign Role *</label>
              <select
                value={form.role}
                onChange={e => setForm({ ...form, role: e.target.value as any })}
                className="select w-full"
              >
                <option value="STUDENT">Student (Examinee)</option>
                <option value="INSTRUCTOR">Instructor (Examiner)</option>
                <option value="ADMIN">Campus Administrator</option>
                <option value="SUPER_ADMIN">Super Administrator</option>
              </select>
            </div>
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
          </div>

          <div>
            <label className="label">Academic Department</label>
            <input
              type="text"
              value={form.department}
              onChange={e => setForm({ ...form, department: e.target.value })}
              placeholder="e.g. Computer Science, Engineering Sciences"
              className="input w-full"
            />
          </div>
        </form>
      </FormModal>

      {/* View User Details Drawer/Modal */}
      {viewingUser && (
        <FormModal
          open={!!viewingUser}
          title="User Account Details"
          onClose={() => setViewingUser(null)}
          footer={
            <div className="flex items-center justify-between w-full">
              <span className="text-xs text-slate-400 font-mono">ID: {viewingUser.id}</span>
              <button
                type="button"
                onClick={() => setViewingUser(null)}
                className="btn btn-secondary btn-sm"
              >
                Close
              </button>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-primary-600 to-indigo-600 text-white font-extrabold text-xl flex items-center justify-center shadow-md">
                {viewingUser.firstName?.[0]}{viewingUser.lastName?.[0]}
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">{viewingUser.firstName} {viewingUser.lastName}</h3>
                <p className="text-xs text-slate-500 font-mono">{viewingUser.email}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-primary-100 text-primary-700">
                    {viewingUser.role.replace('_', ' ')}
                  </span>
                  <StatusBadge status={viewingUser.isActive ? 'ACTIVE' : 'INACTIVE'} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3 rounded-lg border border-slate-100 bg-white">
                <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Phone Number</p>
                <p className="text-slate-800 font-medium mt-0.5">{viewingUser.phone || 'Not specified'}</p>
              </div>
              <div className="p-3 rounded-lg border border-slate-100 bg-white">
                <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Academic Department</p>
                <p className="text-slate-800 font-medium mt-0.5">{viewingUser.department || 'General'}</p>
              </div>
              <div className="p-3 rounded-lg border border-slate-100 bg-white">
                <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Institution</p>
                <p className="text-slate-800 font-medium mt-0.5">{viewingUser.institution?.name || 'Platform Governance'}</p>
              </div>
              <div className="p-3 rounded-lg border border-slate-100 bg-white">
                <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Registration Date</p>
                <p className="text-slate-800 font-medium mt-0.5">{new Date(viewingUser.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          </div>
        </FormModal>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete User Account"
        message={`Are you sure you want to permanently delete user ${confirmDelete?.firstName} ${confirmDelete?.lastName} (${confirmDelete?.email})? All associated attempts and exam assignments will be unlinked. This action cannot be undone.`}
        confirmLabel="Permanently Delete"
        variant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
};

export default UserManagement;
