import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Logo from '../common/Logo';

// ─── Icon helper ─────────────────────────────────────────────────────────────
const Ic = ({ d, className = 'w-5 h-5' }: { d: string; className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d={d} />
  </svg>
);

const ICONS = {
  dashboard:    'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
  questions:    'M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  createExam:   'M12 4v16m8-8H4',
  exams:        'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2',
  schedule:     'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
  submissions:  'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
  grading:      'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z',
  analytics:    'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
  messages:     'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z',
  notifications:'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9',
  settings:     'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z',
  logout:       'M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1',
  users:        'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
  courses:      'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
  results:      'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
  security:     'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
  reports:      'M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
  departments:  'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z',
  institutions: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4',
  roles:        'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
  subscription: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z',
  profile:      'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
  enrollment:   'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4',
  announcements:'M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z',
  history:      'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
  support:      'M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z',
  chevronDown:  'M19 9l-7 7-7-7',
  chevronLeft:  'M11 19l-7-7 7-7m8 14l-7-7 7-7',
  chevronRight: 'M13 5l7 7-7 7M5 5l7 7-7 7',
};

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  badge?: number;
  children?: { label: string; path: string }[];
}

// ─── Role-specific nav ────────────────────────────────────────────────────────
const NAV_BY_ROLE: Record<string, NavItem[]> = {
  SUPER_ADMIN: [
    { label: 'Dashboard',               path: '/super-admin',                icon: <Ic d={ICONS.dashboard} /> },
    { label: 'User Management',         path: '/super-admin/users',          icon: <Ic d={ICONS.users} /> },
    { label: 'Role & Permissions',      path: '/super-admin/roles',          icon: <Ic d={ICONS.roles} /> },
    { label: 'Institution Management',  path: '/super-admin/institutions',   icon: <Ic d={ICONS.institutions} /> },
    { label: 'Department Management',   path: '/super-admin/departments',    icon: <Ic d={ICONS.departments} /> },
    { label: 'Course Management',       path: '/super-admin/courses',        icon: <Ic d={ICONS.courses} /> },
    { label: 'Exam Management',         path: '/super-admin/exams',          icon: <Ic d={ICONS.exams} /> },
    { label: 'Question Bank',           path: '/super-admin/questions',      icon: <Ic d={ICONS.questions} /> },
    { label: 'Results & Reports',       path: '/super-admin/results',        icon: <Ic d={ICONS.results} /> },
    { label: 'Subscription Management', path: '/super-admin/subscriptions',  icon: <Ic d={ICONS.subscription} /> },
    { label: 'System Settings',         path: '/super-admin/settings',       icon: <Ic d={ICONS.settings} /> },
    { label: 'Audit Logs',              path: '/super-admin/audit-logs',     icon: <Ic d={ICONS.security} /> },
    { label: 'Notifications',           path: '/super-admin/notifications',  icon: <Ic d={ICONS.notifications} /> },
    { label: 'Profile',                 path: '/super-admin/profile',        icon: <Ic d={ICONS.profile} /> },
  ],
  ADMIN: [
    { label: 'Dashboard',              path: '/admin',               icon: <Ic d={ICONS.dashboard} /> },
    { label: 'Student Management',     path: '/admin/students',      icon: <Ic d={ICONS.users} /> },
    { label: 'Instructor Management',  path: '/admin/instructors',   icon: <Ic d={ICONS.users} /> },
    { label: 'Department Management',  path: '/admin/departments',   icon: <Ic d={ICONS.departments} /> },
    { label: 'Course Management',      path: '/admin/courses',       icon: <Ic d={ICONS.courses} /> },
    { label: 'Enrollment Management',  path: '/admin/enrollments',   icon: <Ic d={ICONS.enrollment} /> },
    { label: 'Exam Management',        path: '/admin/examinations',  icon: <Ic d={ICONS.exams} /> },
    { label: 'Question Bank',          path: '/admin/questions',     icon: <Ic d={ICONS.questions} /> },
    { label: 'Results Management',     path: '/admin/results',       icon: <Ic d={ICONS.results} /> },
    { label: 'Reports & Analytics',    path: '/admin/reports',       icon: <Ic d={ICONS.reports} /> },
    { label: 'Announcements',          path: '/admin/announcements', icon: <Ic d={ICONS.announcements} /> },
    { label: 'Settings',               path: '/admin/settings',      icon: <Ic d={ICONS.settings} /> },
    { label: 'Profile',                path: '/admin/profile',       icon: <Ic d={ICONS.profile} /> },
  ],
  INSTRUCTOR: [
    { label: 'Dashboard',             path: '/instructor',               icon: <Ic d={ICONS.dashboard} /> },
    { label: 'My Courses',            path: '/instructor/courses',       icon: <Ic d={ICONS.courses} /> },
    { label: 'My Students',           path: '/instructor/students',      icon: <Ic d={ICONS.users} /> },
    { label: 'Exam Management',       path: '/instructor/exams',         icon: <Ic d={ICONS.exams} /> },
    { label: 'Create Examination',    path: '/instructor/exams/create',  icon: <Ic d={ICONS.createExam} /> },
    { label: 'Question Bank',         path: '/instructor/questions',     icon: <Ic d={ICONS.questions} /> },
    { label: 'Exam Schedule',         path: '/instructor/schedule',      icon: <Ic d={ICONS.schedule} /> },
    { label: 'Submissions',           path: '/instructor/submissions',   icon: <Ic d={ICONS.submissions} /> },
    { label: 'Grade Examination',     path: '/instructor/grading',       icon: <Ic d={ICONS.grading} /> },
    { label: 'Results & Performance', path: '/instructor/results',       icon: <Ic d={ICONS.results} /> },
    { label: 'Reports',               path: '/instructor/reports',       icon: <Ic d={ICONS.reports} /> },
    { label: 'Announcements',         path: '/instructor/announcements', icon: <Ic d={ICONS.announcements} /> },
    { label: 'Profile',               path: '/instructor/profile',       icon: <Ic d={ICONS.profile} /> },
  ],
  STUDENT: [
    { label: 'Dashboard',             path: '/student',               icon: <Ic d={ICONS.dashboard} /> },
    { label: 'My Courses',            path: '/student/courses',       icon: <Ic d={ICONS.courses} /> },
    { label: 'Available Exams',       path: '/student/exams',         icon: <Ic d={ICONS.exams} /> },
    { label: 'Upcoming Exams',        path: '/student/upcoming',      icon: <Ic d={ICONS.schedule} /> },
    { label: 'My Exam History',       path: '/student/history',       icon: <Ic d={ICONS.history} /> },
    { label: 'My Results',            path: '/student/results',       icon: <Ic d={ICONS.results} /> },
    { label: 'Performance Analytics', path: '/student/analytics',     icon: <Ic d={ICONS.analytics} /> },
    { label: 'Notifications',         path: '/student/notifications', icon: <Ic d={ICONS.notifications} /> },
    { label: 'Announcements',         path: '/student/announcements', icon: <Ic d={ICONS.announcements} /> },
    { label: 'My Profile',            path: '/student/profile',       icon: <Ic d={ICONS.profile} /> },
    { label: 'Help & Support',        path: '/student/support',       icon: <Ic d={ICONS.support} /> },
  ],
};

