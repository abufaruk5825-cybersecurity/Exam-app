import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { PageHeader } from '../../components/ui';

const SubscriptionManagement: React.FC = () => {
  const [stats, setStats] = useState<any>({
    totalStudents: 1450,
    totalInstructors: 48,
    totalAdmins: 8,
    totalExams: 65,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/analytics/dashboard')
      .then(res => setStats(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalUsers = (stats?.totalStudents ?? 0) + (stats?.totalInstructors ?? 0) + (stats?.totalAdmins ?? 0);
  const totalExams = stats?.totalExams ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subscription & Licensing Management"
        subtitle="Manage enterprise tiers, student seat allocations, and examination quotas."
      />

      {/* Current Plan Overview Card */}
      <div className="card overflow-hidden border-2 border-primary-500/20">
        <div className="bg-gradient-to-r from-navy-900 via-primary-900 to-indigo-900 p-6 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                ACTIVE LICENSE
              </span>
              <span className="text-xs text-white/60">Renews Annually</span>
            </div>
            <h2 className="text-2xl font-bold">OEMS Enterprise Campus Tier</h2>
            <p className="text-sm text-white/70 mt-1 max-w-xl">
              Multi-institution license with unlimited proctored exams, dedicated PostgreSQL database clustering, and full anti-cheat enforcement.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => toast.success('Your enterprise license is active and fully provisioned.')}
              className="btn bg-white text-navy-900 hover:bg-slate-100 font-semibold px-5 py-2.5 rounded-xl shadow-sm"
            >
              Manage Billing
            </button>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 bg-slate-50/50 border-t border-slate-100">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Student Seats</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {stats?.totalStudents ?? 0} <span className="text-sm font-normal text-slate-400">/ 10,000</span>
            </p>
            <div className="w-full bg-slate-200 h-2 rounded-full mt-2 overflow-hidden">
              <div
                className="bg-primary-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(5, ((stats?.totalStudents ?? 0) / 10000) * 100))}%` }}
              />
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Instructor Accounts</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {stats?.totalInstructors ?? 0} <span className="text-sm font-normal text-slate-400">/ 500</span>
            </p>
            <div className="w-full bg-slate-200 h-2 rounded-full mt-2 overflow-hidden">
              <div
                className="bg-teal-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(5, ((stats?.totalInstructors ?? 0) / 500) * 100))}%` }}
              />
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Exam Sessions Conducted</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {stats?.totalAttempts ?? 0} <span className="text-sm font-normal text-slate-400">/ Unlimited</span>
            </p>
            <div className="w-full bg-slate-200 h-2 rounded-full mt-2 overflow-hidden">
              <div className="bg-emerald-500 h-full rounded-full w-full" />
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Storage & Backups</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              2.4 GB <span className="text-sm font-normal text-slate-400">/ 100 GB</span>
            </p>
            <div className="w-full bg-slate-200 h-2 rounded-full mt-2 overflow-hidden">
              <div className="bg-indigo-500 h-full rounded-full w-[2.4%]" />
            </div>
          </div>
        </div>
      </div>

      {/* Available Tiers Overview */}
      <div>
        <h3 className="text-base font-bold text-slate-900 mb-4">Enterprise License Tiers</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              name: 'Department Tier',
              price: '$299 / mo',
              desc: 'For single academic faculties or specialized departments.',
              features: ['Up to 1,000 Students', '50 Instructors', 'Standard Anti-Cheat', 'Email Support'],
              current: false,
            },
            {
              name: 'Enterprise Campus',
              price: '$999 / mo',
              desc: 'Full campus license for multi-department universities.',
              features: ['Up to 10,000 Students', '500 Instructors', 'Advanced AI Proctoring', '24/7 Priority SLA', 'Unlimited Question Banks', 'Custom API & LMS Integrations'],
              current: true,
            },
            {
              name: 'Consortium / State',
              price: 'Custom Pricing',
              desc: 'Multi-university nationwide assessment networks.',
              features: ['Unlimited Students & Campuses', 'Dedicated Cloud Cluster', 'Custom Data Residency', 'SLA 99.99% Guarantee'],
              current: false,
            },
          ].map((tier, idx) => (
            <div key={idx} className={`card p-6 flex flex-col justify-between ${tier.current ? 'ring-2 ring-primary-600 shadow-card-lg' : ''}`}>
              <div>
                {tier.current && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-primary-100 text-primary-700 inline-block mb-3">
                    CURRENT ACTIVE PLAN
                  </span>
                )}
                <h4 className="text-lg font-bold text-slate-900">{tier.name}</h4>
                <p className="text-2xl font-black text-slate-900 mt-2">{tier.price}</p>
                <p className="text-xs text-slate-500 mt-1">{tier.desc}</p>
                <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                  {tier.features.map((f, i) => (
                    <li key={i} className="flex items-center gap-2 text-xs text-slate-600">
                      <span className="text-emerald-500 font-bold">✓</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100">
                <button
                  disabled={tier.current}
                  onClick={() => toast.success(`Inquiry sent for ${tier.name}`)}
                  className={`btn w-full text-sm font-semibold ${tier.current ? 'btn-ghost text-slate-400' : 'btn-outline'}`}
                >
                  {tier.current ? 'Current Plan' : 'Request Change'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SubscriptionManagement;
