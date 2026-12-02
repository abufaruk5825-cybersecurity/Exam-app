import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { PageHeader } from '../../components/ui';
import toast from 'react-hot-toast';

const StudentProfile: React.FC = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState({
    firstName: user?.firstName || 'Alex',
    lastName: user?.lastName || 'Rivera',
    email: user?.email || 'student@oems.com',
    phone: '+1 (555) 830-4921',
    studentId: 'STU-2025-089',
    institution: 'Massachusetts Institute of Technology',
    department: 'Computer Science & Engineering',
    degree: 'B.S. in Computer Science',
    academicYear: 'Third Year (Junior)',
  });

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [saving, setSaving] = useState(false);

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast.success('Student profile updated successfully');
    }, 400);
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    toast.success('Password changed successfully');
    setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Student Profile & Account"
        subtitle="Manage personal contact credentials, student verification details, and account security settings."
        breadcrumb={[{ label: 'Student' }, { label: 'My Profile' }]}
      />

      {/* Profile Overview Card */}
      <div className="card p-6 bg-white border border-slate-200/90 flex flex-col sm:flex-row items-center sm:items-start gap-5">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white text-2xl font-black shadow-md flex-shrink-0">
          {profile.firstName[0]}{profile.lastName[0]}
        </div>

        <div className="space-y-1 text-center sm:text-left flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-slate-900">{profile.firstName} {profile.lastName}</h2>
              <p className="text-xs text-slate-500 font-mono mt-0.5">Student ID: {profile.studentId}</p>
            </div>
            <span className="badge badge-purple text-xs font-bold self-center sm:self-auto">Verified Examinee</span>
          </div>

          <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
            <div>🏛️ <strong>Campus:</strong> {profile.institution}</div>
            <div>🎓 <strong>Major:</strong> {profile.department}</div>
            <div>📅 <strong>Standing:</strong> {profile.academicYear}</div>
            <div>✉️ <strong>Email:</strong> {profile.email}</div>
          </div>
        </div>
      </div>

      {/* Edit Contact Information */}
      <div className="card p-6 bg-white border border-slate-200/90 space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">Personal & Contact Details</h3>
          <p className="text-xs text-slate-500">Update verified phone and secondary contact methods.</p>
        </div>

        <form onSubmit={handleProfileSave} className="space-y-4 pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">First Name</label>
              <input
                type="text"
                value={profile.firstName}
                onChange={e => setProfile({ ...profile, firstName: e.target.value })}
                className="input w-full bg-slate-50"
              />
            </div>
            <div>
              <label className="label">Last Name</label>
              <input
                type="text"
                value={profile.lastName}
                onChange={e => setProfile({ ...profile, lastName: e.target.value })}
                className="input w-full bg-slate-50"
              />
            </div>
            <div>
              <label className="label">Institutional Email</label>
              <input
                type="email"
                value={profile.email}
                disabled
                className="input w-full bg-slate-100 cursor-not-allowed opacity-80"
              />
            </div>
            <div>
              <label className="label">Phone Number</label>
              <input
                type="text"
                value={profile.phone}
                onChange={e => setProfile({ ...profile, phone: e.target.value })}
                className="input w-full bg-slate-50"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary btn-sm font-bold shadow-sm"
            >
              {saving ? 'Saving…' : 'Save Profile Changes'}
            </button>
          </div>
        </form>
      </div>

      {/* Security & Password */}
      <div className="card p-6 bg-white border border-slate-200/90 space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">Change Account Password</h3>
          <p className="text-xs text-slate-500">Maintain strong, individual authentication credentials for exam sessions.</p>
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-4 pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="label">Current Password</label>
              <input
                type="password"
                value={passwords.currentPassword}
                onChange={e => setPasswords({ ...passwords, currentPassword: e.target.value })}
                className="input w-full bg-slate-50"
                placeholder="••••••••"
                required
              />
            </div>
            <div>
              <label className="label">New Password</label>
              <input
                type="password"
                value={passwords.newPassword}
                onChange={e => setPasswords({ ...passwords, newPassword: e.target.value })}
                className="input w-full bg-slate-50"
                placeholder="••••••••"
                required
              />
            </div>
            <div>
              <label className="label">Confirm New Password</label>
              <input
                type="password"
                value={passwords.confirmPassword}
                onChange={e => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                className="input w-full bg-slate-50"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" className="btn btn-outline btn-sm font-bold">
              Update Password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentProfile;
