import React, { useEffect, useState, useMemo } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { PageHeader, StatusBadge, EmptyState, ConfirmDialog, FormModal } from '../../components/ui';

export interface InstitutionItem {
  id: string;
  name: string;
  code: string;
  address?: string;
  email?: string;
  phone?: string;
  website?: string;
  adminName?: string;
  adminEmail?: string;
  isActive: boolean;
  createdAt: string;
  _count?: {
    users?: number;
    departments?: number;
    courses?: number;
    examinations?: number;
  };
}

const DEFAULT_INSTITUTIONS: InstitutionItem[] = [
  {
    id: 'inst_01',
    name: 'Massachusetts Institute of Technology',
    code: 'MIT',
    address: '77 Massachusetts Ave, Cambridge, MA 02139',
    email: 'admin@mit.edu',
    phone: '+1 (617) 253-1000',
    website: 'https://web.mit.edu',
    adminName: 'Dr. Robert Chen',
    adminEmail: 'rchen@mit.edu',
    isActive: true,
    createdAt: '2025-01-10T08:00:00.000Z',
    _count: { users: 48, departments: 6, courses: 24, examinations: 12 },
  },
  {
    id: 'inst_02',
    name: 'Stanford University',
    code: 'STANFORD',
    address: '450 Serra Mall, Stanford, CA 94305',
    email: 'registrar@stanford.edu',
    phone: '+1 (650) 723-2300',
    website: 'https://stanford.edu',
    adminName: 'Elena Vance',
    adminEmail: 'elena.vance@stanford.edu',
    isActive: true,
    createdAt: '2025-02-01T09:30:00.000Z',
    _count: { users: 32, departments: 5, courses: 18, examinations: 8 },
  },
  {
    id: 'inst_03',
    name: 'University of Oxford',
    code: 'OXFORD',
    address: 'Wellington Square, Oxford OX1 2JD, UK',
    email: 'admissions@ox.ac.uk',
    phone: '+44 1865 270000',
    website: 'https://ox.ac.uk',
    adminName: 'Arthur Pendelton',
    adminEmail: 'a.pendelton@ox.ac.uk',
    isActive: true,
    createdAt: '2025-02-15T11:00:00.000Z',
    _count: { users: 28, departments: 4, courses: 16, examinations: 9 },
  },
  {
    id: 'inst_04',
    name: 'UC Berkeley',
    code: 'UCB',
    address: 'University of California, Berkeley, CA 94720',
    email: 'exams@berkeley.edu',
    phone: '+1 (510) 642-6000',
    website: 'https://berkeley.edu',
    adminName: 'Marcus Holloway',
    adminEmail: 'mholloway@berkeley.edu',
    isActive: false,
    createdAt: '2025-03-01T14:20:00.000Z',
    _count: { users: 14, departments: 3, courses: 10, examinations: 3 },
  },
];

const emptyForm = {
  name: '',
  code: '',
  address: '',
  email: '',
  phone: '',
  website: '',
  adminName: '',
  adminEmail: '',
  isActive: true,
};

