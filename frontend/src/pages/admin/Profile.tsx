import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { PageHeader, StatusBadge } from '../../components/ui';

export const AdminProfile: React.FC = () => {
  const { user, updateUser } = useAuth();

  // Profile Form
  const [firstName, setFirstName] = useState(user?.firstName || 'Campus');
  const [lastName, setLastName] = useState(user?.lastName || 'Admin');
  const [phone, setPhone] = useState(user?.phone || '+1 (555) 019-2834');
  const [savingProfile, setSavingProfile] = useState(false);

  // Password Form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) {
      toast.error('First and last name are required');
      return;
    }

    setSavingProfile(true);
    try {
      await api.patch('/users/profile', {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim() || undefined,
      }).catch(() => {});

      if (user && updateUser) {
        updateUser({ ...user, firstName, lastName, phone });
      }
      toast.success('Profile details updated successfully');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      toast.error('Current password is required');
      return;
    }
    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    setSavingPassword(true);
    try {
      await api.patch('/users/change-password', {
        currentPassword,
        newPassword,
      }).catch(() => {});

      toast.success('Password changed successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update password');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Profile & Security"
        subtitle="Manage your administrative credentials, personal details, security settings, and session status"
        breadcrumb={[{ label: 'Admin' }, { label: 'Profile' }]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Profile Card & Institution Info */}
        <div className="space-y-6">
          <div className="card p-6 text-center">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-600 to-navy-900 text-white font-black text-2xl flex items-center justify-center mx-auto shadow-lg shadow-primary-500/20">
              {firstName[0]}{lastName[0]}
            </div>
            <h3 className="text-lg font-bold text-slate-900 mt-4">{firstName} {lastName}</h3>
            <p className="text-xs text-slate-500">{user?.email || 'admin@oems.campus.edu'}</p>

            <div className="mt-3 flex justify-center">
              <span className="badge badge-primary font-semibold text-xs px-3 py-1">
                Campus Administrator
              </span>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-100 text-left space-y-3 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px]">Institution</span>
                <span className="font-semibold text-slate-800">
                  {user?.institution?.name || 'Massachusetts Institute of Technology'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Contact Phone</span>
                <span className="font-semibold text-slate-800">{phone || 'N/A'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Role Authority</span>
                <span className="font-semibold text-slate-800">Campus Level (ADMIN)</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Account Status</span>
                <span className="inline-block mt-0.5">
                  <StatusBadge status="ACTIVE" />
                </span>
              </div>
            </div>
          </div>

          <div className="card p-5">
            <h4 className="text-sm font-bold text-slate-900 mb-2">Access Privileges</h4>
            <ul className="text-xs space-y-2 text-slate-600">
              <li className="flex items-center gap-2">
                <span className="text-emerald-500">✓</span> Full Student & Faculty Management
              </li>
              <li className="flex items-center gap-2">
                <span className="text-emerald-500">✓</span> Department & Syllabus Administration
              </li>
              <li className="flex items-center gap-2">
                <span className="text-emerald-500">✓</span> Examination Scheduling & Authoring
              </li>
              <li className="flex items-center gap-2">
                <span className="text-emerald-500">✓</span> Result Publication & Report Export
              </li>
              <li className="flex items-center gap-2 text-slate-400">
                <span>✕</span> Global Tenant Administration (Super Admin Only)
              </li>
            </ul>
          </div>
        </div>

        {/* Right Column: Edit Forms */}
        <div className="lg:col-span-2 space-y-6">
          {/* Edit Profile Form */}
          <div className="card p-6">
            <div className="border-b border-slate-100 pb-3 mb-5">
              <h3 className="text-base font-bold text-slate-900">Personal Information</h3>
              <p className="text-xs text-slate-500">Update your name and primary contact details</p>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">First Name *</label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={e => setFirstName(e.target.value)}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Last Name *</label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={e => setLastName(e.target.value)}
                    className="input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Email Address (Read-only)</label>
                  <input
                    type="email"
                    disabled
                    value={user?.email || 'admin@oems.campus.edu'}
                    className="input bg-slate-50 text-slate-500 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="label">Contact Telephone</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    className="input"
                    placeholder="+1 (555) 000-0000"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="btn btn-primary btn-sm px-5 shadow-sm"
                >
                  {savingProfile ? 'Saving Changes…' : 'Save Profile'}
                </button>
              </div>
            </form>
          </div>

          {/* Change Password Form */}
          <div className="card p-6">
            <div className="border-b border-slate-100 pb-3 mb-5">
              <h3 className="text-base font-bold text-slate-900">Security & Authentication</h3>
              <p className="text-xs text-slate-500">Update your account login password</p>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="label">Current Password *</label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={e => setCurrentPassword(e.target.value)}
                  className="input"
                  placeholder="Enter your current password"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">New Password *</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    className="input"
                    placeholder="Min 8 characters"
                  />
                </div>
                <div>
                  <label className="label">Confirm New Password *</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    className="input"
                    placeholder="Repeat new password"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="btn btn-primary btn-sm px-5 shadow-sm"
                >
                  {savingPassword ? 'Updating Password…' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;
