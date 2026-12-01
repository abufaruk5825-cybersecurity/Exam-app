import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { PageHeader } from '../../components/ui';

export const AdminSettings: React.FC = () => {
  const [saving, setSaving] = useState(false);

  // Institution Profile
  const [institutionName, setInstitutionName] = useState('Massachusetts Institute of Technology');
  const [institutionCode, setInstitutionCode] = useState('MIT-CAMPUS-01');
  const [contactEmail, setContactEmail] = useState('admin@oems.campus.edu');
  const [contactPhone, setContactPhone] = useState('+1 (555) 019-2834');
  const [campusAddress, setCampusAddress] = useState('77 Massachusetts Ave, Cambridge, MA 02139');

  // Examination Defaults
  const [defaultDuration, setDefaultDuration] = useState(90);
  const [defaultPassMarks, setDefaultPassMarks] = useState(50);
  const [shuffleQuestions, setShuffleQuestions] = useState(true);
  const [shuffleOptions, setShuffleOptions] = useState(true);
  const [autoSubmitOnTimeout, setAutoSubmitOnTimeout] = useState(true);

  // Proctoring Rules
  const [allowTabSwitch, setAllowTabSwitch] = useState(false);
  const [maxTabStrikes, setMaxTabStrikes] = useState(3);
  const [requireFullscreen, setRequireFullscreen] = useState(true);
  const [preventCopyPaste, setPreventCopyPaste] = useState(true);

  // Notifications
  const [notifyOnSubmission, setNotifyOnSubmission] = useState(true);
  const [notifyOnResultPublish, setNotifyOnResultPublish] = useState(true);
  const [notifyProctorAlerts, setNotifyProctorAlerts] = useState(true);

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast.success('Campus institutional settings updated successfully');
    }, 400);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings & Academic Policies"
        subtitle="Configure campus identity, examination proctoring rules, default pass thresholds, and automated alerts"
        breadcrumb={[{ label: 'Admin' }, { label: 'Settings' }]}
        actions={
          <button
            onClick={handleSaveAll}
            disabled={saving}
            className="btn btn-primary btn-sm flex items-center gap-1.5 shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span>{saving ? 'Saving Changes…' : 'Save Settings'}</span>
          </button>
        }
      />

      <form onSubmit={handleSaveAll} className="space-y-6">
        {/* Campus Identity */}
        <div className="card p-5 space-y-4">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Institution & Campus Identity</h3>
              <p className="text-xs text-slate-500">Official institution credentials rendered on candidate report cards</p>
            </div>
            <span className="badge badge-primary text-xs">Accredited Profile</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Institution Name</label>
              <input
                type="text"
                value={institutionName}
                onChange={e => setInstitutionName(e.target.value)}
                className="input"
              />
            </div>
            <div>
              <label className="label">Campus Institution Code</label>
              <input
                type="text"
                value={institutionCode}
                onChange={e => setInstitutionCode(e.target.value.toUpperCase())}
                className="input font-mono"
              />
            </div>
            <div>
              <label className="label">Primary Administrator Contact Email</label>
              <input
                type="email"
                value={contactEmail}
                onChange={e => setContactEmail(e.target.value)}
                className="input"
              />
            </div>
            <div>
              <label className="label">Contact Telephone</label>
              <input
                type="text"
                value={contactPhone}
                onChange={e => setContactPhone(e.target.value)}
                className="input"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Campus Physical Address</label>
              <input
                type="text"
                value={campusAddress}
                onChange={e => setCampusAddress(e.target.value)}
                className="input"
              />
            </div>
          </div>
        </div>

        {/* Examination Defaults */}
        <div className="card p-5 space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900">Examination Standards & Policies</h3>
            <p className="text-xs text-slate-500">Default assessment parameters applied to newly scheduled tests</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Default Exam Duration (Minutes)</label>
              <input
                type="number"
                min={15}
                max={360}
                value={defaultDuration}
                onChange={e => setDefaultDuration(Number(e.target.value))}
                className="input"
              />
            </div>
            <div>
              <label className="label">Default Passing Score Percentage (%)</label>
              <input
                type="number"
                min={1}
                max={100}
                value={defaultPassMarks}
                onChange={e => setDefaultPassMarks(Number(e.target.value))}
                className="input"
              />
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={shuffleQuestions}
                onChange={e => setShuffleQuestions(e.target.checked)}
                className="rounded border-slate-300 text-primary-600 focus:ring-primary-500 w-4 h-4"
              />
              Shuffle question order randomly for each candidate session
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={shuffleOptions}
                onChange={e => setShuffleOptions(e.target.checked)}
                className="rounded border-slate-300 text-primary-600 focus:ring-primary-500 w-4 h-4"
              />
              Randomize multiple-choice option letters for anti-cheating protection
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={autoSubmitOnTimeout}
                onChange={e => setAutoSubmitOnTimeout(e.target.checked)}
                className="rounded border-slate-300 text-primary-600 focus:ring-primary-500 w-4 h-4"
              />
              Automatically collect and finalize candidate answers upon timer expiration
            </label>
          </div>
        </div>

        {/* Proctoring & Anti-Cheat */}
        <div className="card p-5 space-y-4">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Anti-Cheat & Proctoring Engine</h3>
              <p className="text-xs text-slate-500">Browser lockdown and automated violation detection settings</p>
            </div>
            <span className="badge badge-green text-xs">Security Active</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Allowed Tab Switch Strikes Before Auto-Lock</label>
              <input
                type="number"
                min={0}
                max={10}
                value={maxTabStrikes}
                onChange={e => setMaxTabStrikes(Number(e.target.value))}
                className="input"
              />
              <span className="text-[11px] text-slate-400">Set to 0 to strictly terminate session on first defocus</span>
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={requireFullscreen}
                onChange={e => setRequireFullscreen(e.target.checked)}
                className="rounded border-slate-300 text-primary-600 focus:ring-primary-500 w-4 h-4"
              />
              Enforce mandatory fullscreen mode during active assessment
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={preventCopyPaste}
                onChange={e => setPreventCopyPaste(e.target.checked)}
                className="rounded border-slate-300 text-primary-600 focus:ring-primary-500 w-4 h-4"
              />
              Block clipboard copy, paste, and context menu shortcuts
            </label>
          </div>
        </div>

        {/* Notifications */}
        <div className="card p-5 space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900">Automated Notification Alerts</h3>
            <p className="text-xs text-slate-500">Dispatch automated email and in-app event alerts</p>
          </div>

          <div className="space-y-2.5 text-xs font-semibold text-slate-700">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={notifyOnSubmission}
                onChange={e => setNotifyOnSubmission(e.target.checked)}
                className="rounded border-slate-300 text-primary-600 focus:ring-primary-500 w-4 h-4"
              />
              Send instant submission receipt confirmation to candidates
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={notifyOnResultPublish}
                onChange={e => setNotifyOnResultPublish(e.target.checked)}
                className="rounded border-slate-300 text-primary-600 focus:ring-primary-500 w-4 h-4"
              />
              Notify students immediately when their exam results are published
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={notifyProctorAlerts}
                onChange={e => setNotifyProctorAlerts(e.target.checked)}
                className="rounded border-slate-300 text-primary-600 focus:ring-primary-500 w-4 h-4"
              />
              Alert proctor and campus admins when multi-strike anti-cheat infractions occur
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="submit" disabled={saving} className="btn btn-primary px-6 shadow-sm">
            {saving ? 'Saving...' : 'Save All Settings'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminSettings;