// Role metadata
const ROLE_META: Record<string, { label: string; color: string; gradient: string; accentColor: string }> = {
  SUPER_ADMIN: { label: 'Super Admin', color: 'bg-purple-500',    gradient: 'from-purple-600 to-indigo-700', accentColor: '#A855F7' },
  ADMIN:       { label: 'Admin',       color: 'bg-primary-600',   gradient: 'from-navy-900 to-primary-800',  accentColor: '#3B82F6' },
  INSTRUCTOR:  { label: 'Instructor',  color: 'bg-teal-600',      gradient: 'from-navy-900 to-teal-800',     accentColor: '#14B8A6' },
  STUDENT:     { label: 'Student',     color: 'bg-orange-500',    gradient: 'from-navy-900 to-orange-800',   accentColor: '#F97316' },
};

// ─── NavItem component ────────────────────────────────────────────────────────
const NavItemEl: React.FC<{
  item: NavItem;
  collapsed: boolean;
  onMobileClose?: () => void;
  accentColor: string;
}> = ({ item, collapsed, onMobileClose, accentColor }) => {
  return (
    <NavLink
      to={item.path}
      end={item.path.split('/').filter(Boolean).length <= 1 || item.path === '/instructor/exams/create'}
      onClick={() => onMobileClose?.()}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        `group relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 text-sm font-medium
        ${isActive
          ? 'bg-white/15 text-white shadow-sm'
          : 'text-white/60 hover:text-white hover:bg-white/8'
        }`
      }
    >
      {({ isActive }) => (
        <>
          {/* Active indicator */}
          {isActive && (
            <span
              className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full"
              style={{ backgroundColor: accentColor }}
            />
          )}

          <span className={`flex-shrink-0 transition-colors ${isActive ? 'text-white' : 'text-white/60 group-hover:text-white'}`}>
            {item.icon}
          </span>

          {!collapsed && (
            <span className="truncate leading-none">{item.label}</span>
          )}

          {!collapsed && item.badge ? (
            <span className="ml-auto flex-shrink-0 min-w-5 h-5 px-1.5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
              {item.badge > 9 ? '9+' : item.badge}
            </span>
          ) : null}

          {collapsed && (
            <span className="sr-only">{item.label}</span>
          )}
        </>
      )}
    </NavLink>
  );
};

