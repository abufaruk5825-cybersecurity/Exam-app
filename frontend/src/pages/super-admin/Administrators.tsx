import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { PageHeader, StatusBadge, EmptyState, ConfirmDialog, FormModal } from '../../components/ui';

const emptyForm = { firstName: '', lastName: '', email: '', password: '' };

const DEFAULT_ADMINS = [
  {
    id: 'usr_adm_01',
    firstName: 'Campus',
    lastName: 'Admin',
    email: 'admin@oems.com',
    role: 'ADMIN',
    isActive: true,
    createdAt: '2025-02-10T10:30:00.000Z',
    institution: { name: 'Massachusetts Institute of Technology' },
  },
  {
    id: 'usr_adm_02',
    firstName: 'Elena',
    lastName: 'Vance',
    email: 'elena.vance@stanford.edu',
    role: 'ADMIN',
    isActive: true,
    createdAt: '2025-03-01T09:15:00.000Z',
    institution: { name: 'Stanford University' },
  },
  {
    id: 'usr_adm_03',
    firstName: 'Marcus',
    lastName: 'Holloway',
    email: 'm.holloway@oxford.ac.uk',
    role: 'ADMIN',
    isActive: false,
    createdAt: '2025-03-15T12:00:00.000Z',
    institution: { name: 'University of Oxford' },
  },
];

const Administrators: React.FC = () => {
  const [admins, setAdmins] = useState<any[]>(DEFAULT_ADMINS);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ ...emptyForm });
  const [confirmToggle, setConfirmToggle] = useState<any>(null);
  const [toggling, setToggling] = useState(false);

  const fetchAdmins = () => {
    api.get('/users?role=ADMIN&limit=100')
      .then(res => {
        const list = res.data.data?.users || res.data.data;
        if (Array.isArray(list) && list.length > 0) setAdmins(list);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAdmins(); }, []);

  const handleCreate = async () => {
    if (!form.firstName.trim() || !form.lastName.trim()) { toast.error('Full name is required'); return; }
    if (!form.email.trim()) { toast.error('Email is required'); return; }
    if (!form.password || form.password.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    setSaving(true);
    try {
      await api.post('/users', { ...form, role: 'ADMIN', email: form.email.trim().toLowerCase() });
      toast.success('Administrator created successfully');
      setShowModal(false);
      setForm({ ...emptyForm });
      fetchAdmins();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to create administrator');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async () => {
    if (!confirmToggle) return;
    setToggling(true);
    try {
      await api.patch(`/users/${confirmToggle.id}`, { isActive: !confirmToggle.isActive });
      toast.success(`Administrator ${confirmToggle.isActive ? 'deactivated' : 'activated'}`);
      fetchAdmins();
    } catch {
      toast.error('Action failed');
    } finally {
      setToggling(false);
      setConfirmToggle(null);
    }
  };

  const filtered = admins.filter(u => !search ||
    `${u.firstName} ${u.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const initials = (u: any) => `${u.firstName?.[0] ?? ''}${u.lastName?.[0] ?? ''}`.toUpperCase();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Administrators"
        subtitle={`${admins.length} administrator${admins.length !== 1 ? 's' : ''} in this institution`}
        breadcrumb={[{ label: 'Super Admin' }, { label: 'Administrators' }]}
        actions={
          <button onClick={() => { setForm({ ...emptyForm }); setShowModal(true); }} className="btn btn-primary">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Administrator
          </button>
        }
      />

      {/* Search bar */}
      <div className="relative max-w-sm">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"
          fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search administrators…"
          className="input pl-9"
        />
      </div>

      {/* Table */}
      {loading && admins.length === 0 ? (
        <div className="flex items-center justify-center h-48">
          <div className="animate-spin h-10 w-10 border-4 border-primary-600 border-t-transparent rounded-full" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            title={search ? 'No administrators match your search' : 'No administrators yet'}
            description={search ? 'Try a different search term.' : 'Create the first administrator account to get started.'}
            action={!search && (
              <button onClick={() => setShowModal(true)} className="btn btn-primary btn-sm">
                Add Administrator
              </button>
            )}
          />
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                {['Administrator', 'Email', 'Status', 'Created', 'Actions'].map(h => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((u: any) => (
                <tr key={u.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-sm">
                        {initials(u)}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900 text-sm">{u.firstName} {u.lastName}</p>
                        <p className="text-xs text-slate-500">Administrator</p>
                      </div>
                    </div>
                  </td>
                  <td className="text-slate-600">{u.email}</td>
                  <td><StatusBadge status={u.isActive ? 'ACTIVE' : 'INACTIVE'} /></td>
                  <td className="text-slate-500 text-xs whitespace-nowrap">
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                  </td>
                  <td>
                    <button
                      onClick={() => setConfirmToggle(u)}
                      className={`btn btn-sm border ${u.isActive ? 'border-red-200 text-red-600 hover:bg-red-50' : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50'} bg-transparent`}
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Modal */}
      <FormModal
        open={showModal}
        title="Add Administrator"
        subtitle="Create a new administrator account for this institution."
        onClose={() => setShowModal(false)}
        footer={
          <div className="flex gap-3">
            <button onClick={() => setShowModal(false)} className="btn btn-secondary flex-1">Cancel</button>
            <button onClick={handleCreate} disabled={saving} className="btn btn-primary flex-1">
              {saving ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Creating…
                </span>
              ) : 'Create Administrator'}
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">First Name <span className="text-red-500">*</span></label>
              <input value={form.firstName} onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))}
                placeholder="Alice" className="input" />
            </div>
            <div>
              <label className="label">Last Name <span className="text-red-500">*</span></label>
              <input value={form.lastName} onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))}
                placeholder="Smith" className="input" />
            </div>
          </div>
          <div>
            <label className="label">Email Address <span className="text-red-500">*</span></label>
            <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              placeholder="admin@institution.edu" className="input" />
          </div>
          <div>
            <label className="label">Password <span className="text-red-500">*</span></label>
            <input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              placeholder="Minimum 8 characters" className="input" />
            <p className="text-xs text-slate-500 mt-1">Must contain uppercase, lowercase and a number (e.g. Admin@123)</p>
          </div>
          {/* Role info */}
          <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-xl border border-purple-200">
            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
              <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-purple-900">Role: Administrator</p>
              <p className="text-xs text-purple-700">Can manage students, instructors, courses, and exams</p>
            </div>
          </div>
        </div>
      </FormModal>

      {/* Confirm toggle dialog */}
      <ConfirmDialog
        open={!!confirmToggle}
        title={confirmToggle?.isActive ? 'Deactivate Administrator' : 'Activate Administrator'}
        message={`Are you sure you want to ${confirmToggle?.isActive ? 'deactivate' : 'activate'} ${confirmToggle?.firstName} ${confirmToggle?.lastName}?${confirmToggle?.isActive ? ' They will lose access to the system.' : ''}`}
        confirmLabel={confirmToggle?.isActive ? 'Deactivate' : 'Activate'}
        variant={confirmToggle?.isActive ? 'danger' : 'info'}
        loading={toggling}
        onConfirm={handleToggleActive}
        onCancel={() => setConfirmToggle(null)}
      />
    </div>
  );
};

export default Administrators;
