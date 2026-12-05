import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { PageHeader } from '../../components/ui';

interface RoleCard {
  role: string;
  name: string;
  color: string;
  bgColor: string;
  borderColor: string;
  desc: string;
  usersCount: number;
  permissions: string[];
}

const RolePermissions: React.FC = () => {
  const [counts, setCounts] = useState<Record<string, number>>({
    SUPER_ADMIN: 1,
    ADMIN: 6,
    INSTRUCTOR: 24,
    STUDENT: 480,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/analytics/dashboard')
      .then(res => {
        const d = res.data.data;
        setCounts({
          SUPER_ADMIN: 1,
          ADMIN: d?.totalAdmins ?? 0,
          INSTRUCTOR: d?.totalInstructors ?? 0,
          STUDENT: d?.totalStudents ?? 0,
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const roles: RoleCard[] = [
    {
      role: 'SUPER_ADMIN',
      name: 'Super Administrator',
      color: 'text-purple-700',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200',
      desc: 'Complete platform-wide administrative authority. Controls institutions, system configurations, roles, and global audit logs.',
      usersCount: counts['SUPER_ADMIN'] ?? 1,
      permissions: [
        'Global institution CRUD',
        'Create and manage administrators',
        'Configure system settings & security policies',
        'Inspect system-wide security & audit logs',
        'Platform-wide reports & analytics',
        'Override and monitor all examination sessions',
      ],
    },
    {
      role: 'ADMIN',
      name: 'Institution Administrator',
      color: 'text-indigo-700',
      bgColor: 'bg-indigo-50',
      borderColor: 'border-indigo-200',
      desc: 'Controls institution-level operations including departments, courses, instructors, students, and institutional analytics.',
      usersCount: counts['ADMIN'] ?? 0,
      permissions: [
        'Manage campus departments & course catalog',
        'Enroll and manage instructors & students',
        'Oversee examination schedules & approvals',
        'View institution grading & performance reports',
        'Manage campus security sessions',
      ],
    },
    {
      role: 'INSTRUCTOR',
      name: 'Instructor / Examiner',
      color: 'text-teal-700',
      bgColor: 'bg-teal-50',
      borderColor: 'border-teal-200',
      desc: 'Designs assessments, creates question banks, schedules examinations, evaluates submissions, and monitors anti-cheat alerts.',
      usersCount: counts['INSTRUCTOR'] ?? 0,
      permissions: [
        'Create and curate Question Bank (MCQ, True/False, Essay)',
        'Schedule & configure exams with anti-cheat parameters',
        'Grade student submissions & manual evaluations',
        'Monitor live examinee progress & violation flags',
        'Export test score analytics & question statistics',
      ],
    },
    {
      role: 'STUDENT',
      name: 'Examinee / Student',
      color: 'text-blue-700',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      desc: 'Takes authorized examinations within strict proctoring rules, views results, and tracks personal academic transcripts.',
      usersCount: counts['STUDENT'] ?? 0,
      permissions: [
        'View enrolled and upcoming examinations',
        'Take proctored exams with auto-save & timer',
        'Inspect personal score transcripts & feedback',
        'Review past attempt history & performance progress',
      ],
    },
  ];

  const permissionsMatrix = [
    { module: 'Institution Management', superAdmin: true, admin: false, instructor: false, student: false },
    { module: 'Administrator Management', superAdmin: true, admin: false, instructor: false, student: false },
    { module: 'System Settings & Audit Logs', superAdmin: true, admin: 'Institution Only', instructor: false, student: false },
    { module: 'Department & Course Management', superAdmin: true, admin: true, instructor: 'Courses Only', student: false },
    { module: 'User Accounts (Student/Instructor)', superAdmin: true, admin: true, instructor: false, student: false },
    { module: 'Exam Creation & Question Bank', superAdmin: true, admin: true, instructor: true, student: false },
    { module: 'Grading & Submission Evaluation', superAdmin: true, admin: true, instructor: true, student: false },
    { module: 'Exam Taking & Proctoring Engine', superAdmin: false, admin: false, instructor: false, student: true },
    { module: 'View Personal Results & Transcripts', superAdmin: true, admin: true, instructor: true, student: true },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Role & Permissions Management"
        subtitle="Manage access control, permissions matrix, and role security boundaries across OEMS."
      />

      {/* Role cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {roles.map(r => (
          <div key={r.role} className={`card p-6 border ${r.borderColor} space-y-4`}>
            <div className="flex items-start justify-between">
              <div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${r.bgColor} ${r.color}`}>
                  {r.role}
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-2">{r.name}</h3>
                <p className="text-xs text-slate-500 mt-1">{r.desc}</p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold text-slate-900">{r.usersCount}</span>
                <p className="text-[11px] text-slate-400">Assigned Users</p>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-600 mb-2">Key Permissions:</p>
              <ul className="space-y-1.5">
                {r.permissions.map((p, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-xs text-slate-600">
                    <span className="text-emerald-500 font-bold">✓</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      {/* Permissions Matrix */}
      <div className="card overflow-hidden">
        <div className="p-4 border-b border-slate-100">
          <h3 className="font-bold text-slate-900">Platform Permissions Matrix</h3>
          <p className="text-xs text-slate-500 mt-0.5">Role-Based Access Control (RBAC) enforced by backend JWT guards</p>
        </div>
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>System Capability</th>
                <th className="text-center">Super Admin</th>
                <th className="text-center">Admin</th>
                <th className="text-center">Instructor</th>
                <th className="text-center">Student</th>
              </tr>
            </thead>
            <tbody>
              {permissionsMatrix.map((row, idx) => (
                <tr key={idx}>
                  <td className="font-medium text-slate-900">{row.module}</td>
                  <td className="text-center">
                    {row.superAdmin === true ? (
                      <span className="px-2 py-0.5 rounded text-xs font-bold bg-emerald-100 text-emerald-700">Full Access</span>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </td>
                  <td className="text-center">
                    {row.admin === true ? (
                      <span className="px-2 py-0.5 rounded text-xs font-bold bg-emerald-100 text-emerald-700">Full Access</span>
                    ) : typeof row.admin === 'string' ? (
                      <span className="px-2 py-0.5 rounded text-xs font-semibold bg-amber-100 text-amber-700">{row.admin}</span>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </td>
                  <td className="text-center">
                    {row.instructor === true ? (
                      <span className="px-2 py-0.5 rounded text-xs font-bold bg-emerald-100 text-emerald-700">Full Access</span>
                    ) : typeof row.instructor === 'string' ? (
                      <span className="px-2 py-0.5 rounded text-xs font-semibold bg-amber-100 text-amber-700">{row.instructor}</span>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </td>
                  <td className="text-center">
                    {row.student === true ? (
                      <span className="px-2 py-0.5 rounded text-xs font-bold bg-blue-100 text-blue-700">Enabled</span>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default RolePermissions;
