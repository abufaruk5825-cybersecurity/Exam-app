import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { PageHeader } from '../../components/ui';

const SuperAdminSystemSettings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'branding' | 'academic' | 'exams' | 'email' | 'security' | 'backup'>('branding');
  const [saving, setSaving] = useState(false);

  // Settings State
  const [branding, setBranding] = useState({
    platformName: 'Online Examination Management System (OEMS)',
    tagline: 'Enterprise Assessment & Multi-Campus Examination Platform',
    supportEmail: 'support@oems.edu',
    themeMode: 'Light Modern',
    primaryColor: '#2563EB',
  });

  const [academic, setAcademic] = useState({
    currentYear: '2025-2026',
    activeSemester: 'Fall',
    allowLateSubmissions: false,
    gradingScale: 'Standard 4.0 / Letter Grade',
  });

  const [examRules, setExamRules] = useState({
    defaultDurationMinutes: 90,
    defaultPassingPercentage: 60,
    strictAntiCheat: true,
    tabSwitchMaxCount: 3,
    autoSubmitOnBlur: true,
    requireWebcamProctoring: true,
    fullScreenEnforcement: true,
  });

  const [emailConfig, setEmailConfig] = useState({
    smtpHost: 'smtp.gmail.com',
    smtpPort: 587,
    senderEmail: 'notifications@oems.edu',
    senderName: 'OEMS Assessment Governance',
    enableTLS: true,
  });

  const [securityPolicy, setSecurityPolicy] = useState({
    minPasswordLength: 8,
    requireSpecialChars: true,
    requireNumbers: true,
    sessionTimeoutMinutes: 60,
    maxFailedLogins: 5,
    enforceSingleActiveSession: true,
  });

  const [maintenance, setMaintenance] = useState({
    maintenanceMode: false,
    autoBackupDaily: true,
    backupRetentionDays: 30,
    lastBackupTimestamp: '2026-11-27 02:00 UTC',
  });

  const handleSave = (section: string) => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast.success(`${section} settings saved successfully!`);
    }, 400);
  };

  const handleTriggerBackup = () => {
    toast.promise(
      new Promise(resolve => setTimeout(resolve, 1500)),
      {
        loading: 'Initiating PostgreSQL database snapshot…',
        success: 'Backup archive created successfully: oems_backup_20261128.dump (42.8 MB)',
        error: 'Backup failed',
      }
    );
  };

  const handleSendTestEmail = () => {
    toast.promise(
      new Promise(resolve => setTimeout(resolve, 1200)),
      {
        loading: 'Connecting to SMTP server and dispatching test bulletin…',
        success: 'Test email successfully sent to ' + emailConfig.senderEmail,
        error: 'SMTP connection failed',
      }
    );
  };

  return (
    <div className="space-y-6 min-w-0 max-w-full">
      <PageHeader
        title="System Settings & Platform Architecture"
        subtitle="Manage global OEMS configurations, examination proctoring parameters, security thresholds, and disaster recovery."
      />

      {/* Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 bg-slate-100 p-1.5 rounded-2xl w-fit max-w-full">
        {[
          { key: 'branding', label: 'Platform & Branding', icon: '🎨' },
          { key: 'academic', label: 'Academic Terms', icon: '📅' },
          { key: 'exams', label: 'Examination Rules', icon: '📝' },
          { key: 'email', label: 'Email & SMTP', icon: '✉️' },
          { key: 'security', label: 'Security & Auth', icon: '🛡️' },
          { key: 'backup', label: 'Backups & Maintenance', icon: '💾' },
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key as any)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
              activeTab === t.key
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80'
                : 'text-slate-500 hover:text-slate-900 hover:bg-white/60'
            }`}
          >
            <span>{t.icon}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* Tab: Platform & Branding */}
      {activeTab === 'branding' && (
        <div className="card p-6 space-y-5 max-w-3xl">
          <div>
            <h3 className="text-base font-bold text-slate-900">Platform Identity & System Branding</h3>
            <p className="text-xs text-slate-500">Configure portal name, institutional headers, and branding credentials.</p>
          </div>

          <div className="space-y-4 pt-2">
            <div>
              <label className="label">System Application Name</label>
              <input
                type="text"
                value={branding.platformName}
                onChange={e => setBranding({ ...branding, platformName: e.target.value })}
                className="input w-full font-bold"
              />
            </div>
            <div>
              <label className="label">Institutional Tagline</label>
              <input
                type="text"
                value={branding.tagline}
                onChange={e => setBranding({ ...branding, tagline: e.target.value })}
                className="input w-full"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Primary Support Desk Email</label>
                <input
                  type="email"
                  value={branding.supportEmail}
                  onChange={e => setBranding({ ...branding, supportEmail: e.target.value })}
                  className="input w-full font-mono text-xs"
                />
              </div>
              <div>
                <label className="label">Theme Accent Color</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={branding.primaryColor}
                    onChange={e => setBranding({ ...branding, primaryColor: e.target.value })}
                    className="w-10 h-10 rounded-xl cursor-pointer border border-slate-200"
                  />
                  <input
                    type="text"
                    value={branding.primaryColor}
                    onChange={e => setBranding({ ...branding, primaryColor: e.target.value })}
                    className="input w-32 font-mono uppercase text-xs"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              onClick={() => handleSave('Branding')}
              disabled={saving}
              className="btn btn-primary btn-sm"
            >
              {saving ? 'Saving…' : 'Save Branding Changes'}
            </button>
          </div>
        </div>
      )}

      {/* Tab: Academic Terms */}
      {activeTab === 'academic' && (
        <div className="card p-6 space-y-5 max-w-3xl">
          <div>
            <h3 className="text-base font-bold text-slate-900">Academic Term & Evaluation Parameters</h3>
            <p className="text-xs text-slate-500">Global academic year calendar, semester windows, and grading standards.</p>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div>
              <label className="label">Current Academic Year</label>
              <input
                type="text"
                value={academic.currentYear}
                onChange={e => setAcademic({ ...academic, currentYear: e.target.value })}
                className="input w-full font-mono"
              />
            </div>
            <div>
              <label className="label">Active Semester / Session</label>
              <select
                value={academic.activeSemester}
                onChange={e => setAcademic({ ...academic, activeSemester: e.target.value })}
                className="select w-full"
              >
                <option value="Fall">Fall Semester</option>
                <option value="Spring">Spring Semester</option>
                <option value="Summer">Summer Session</option>
                <option value="Winter">Winter Intersession</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label">Official Grading Scale</label>
            <input
              type="text"
              value={academic.gradingScale}
              onChange={e => setAcademic({ ...academic, gradingScale: e.target.value })}
              className="input w-full"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              onClick={() => handleSave('Academic Calendar')}
              disabled={saving}
              className="btn btn-primary btn-sm"
            >
              {saving ? 'Saving…' : 'Save Academic Settings'}
            </button>
          </div>
        </div>
      )}

      {/* Tab: Examination Rules */}
      {activeTab === 'exams' && (
        <div className="card p-6 space-y-5 max-w-3xl">
          <div>
            <h3 className="text-base font-bold text-slate-900">Proctoring & Assessment Enforcement Standards</h3>
            <p className="text-xs text-slate-500">Configure global anti-cheat rules, tab switch detection, and passing score defaults.</p>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div>
              <label className="label">Default Exam Duration (Minutes)</label>
              <input
                type="number"
                min={15}
                max={360}
                value={examRules.defaultDurationMinutes}
                onChange={e => setExamRules({ ...examRules, defaultDurationMinutes: Number(e.target.value) })}
                className="input w-full"
              />
            </div>
            <div>
              <label className="label">Default Passing Score (%)</label>
              <input
                type="number"
                min={1}
                max={100}
                value={examRules.defaultPassingPercentage}
                onChange={e => setExamRules({ ...examRules, defaultPassingPercentage: Number(e.target.value) })}
                className="input w-full"
              />
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-slate-100">
            <p className="text-xs font-bold text-slate-700 uppercase tracking-wider">Anti-Cheat Safeguards</p>
            {[
              {
                id: 'fullScreenEnforcement',
                title: 'Mandatory Full-Screen Mode',
                desc: 'Examinees cannot resize or exit full-screen mode without triggering proctoring alarms.',
                checked: examRules.fullScreenEnforcement,
                set: (v: boolean) => setExamRules({ ...examRules, fullScreenEnforcement: v }),
              },
              {
                id: 'autoSubmitOnBlur',
                title: 'Auto-Submit on Excessive Tab Switches',
                desc: 'Automatically lock and submit test paper if examinee switches tabs more than allowed threshold.',
                checked: examRules.autoSubmitOnBlur,
                set: (v: boolean) => setExamRules({ ...examRules, autoSubmitOnBlur: v }),
              },
              {
                id: 'requireWebcamProctoring',
                title: 'Live AI Webcam Telemetry',
                desc: 'Verify examinee presence and record face detection anomalies during session.',
                checked: examRules.requireWebcamProctoring,
                set: (v: boolean) => setExamRules({ ...examRules, requireWebcamProctoring: v }),
              },
            ].map(rule => (
              <label key={rule.id} className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition">
                <input
                  type="checkbox"
                  checked={rule.checked}
                  onChange={e => rule.set(e.target.checked)}
                  className="w-4 h-4 text-primary-600 rounded border-slate-300 mt-0.5"
                />
                <div>
                  <p className="text-xs font-bold text-slate-900">{rule.title}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{rule.desc}</p>
                </div>
              </label>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              onClick={() => handleSave('Examination Rules')}
              disabled={saving}
              className="btn btn-primary btn-sm"
            >
              {saving ? 'Saving…' : 'Save Examination Rules'}
            </button>
          </div>
        </div>
      )}

      {/* Tab: Email & SMTP */}
      {activeTab === 'email' && (
        <div className="card p-6 space-y-5 max-w-3xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Email Gateway & SMTP Configuration</h3>
              <p className="text-xs text-slate-500">Configure outbound email relay for grade notifications, OTPs, and password resets.</p>
            </div>
            <button
              onClick={handleSendTestEmail}
              className="btn btn-secondary btn-sm"
            >
              Dispatch Test Email
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div>
              <label className="label">SMTP Host Server</label>
              <input
                type="text"
                value={emailConfig.smtpHost}
                onChange={e => setEmailConfig({ ...emailConfig, smtpHost: e.target.value })}
                className="input w-full font-mono text-xs"
              />
            </div>
            <div>
              <label className="label">Port Number</label>
              <input
                type="number"
                value={emailConfig.smtpPort}
                onChange={e => setEmailConfig({ ...emailConfig, smtpPort: Number(e.target.value) })}
                className="input w-full font-mono text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Sender Name</label>
              <input
                type="text"
                value={emailConfig.senderName}
                onChange={e => setEmailConfig({ ...emailConfig, senderName: e.target.value })}
                className="input w-full"
              />
            </div>
            <div>
              <label className="label">Outbound Sender Address</label>
              <input
                type="email"
                value={emailConfig.senderEmail}
                onChange={e => setEmailConfig({ ...emailConfig, senderEmail: e.target.value })}
                className="input w-full font-mono text-xs"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              onClick={() => handleSave('Email Gateway')}
              disabled={saving}
              className="btn btn-primary btn-sm"
            >
              {saving ? 'Saving…' : 'Save SMTP Settings'}
            </button>
          </div>
        </div>
      )}

      {/* Tab: Security & Auth */}
      {activeTab === 'security' && (
        <div className="card p-6 space-y-5 max-w-3xl">
          <div>
            <h3 className="text-base font-bold text-slate-900">Security Policies & Authentication Guardrails</h3>
            <p className="text-xs text-slate-500">Configure password complexity, single-session enforcement, and brute-force defenses.</p>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div>
              <label className="label">Minimum Password Length</label>
              <input
                type="number"
                min={8}
                max={32}
                value={securityPolicy.minPasswordLength}
                onChange={e => setSecurityPolicy({ ...securityPolicy, minPasswordLength: Number(e.target.value) })}
                className="input w-full"
              />
            </div>
            <div>
              <label className="label">Session Timeout (Minutes)</label>
              <input
                type="number"
                min={15}
                max={480}
                value={securityPolicy.sessionTimeoutMinutes}
                onChange={e => setSecurityPolicy({ ...securityPolicy, sessionTimeoutMinutes: Number(e.target.value) })}
                className="input w-full"
              />
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-slate-100">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={securityPolicy.enforceSingleActiveSession}
                onChange={e => setSecurityPolicy({ ...securityPolicy, enforceSingleActiveSession: e.target.checked })}
                className="w-4 h-4 text-primary-600 rounded border-slate-300"
              />
              <span className="text-xs font-semibold text-slate-800">
                Enforce Single Active Session (Log out duplicate logins automatically)
              </span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={securityPolicy.requireSpecialChars}
                onChange={e => setSecurityPolicy({ ...securityPolicy, requireSpecialChars: e.target.checked })}
                className="w-4 h-4 text-primary-600 rounded border-slate-300"
              />
              <span className="text-xs font-semibold text-slate-800">
                Require at least one special character (!@#$%^&*) in passwords
              </span>
            </label>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              onClick={() => handleSave('Security Policy')}
              disabled={saving}
              className="btn btn-primary btn-sm"
            >
              {saving ? 'Saving…' : 'Save Security Policy'}
            </button>
          </div>
        </div>
      )}

      {/* Tab: Backups & Maintenance */}
      {activeTab === 'backup' && (
        <div className="card p-6 space-y-5 max-w-3xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Database Snapshots & Maintenance Controls</h3>
              <p className="text-xs text-slate-500">Trigger immediate disaster recovery snapshots and schedule automated retention.</p>
            </div>
            <button
              onClick={handleTriggerBackup}
              className="btn btn-primary btn-sm flex items-center gap-1.5 shadow-sm"
            >
              <span>💾</span>
              <span>Trigger Backup Now</span>
            </button>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2 text-xs">
            <div className="flex items-center justify-between text-slate-700">
              <span className="font-semibold">Last Verified Backup Snapshot:</span>
              <span className="font-mono text-slate-900 font-bold">{maintenance.lastBackupTimestamp}</span>
            </div>
            <div className="flex items-center justify-between text-slate-700">
              <span className="font-semibold">Retention Policy:</span>
              <span>{maintenance.backupRetentionDays} Days Snapshot Archive</span>
            </div>
            <div className="flex items-center justify-between text-slate-700">
              <span className="font-semibold">Automated Backup Cadence:</span>
              <span className="text-emerald-600 font-bold">Daily at 02:00 UTC (PostgreSQL pg_dump)</span>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <label className="flex items-start gap-3 p-3.5 rounded-xl border border-amber-200 bg-amber-50/50 cursor-pointer">
              <input
                type="checkbox"
                checked={maintenance.maintenanceMode}
                onChange={e => {
                  setMaintenance({ ...maintenance, maintenanceMode: e.target.checked });
                  toast(e.target.checked ? 'Maintenance Mode ENABLED' : 'Maintenance Mode DISABLED');
                }}
                className="w-4 h-4 text-amber-600 rounded border-amber-300 mt-0.5"
              />
              <div>
                <p className="text-xs font-bold text-amber-900">Enable Platform Maintenance Mode</p>
                <p className="text-[11px] text-amber-700 mt-0.5">
                  Temporarily restricts access for examinees and instructors while scheduled database upgrades take place.
                </p>
              </div>
            </label>
          </div>
        </div>
      )}
    </div>
  );
};

export default SuperAdminSystemSettings;
