import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';
import { PageHeader } from '../../components/ui';

export const InstructorProfile: React.FC = () => {
  const { user } = useAuth();

  const [profileForm, setProfileForm] = useState({
    firstName: user?.firstName || 'Sarah',
    lastName: user?.lastName || 'Jenkins',
    email: user?.email || 'instructor@oems.com',
    phone: '+1 (555) 492-1823',
    department: 'Computer Science & Engineering',
    institution: 'Massachusetts Institute of Technology',
    officeLocation: 'Stata Center, Building 32-G784',
    academicRank: 'Associate Professor of Computer Science',
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setTimeout(() => {
      setSavingProfile(false);
      toast.success('Instructor profile updated');
    }, 400);
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword.length < 8) {
      toast.error('New password must be at least 8 characters');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setSavingPassword(true);
    setTimeout(() => {
      setSavingPassword(false);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password changed successfully');
    }, 400);
  };

  return (
    <div className="space-y-6 max-w-full">
      {/* ── Page Header ────────────────────────────────────────────── */}
      <PageHeader
        title="Instructor Profile & Credentials"
        subtitle="Manage personal academic credentials, institutional affiliations, office contact information, and security settings."
      />

      {/* ── Hero Profile Card ───────────────────────────────────────── */}
      <div className="card p-6 border-l-4 border-l-primary-600 bg-gradient-to-r from-white via-slate-50/50 to-primary-50/20">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-primary-600 text-white font-black text-2xl flex items-center justify-center shadow-md flex-shrink-0">
              {profileForm.firstName[0]}{profileForm.lastName[0]}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="badge badge-blue text-[10px] font-bold">Faculty Member</span>
                <span className="text-xs font-semibold text-slate-500">{profileForm.institution}</span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 leading-snug">
                Prof. {profileForm.firstName} {profileForm.lastName}
              </h2>
              <p className="text-xs text-primary-700 font-medium mt-0.5">
                {profileForm.academicRank} • {profileForm.department}
              </p>
            </div>
          </div>

          <div className="text-right sm:self-center text-xs text-slate-500 space-y-1">
            <p>Role: <strong className="text-slate-800">INSTRUCTOR</strong></p>
            <p>Access Privileges: <strong className="text-emerald-700">Course & Exam Lead</strong></p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Personal & Academic Details Form */}
        <div className="card p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">Academic & Office Details</h3>

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label text-xs font-bold text-slate-700">First Name</label>
                <input
                  type="text"
                  required
                  value={profileForm.firstName}
                  onChange={e => setProfileForm(f => ({ ...f, firstName: e.target.value }))}
                  className="input text-xs sm:text-sm w-full bg-slate-50 mt-1"
                />
              </div>

              <div>
                <label className="label text-xs font-bold text-slate-700">Last Name</label>
                <input
                  type="text"
                  required
                  value={profileForm.lastName}
                  onChange={e => setProfileForm(f => ({ ...f, lastName: e.target.value }))}
                  className="input text-xs sm:text-sm w-full bg-slate-50 mt-1"
                />
              </div>
            </div>

            <div>
              <label className="label text-xs font-bold text-slate-700">Official Campus Email</label>
              <input
                type="email"
                required
                readOnly
                value={profileForm.email}
                className="input text-xs sm:text-sm w-full bg-slate-100 text-slate-500 mt-1 cursor-not-allowed"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label text-xs font-bold text-slate-700">Contact Phone</label>
                <input
                  type="text"
                  value={profileForm.phone}
                  onChange={e => setProfileForm(f => ({ ...f, phone: e.target.value }))}
                  className="input text-xs sm:text-sm w-full bg-slate-50 mt-1"
                />
              </div>

              <div>
                <label className="label text-xs font-bold text-slate-700">Office Room</label>
                <input
                  type="text"
                  value={profileForm.officeLocation}
                  onChange={e => setProfileForm(f => ({ ...f, officeLocation: e.target.value }))}
                  className="input text-xs sm:text-sm w-full bg-slate-50 mt-1"
                />
              </div>
            </div>

            <div>
              <label className="label text-xs font-bold text-slate-700">Academic Department</label>
              <input
                type="text"
                readOnly
                value={profileForm.department}
                className="input text-xs sm:text-sm w-full bg-slate-100 text-slate-500 mt-1 cursor-not-allowed"
              />
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="btn btn-primary btn-sm"
              >
                Save Details
              </button>
            </div>
          </form>
        </div>

        {/* Change Password & Security */}
        <div className="card p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">Security & Password</h3>

          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <div>
              <label className="label text-xs font-bold text-slate-700">Current Password</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={passwordForm.currentPassword}
                onChange={e => setPasswordForm(f => ({ ...f, currentPassword: e.target.value }))}
                className="input text-xs sm:text-sm w-full bg-slate-50 mt-1"
              />
            </div>

            <div>
              <label className="label text-xs font-bold text-slate-700">New Password</label>
              <input
                type="password"
                required
                placeholder="At least 8 characters"
                value={passwordForm.newPassword}
                onChange={e => setPasswordForm(f => ({ ...f, newPassword: e.target.value }))}
                className="input text-xs sm:text-sm w-full bg-slate-50 mt-1"
              />
            </div>

            <div>
              <label className="label text-xs font-bold text-slate-700">Confirm New Password</label>
              <input
                type="password"
                required
                placeholder="Re-enter new password"
                value={passwordForm.confirmPassword}
                onChange={e => setPasswordForm(f => ({ ...f, confirmPassword: e.target.value }))}
                className="input text-xs sm:text-sm w-full bg-slate-50 mt-1"
              />
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600 space-y-1">
              <span className="font-bold text-slate-800 block">Security Policy:</span>
              <p>Password must be at least 8 characters and include a mixture of uppercase, lowercase, numbers, and symbols.</p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                disabled={savingPassword}
                className="btn btn-primary btn-sm"
              >
                Update Password
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default InstructorProfile;
