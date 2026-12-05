import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { PageHeader } from '../../components/ui';

const SuperAdminProfile: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [profileForm, setProfileForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
  });
  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileForm.firstName.trim() || !profileForm.lastName.trim()) {
      toast.error('First and last name are required');
      return;
    }
    setSavingProfile(true);
    try {
      const res = await api.patch('/users/profile', {
        firstName: profileForm.firstName,
        lastName: profileForm.lastName,
      });
      toast.success('Profile updated successfully');
      if (res.data?.data) updateUser(res.data.data);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pwForm.currentPassword) { toast.error('Current password is required'); return; }
    if (pwForm.newPassword.length < 8) { toast.error('New password must be at least 8 characters'); return; }
    if (pwForm.newPassword !== pwForm.confirmPassword) { toast.error('Passwords do not match'); return; }

    setSavingPw(true);
    try {
      await api.patch('/users/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      toast.success('Password changed successfully');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to change password');
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Super Admin Profile"
        subtitle="Manage your root administrative credentials and account security settings."
      />

      {/* Header Profile Identity Card */}
      <div className="card p-6 flex flex-col sm:flex-row items-center gap-5 border border-slate-200">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white text-2xl font-bold shadow-md">
          {user?.firstName?.[0] || 'S'}{user?.lastName?.[0] || 'A'}
        </div>
        <div className="text-center sm:text-left flex-1">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h2 className="text-xl font-bold text-slate-900">{user?.firstName} {user?.lastName}</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-700">
              SUPER_ADMIN
            </span>
          </div>
          <p className="text-sm text-slate-500 font-mono mt-0.5">{user?.email}</p>
          <p className="text-xs text-slate-400 mt-2">
            Highest Security Clearance · Full Global Authority over OEMS platform
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Info Form */}
        <div className="card p-6">
          <h3 className="text-base font-bold text-slate-900 mb-4">Personal Information</h3>
          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label className="label">First Name *</label>
              <input
                type="text"
                value={profileForm.firstName}
                onChange={e => setProfileForm({ ...profileForm, firstName: e.target.value })}
                className="input w-full"
                required
              />
            </div>
            <div>
              <label className="label">Last Name *</label>
              <input
                type="text"
                value={profileForm.lastName}
                onChange={e => setProfileForm({ ...profileForm, lastName: e.target.value })}
                className="input w-full"
                required
              />
            </div>
            <div>
              <label className="label">Institutional Email</label>
              <input
                type="email"
                value={profileForm.email}
                disabled
                className="input w-full bg-slate-50 text-slate-500 cursor-not-allowed"
              />
              <p className="text-[11px] text-slate-400 mt-1">Super Admin primary email is managed via environment root configs.</p>
            </div>
            <div className="pt-2">
              <button
                type="submit"
                disabled={savingProfile}
                className="btn btn-primary w-full"
              >
                {savingProfile ? 'Saving…' : 'Update Profile Details'}
              </button>
            </div>
          </form>
        </div>

        {/* Change Password Form */}
        <div className="card p-6">
          <h3 className="text-base font-bold text-slate-900 mb-4">Change Password</h3>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="label">Current Password *</label>
              <input
                type="password"
                value={pwForm.currentPassword}
                onChange={e => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                placeholder="Enter current password"
                className="input w-full"
                required
              />
            </div>
            <div>
              <label className="label">New Password *</label>
              <input
                type="password"
                value={pwForm.newPassword}
                onChange={e => setPwForm({ ...pwForm, newPassword: e.target.value })}
                placeholder="Min 8 characters"
                className="input w-full"
                required
              />
            </div>
            <div>
              <label className="label">Confirm New Password *</label>
              <input
                type="password"
                value={pwForm.confirmPassword}
                onChange={e => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                placeholder="Re-enter new password"
                className="input w-full"
                required
              />
            </div>
            <div className="pt-2">
              <button
                type="submit"
                disabled={savingPw}
                className="btn btn-outline w-full"
              >
                {savingPw ? 'Updating…' : 'Update Secure Password'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminProfile;
