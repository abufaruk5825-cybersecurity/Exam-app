import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/auth.service';
import toast from 'react-hot-toast';
import { PageHeader } from '../../components/ui';

type Tab = 'profile' | 'password' | 'system';

const Settings: React.FC = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>('profile');
  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' });
  const [saving, setSaving] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwForm.newPw !== pwForm.confirm) { toast.error('Passwords do not match'); return; }
    if (pwForm.newPw.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    setSaving(true);
    try {
      await authService.changePassword(pwForm.current, pwForm.newPw);
      toast.success('Password changed successfully');
      setPwForm({ current: '', newPw: '', confirm: '' });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  const tabs: { key: Tab; label: string; icon: string }[] = [
    { key: 'profile', label: 'Profile', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
    { key: 'password', label: 'Password', icon: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z' },
    { key: 'system', label: 'System Info', icon: 'M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18' },
  ];

  const initials = user ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() : '??';

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader
        title="Settings"
        subtitle="Manage your account profile, security, and system information."
        breadcrumb={[{ label: 'Super Admin' }, { label: 'Settings' }]}
      />

      {/* Tab switcher */}
      <div className="flex gap-1 bg-slate-100 rounded-xl p-1 w-fit">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === t.key
                ? 'bg-white shadow-card text-slate-900'
                : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d={t.icon} />
            </svg>
            {t.label}
          </button>
        ))}
      </div>

      {/* Profile tab */}
      {tab === 'profile' && (
        <div className="card card-body space-y-5">
          <h3 className="text-base font-semibold text-slate-800">Profile Information</h3>
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white text-xl font-bold shadow-card-md flex-shrink-0">
              {initials}
            </div>
            <div>
              <p className="text-lg font-bold text-slate-900">{user?.firstName} {user?.lastName}</p>
              <p className="text-slate-500 text-sm">{user?.email}</p>
              <span className="inline-flex items-center gap-1.5 mt-2 px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-700">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                {user?.role?.replace('_', ' ')}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
            {[
              { label: 'Account Status', value: user?.isActive ? 'Active' : 'Inactive', ok: user?.isActive },
              { label: 'Email Verified', value: user?.isEmailVerified ? 'Verified' : 'Unverified', ok: user?.isEmailVerified },
              { label: 'Member Since', value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long' }) : '—' },
              { label: 'Last Login', value: user?.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : 'Now' },
            ].map(f => (
              <div key={f.label}>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{f.label}</p>
                <p className={`text-sm font-medium mt-0.5 ${f.ok === false ? 'text-amber-600' : f.ok === true ? 'text-emerald-600' : 'text-slate-900'}`}>
                  {f.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Password tab */}
      {tab === 'password' && (
        <div className="card card-body">
          <h3 className="text-base font-semibold text-slate-800 mb-5">Change Password</h3>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="label">Current Password</label>
              <input type="password" value={pwForm.current} onChange={e => setPwForm(f => ({ ...f, current: e.target.value }))}
                required placeholder="Enter current password" className="input" />
            </div>
            <div>
              <label className="label">New Password</label>
              <input type="password" value={pwForm.newPw} onChange={e => setPwForm(f => ({ ...f, newPw: e.target.value }))}
                required minLength={8} placeholder="Minimum 8 characters" className="input" />
              <p className="text-xs text-slate-500 mt-1">Must contain uppercase, lowercase and a number</p>
            </div>
            <div>
              <label className="label">Confirm New Password</label>
              <input type="password" value={pwForm.confirm} onChange={e => setPwForm(f => ({ ...f, confirm: e.target.value }))}
                required placeholder="Repeat new password"
                className={`input ${pwForm.confirm && pwForm.newPw !== pwForm.confirm ? 'input-error' : ''}`} />
              {pwForm.confirm && pwForm.newPw !== pwForm.confirm && (
                <p className="text-xs text-red-500 mt-1">Passwords don't match</p>
              )}
            </div>
            <button type="submit" disabled={saving} className="btn btn-primary w-full justify-center py-3">
              {saving ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Changing…
                </span>
              ) : 'Change Password'}
            </button>
          </form>
        </div>
      )}

      {/* System tab */}
      {tab === 'system' && (
        <div className="card card-body space-y-4">
          <h3 className="text-base font-semibold text-slate-800">System Information</h3>
          <div className="space-y-0 divide-y divide-slate-100">
            {[
              { label: 'Application', value: 'Online Examination Management System (OEMS)' },
              { label: 'Version', value: '1.0.0' },
              { label: 'Backend', value: 'Express.js + TypeScript' },
              { label: 'Database', value: 'PostgreSQL + Prisma ORM' },
              { label: 'Frontend', value: 'React 18 + Vite + Tailwind CSS' },
              { label: 'Authentication', value: 'JWT (Access + Refresh Tokens)' },
            ].map(f => (
              <div key={f.label} className="flex gap-6 py-3">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide w-36 flex-shrink-0 pt-0.5">{f.label}</span>
                <span className="text-sm text-slate-900 font-medium">{f.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