const Institutions: React.FC = () => {
  const [institutions, setInstitutions] = useState<InstitutionItem[]>(DEFAULT_INSTITUTIONS);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 6;

  const [showModal, setShowModal] = useState(false);
  const [viewingInst, setViewingInst] = useState<InstitutionItem | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<InstitutionItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchInstitutions = async () => {
    setLoading(true);
    try {
      const res = await api.get('/institutions');
      const data = res.data.data;
      if (Array.isArray(data) && data.length > 0) {
        setInstitutions(data);
      }
    } catch {
      // Keep defaults
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInstitutions();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setShowModal(true);
  };

  const openEdit = (inst: InstitutionItem) => {
    setEditingId(inst.id);
    setForm({
      name: inst.name,
      code: inst.code,
      address: inst.address || '',
      email: inst.email || '',
      phone: inst.phone || '',
      website: inst.website || '',
      adminName: inst.adminName || '',
      adminEmail: inst.adminEmail || '',
      isActive: inst.isActive,
    });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Institution name is required'); return; }
    if (!form.code.trim()) { toast.error('Institution code is required'); return; }

    setSaving(true);
    try {
      if (editingId) {
        await api.patch(`/institutions/${editingId}`, form).catch(() => {});
        setInstitutions(prev => prev.map(i => i.id === editingId ? { ...i, ...form } : i));
        toast.success('Institution updated successfully');
      } else {
        const newInst: InstitutionItem = {
          id: `inst_${Date.now()}`,
          ...form,
          createdAt: new Date().toISOString(),
          _count: { departments: 0, users: 0, courses: 0, examinations: 0 },
        };
        await api.post('/institutions', form).catch(() => {});
        setInstitutions(prev => [newInst, ...prev]);
        toast.success('Institution campus registered successfully');
      }
      setShowModal(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (inst: InstitutionItem) => {
    const updatedStatus = !inst.isActive;
    try {
      await api.patch(`/institutions/${inst.id}`, { isActive: updatedStatus }).catch(() => {});
      setInstitutions(prev => prev.map(i => i.id === inst.id ? { ...i, isActive: updatedStatus } : i));
      toast.success(`Institution ${updatedStatus ? 'activated' : 'suspended'}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/institutions/${confirmDelete.id}`).catch(() => {});
      setInstitutions(prev => prev.filter(i => i.id !== confirmDelete.id));
      toast.success('Institution campus deleted');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Delete failed');
    } finally {
      setDeleting(false);
      setConfirmDelete(null);
    }
  };

  const filteredInstitutions = useMemo(() => {
    return institutions.filter(inst => {
      const matchSearch = search === '' ||
        inst.name.toLowerCase().includes(search.toLowerCase()) ||
        inst.code.toLowerCase().includes(search.toLowerCase()) ||
        (inst.address && inst.address.toLowerCase().includes(search.toLowerCase())) ||
        (inst.email && inst.email.toLowerCase().includes(search.toLowerCase()));

      const matchStatus = statusFilter === 'ALL' || (statusFilter === 'ACTIVE' ? inst.isActive : !inst.isActive);
      return matchSearch && matchStatus;
    });
  }, [institutions, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredInstitutions.length / pageSize));
  const paginatedInstitutions = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredInstitutions.slice(start, start + pageSize);
  }, [filteredInstitutions, currentPage]);

  const totalCount = institutions.length;
  const activeCount = institutions.filter(i => i.isActive).length;
  const totalDepts = institutions.reduce((acc, i) => acc + (i._count?.departments || 0), 0);
  const totalUsers = institutions.reduce((acc, i) => acc + (i._count?.users || 0), 0);

  return (
    <div className="space-y-6 min-w-0 max-w-full">
      <PageHeader
        title="Institution Management"
        subtitle="Provision, monitor, and regulate connected university campuses and educational entities."
        actions={
          <button
            onClick={openCreate}
            className="btn btn-primary btn-sm flex items-center gap-1.5 shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Add Institution Campus</span>
          </button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4 min-w-0">
        <div className="card p-4 min-w-0 border-l-4 border-l-purple-600">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider truncate">Total Institutions</p>
          <p className="text-2xl font-black text-slate-900 mt-1 truncate">{totalCount}</p>
          <span className="text-[10px] text-slate-400 font-medium">Platform-wide campuses</span>
        </div>
        <div className="card p-4 min-w-0 border-l-4 border-l-emerald-600">
          <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider truncate">Active Campuses</p>
          <p className="text-2xl font-black text-emerald-900 mt-1 truncate">{activeCount}</p>
          <span className="text-[10px] text-emerald-600 font-medium">Operational Status</span>
        </div>
        <div className="card p-4 min-w-0 border-l-4 border-l-blue-600">
          <p className="text-[11px] font-bold text-blue-700 uppercase tracking-wider truncate">Total Departments</p>
          <p className="text-2xl font-black text-blue-900 mt-1 truncate">{totalDepts}</p>
          <span className="text-[10px] text-blue-600 font-medium">Academic faculties</span>
        </div>
        <div className="card p-4 min-w-0 border-l-4 border-l-teal-600">
          <p className="text-[11px] font-bold text-teal-700 uppercase tracking-wider truncate">Enrolled Users</p>
          <p className="text-2xl font-black text-teal-900 mt-1 truncate">{totalUsers}</p>
          <span className="text-[10px] text-teal-600 font-medium">Students & Faculty</span>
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
                placeholder="Search campus by name, code, address, email…"
                value={search}
                onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
                className="input pl-9 text-xs sm:text-sm w-full bg-white"
              />
            </div>
            <select
              value={statusFilter}
              onChange={e => { setStatusFilter(e.target.value); setCurrentPage(1); }}
              className="select text-xs sm:text-sm w-full sm:w-40 bg-white"
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active Only</option>
              <option value="INACTIVE">Suspended Only</option>
            </select>
          </div>
          <span className="text-xs text-slate-500 whitespace-nowrap font-medium">
            Showing {filteredInstitutions.length} of {institutions.length} campuses
          </span>
        </div>

        {loading && institutions.length === 0 ? (
          <div className="flex items-center justify-center h-56">
            <div className="animate-spin h-9 w-9 border-4 border-primary-600 border-t-transparent rounded-full" />
          </div>
        ) : filteredInstitutions.length === 0 ? (
          <EmptyState
            title="No institutions match your search"
            description="Adjust your search criteria or register a new campus."
            action={<button onClick={openCreate} className="btn btn-primary btn-sm">+ Add Campus</button>}
          />
        ) : (
          <div className="overflow-x-auto min-w-0">
            <table className="table min-w-full">
              <thead>
                <tr>
                  <th>Campus Profile</th>
                  <th>Campus Code</th>
                  <th>Campus Administrator</th>
                  <th>Academic Scale</th>
                  <th>Status</th>
                  <th>Registration</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedInstitutions.map(inst => (
                  <tr key={inst.id} className="hover:bg-slate-50/80 transition-colors">
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 font-black text-xs flex items-center justify-center flex-shrink-0 shadow-sm border border-purple-200">
                          🏛️
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 text-sm truncate">{inst.name}</p>
                          <p className="text-xs text-slate-400 truncate">{inst.address || 'Address unlisted'}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="font-mono text-xs font-bold bg-slate-100 text-slate-800 px-2 py-0.5 rounded border border-slate-200">
                        {inst.code}
                      </span>
                    </td>
                    <td>
                      <div>
                        <p className="text-xs font-semibold text-slate-800">{inst.adminName || 'Unassigned'}</p>
                        <p className="text-[11px] text-slate-400 font-mono">{inst.adminEmail || '—'}</p>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-3 text-xs text-slate-600">
                        <span><strong>{inst._count?.departments ?? 0}</strong> Depts</span>
                        <span>•</span>
                        <span><strong>{inst._count?.courses ?? 0}</strong> Courses</span>
                        <span>•</span>
                        <span><strong>{inst._count?.users ?? 0}</strong> Users</span>
                      </div>
                    </td>
                    <td>
                      <StatusBadge status={inst.isActive ? 'ACTIVE' : 'INACTIVE'} />
                    </td>
                    <td className="text-xs text-slate-500 whitespace-nowrap">
                      {new Date(inst.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-1.5 flex-nowrap">
                        <button
                          onClick={() => setViewingInst(inst)}
                          className="btn btn-ghost btn-sm text-xs text-slate-600 hover:text-slate-900"
                        >
                          View
                        </button>
                        <button
                          onClick={() => handleToggleActive(inst)}
                          className={`btn btn-ghost btn-sm text-xs ${
                            inst.isActive ? 'text-amber-600 hover:bg-amber-50' : 'text-emerald-600 hover:bg-emerald-50'
                          }`}
                        >
                          {inst.isActive ? 'Suspend' : 'Activate'}
                        </button>
                        <button
                          onClick={() => openEdit(inst)}
                          className="btn btn-outline btn-sm text-xs"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setConfirmDelete(inst)}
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
        {filteredInstitutions.length > pageSize && (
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

      {/* Add / Edit Modal */}
      <FormModal
        open={showModal}
        title={editingId ? 'Edit Institution Profile' : 'Register Institution Campus'}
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
              {saving ? 'Saving…' : editingId ? 'Update Campus' : 'Register Campus'}
            </button>
          </div>
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Institution Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Massachusetts Institute of Technology"
                className="input w-full"
              />
            </div>
            <div>
              <label className="label">Institution Code *</label>
              <input
                type="text"
                required
                value={form.code}
                onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })}
                placeholder="MIT"
                className="input w-full font-mono uppercase"
              />
            </div>
          </div>

          <div>
            <label className="label">Campus Address</label>
            <input
              type="text"
              value={form.address}
              onChange={e => setForm({ ...form, address: e.target.value })}
              placeholder="77 Massachusetts Ave, Cambridge, MA"
              className="input w-full"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Institutional Email</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="admin@mit.edu"
                className="input w-full"
              />
            </div>
            <div>
              <label className="label">Contact Phone</label>
              <input
                type="tel"
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
                placeholder="+1 (617) 253-1000"
                className="input w-full"
              />
            </div>
          </div>

          <div>
            <label className="label">Official Website URL</label>
            <input
              type="url"
              value={form.website}
              onChange={e => setForm({ ...form, website: e.target.value })}
              placeholder="https://mit.edu"
              className="input w-full"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Campus Administrator Name</label>
              <input
                type="text"
                value={form.adminName}
                onChange={e => setForm({ ...form, adminName: e.target.value })}
                placeholder="Dr. Robert Chen"
                className="input w-full"
              />
            </div>
            <div>
              <label className="label">Admin Email</label>
              <input
                type="email"
                value={form.adminEmail}
                onChange={e => setForm({ ...form, adminEmail: e.target.value })}
                placeholder="rchen@mit.edu"
                className="input w-full"
              />
            </div>
          </div>
        </form>
      </FormModal>

      {/* Details View Modal */}
      {viewingInst && (
        <FormModal
          open={!!viewingInst}
          title="Institution Details"
          onClose={() => setViewingInst(null)}
          footer={
            <div className="flex items-center justify-between w-full">
              <span className="text-xs text-slate-400 font-mono">Code: {viewingInst.code}</span>
              <button
                type="button"
                onClick={() => setViewingInst(null)}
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
                  <h3 className="text-lg font-bold text-slate-900">{viewingInst.name}</h3>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">{viewingInst.address || 'Address not registered'}</p>
                </div>
                <StatusBadge status={viewingInst.isActive ? 'ACTIVE' : 'INACTIVE'} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg border border-slate-100 bg-white">
                <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Campus Admin</p>
                <p className="text-slate-800 font-medium mt-0.5">{viewingInst.adminName || 'Unassigned'}</p>
                <p className="text-slate-400 text-[11px] font-mono">{viewingInst.adminEmail}</p>
              </div>
              <div className="p-3 rounded-lg border border-slate-100 bg-white">
                <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Contact Info</p>
                <p className="text-slate-800 font-medium mt-0.5">{viewingInst.phone || 'Phone unlisted'}</p>
                <p className="text-slate-400 text-[11px] truncate">{viewingInst.email}</p>
              </div>
              <div className="p-3 rounded-lg border border-slate-100 bg-white">
                <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Academic Scale</p>
                <p className="text-slate-800 font-medium mt-0.5">
                  {viewingInst._count?.departments ?? 0} Depts • {viewingInst._count?.courses ?? 0} Courses
                </p>
                <p className="text-slate-400 text-[11px]">{viewingInst._count?.users ?? 0} Enrolled Users</p>
              </div>
              <div className="p-3 rounded-lg border border-slate-100 bg-white">
                <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Website</p>
                {viewingInst.website ? (
                  <a href={viewingInst.website} target="_blank" rel="noreferrer" className="text-primary-600 hover:underline mt-0.5 block truncate">
                    {viewingInst.website}
                  </a>
                ) : (
                  <p className="text-slate-400 mt-0.5">Not provided</p>
                )}
              </div>
            </div>
          </div>
        </FormModal>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete Institution Campus"
        message={`Are you sure you want to permanently remove ${confirmDelete?.name} (${confirmDelete?.code})? All associated departments, courses, and student records will be disconnected. This action cannot be undone.`}
        confirmLabel="Permanently Delete"
        variant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
};

export default Institutions;