// ─── Sidebar ────────────────────────────────────────────────────────────────
interface SidebarProps {
  collapsed?: boolean;
  onCollapse?: (v: boolean) => void;
  onMobileClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ collapsed = false, onCollapse, onMobileClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const navItems = user ? (NAV_BY_ROLE[user.role] ?? []) : [];
  const roleMeta = user ? ROLE_META[user.role] : ROLE_META['ADMIN'];
  const initials  = user ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase() : '??';

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    onMobileClose?.();
    try { await logout(); }
    finally { navigate('/login'); setLoggingOut(false); }
  };

  return (
    <aside
      className={`flex flex-col bg-navy-900 text-white h-full transition-all duration-300 ease-in-out overflow-hidden
        ${collapsed ? 'w-[68px]' : 'w-64'}`}
      style={{ minWidth: collapsed ? 68 : 256 }}
    >
      {/* ── Brand ─────────────────────────────────────────────────────────── */}
      <div className={`flex items-center border-b border-white/8 h-16 flex-shrink-0 ${collapsed ? 'justify-center px-2' : 'px-4 gap-3'}`}>
        <Logo
          size={collapsed ? 'sm' : 'md'}
        />

        {/* Collapse toggle */}
        <button
          onClick={() => onCollapse?.(!collapsed)}
          className={`flex-shrink-0 p-1.5 rounded-lg hover:bg-white/10 text-white/50 hover:text-white transition-all ${collapsed ? 'hidden' : 'ml-auto'}`}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <Ic d={collapsed ? ICONS.chevronRight : ICONS.chevronLeft} className="w-4 h-4" />
        </button>
      </div>

      {/* ── User profile ───────────────────────────────────────────────────── */}
      {user && (
        <div className={`flex-shrink-0 ${collapsed ? 'py-3 flex justify-center' : 'px-4 py-4'} border-b border-white/8`}>
          {collapsed ? (
            <div
              className={`w-9 h-9 rounded-xl ${roleMeta.color} flex items-center justify-center font-bold text-xs shadow-md flex-shrink-0`}
              title={`${user.firstName} ${user.lastName}`}
            >
              {initials}
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl ${roleMeta.color} flex items-center justify-center font-bold text-sm shadow-md flex-shrink-0`}>
                {initials}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate leading-tight">
                  {user.firstName} {user.lastName}
                </p>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full flex-shrink-0" />
                  <p className="text-[11px] text-white/50 font-medium leading-none">{roleMeta.label}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Navigation ───────────────────────────────────────────────────── */}
      <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-0.5 scrollbar-hide" aria-label="Main navigation">
        {!collapsed && (
          <p className="text-[9px] text-white/25 font-bold uppercase tracking-widest px-3 pb-2 pt-1">
            Navigation
          </p>
        )}

        {navItems.map(item => (
          <NavItemEl
            key={item.path}
            item={item}
            collapsed={collapsed}
            onMobileClose={onMobileClose}
            accentColor={roleMeta.accentColor}
          />
        ))}
      </nav>

      {/* ── Logout ───────────────────────────────────────────────────────── */}
      <div className={`flex-shrink-0 px-2.5 py-3 border-t border-white/8`}>
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          title={collapsed ? 'Logout' : undefined}
          className="group flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-white/50 hover:text-red-300 hover:bg-red-500/15 transition-all duration-150 text-sm font-medium disabled:opacity-50"
        >
          <Ic d={ICONS.logout} className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span>{loggingOut ? 'Logging out…' : 'Logout'}</span>}
          {collapsed && <span className="sr-only">Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
