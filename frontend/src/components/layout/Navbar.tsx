import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useLocation, useNavigate, Link } from 'react-router-dom';

interface NavbarProps { onMenuToggle?: () => void; }

// ─── Breadcrumb map ───────────────────────────────────────────────────────────
const BREADCRUMBS: Record<string, [string, string]> = {
  '/instructor':               ['Dashboard',  'Overview'],
  '/instructor/courses':       ['Instructor', 'My Courses'],
  '/instructor/students':      ['Instructor', 'My Students'],
  '/instructor/exams':         ['Instructor', 'Exam Management'],
  '/instructor/exams/create':  ['Instructor', 'Create Examination'],
  '/instructor/questions':     ['Instructor', 'Question Bank'],
  '/instructor/schedule':      ['Instructor', 'Exam Schedule'],
  '/instructor/submissions':   ['Instructor', 'Submissions'],
  '/instructor/grading':       ['Instructor', 'Grade Examination'],
  '/instructor/results':       ['Instructor', 'Results & Performance'],
  '/instructor/reports':       ['Instructor', 'Reports'],
  '/instructor/announcements': ['Instructor', 'Announcements'],
  '/instructor/profile':       ['Instructor', 'Profile'],
  '/instructor/analytics':     ['Instructor', 'Analytics'],
  '/instructor/messages':      ['Instructor', 'Messages'],
  '/instructor/notifications': ['Instructor', 'Notifications'],
  '/instructor/settings':      ['Instructor', 'Settings'],
  '/admin':                    ['Admin',      'Dashboard'],
  '/admin/students':           ['Admin',      'Student Management'],
  '/admin/instructors':        ['Admin',      'Instructor Management'],
  '/admin/departments':        ['Admin',      'Department Management'],
  '/admin/courses':            ['Admin',      'Course Management'],
  '/admin/enrollments':        ['Admin',      'Enrollment Management'],
  '/admin/examinations':       ['Admin',      'Exam Management'],
  '/admin/questions':          ['Admin',      'Question Bank'],
  '/admin/results':            ['Admin',      'Results Management'],
  '/admin/reports':            ['Admin',      'Reports & Analytics'],
  '/admin/announcements':      ['Admin',      'Announcements'],
  '/admin/settings':           ['Admin',      'Settings'],
  '/admin/profile':            ['Admin',      'Profile'],
  '/admin/security':           ['Admin',      'Security Logs'],
  '/student':                  ['Dashboard',  'Overview'],
  '/student/courses':          ['Student',    'My Courses'],
  '/student/exams':            ['Student',    'Available Exams'],
  '/student/upcoming':         ['Student',    'Upcoming Exams'],
  '/student/history':          ['Student',    'Exam History'],
  '/student/results':          ['Student',    'My Results'],
  '/student/analytics':        ['Student',    'Performance Analytics'],
  '/student/notifications':    ['Student',    'Notifications'],
  '/student/announcements':    ['Student',    'Announcements'],
  '/student/profile':          ['Student',    'My Profile'],
  '/student/support':          ['Student',    'Help & Support'],
  '/super-admin':               ['Super Admin','Executive Dashboard'],
  '/super-admin/users':         ['Super Admin','User Management'],
  '/super-admin/roles':         ['Super Admin','Role & Permissions'],
  '/super-admin/institutions':  ['Super Admin','Institution Management'],
  '/super-admin/departments':   ['Super Admin','Department Management'],
  '/super-admin/courses':       ['Super Admin','Course Management'],
  '/super-admin/exams':         ['Super Admin','Exam Management'],
  '/super-admin/questions':     ['Super Admin','Question Bank'],
  '/super-admin/results':       ['Super Admin','Results & Reports'],
  '/super-admin/subscriptions': ['Super Admin','Subscription & Licensing'],
  '/super-admin/settings':      ['Super Admin','System Settings'],
  '/super-admin/audit-logs':    ['Super Admin','Security Audit Logs'],
  '/super-admin/notifications': ['Super Admin','Notification Center'],
  '/super-admin/profile':       ['Super Admin','Super Admin Profile'],
  '/super-admin/administrators':['Super Admin','Administrators'],
};

const ROLE_BADGE: Record<string, { label: string; className: string; dot: string }> = {
  SUPER_ADMIN: { label: 'Super Admin', className: 'bg-purple-100 text-purple-700 border-purple-200', dot: 'bg-purple-500' },
  ADMIN:       { label: 'Admin',       className: 'bg-blue-100 text-blue-700 border-blue-200',       dot: 'bg-blue-500' },
  INSTRUCTOR:  { label: 'Instructor',  className: 'bg-teal-100 text-teal-700 border-teal-200',       dot: 'bg-teal-500' },
  STUDENT:     { label: 'Student',     className: 'bg-orange-100 text-orange-700 border-orange-200', dot: 'bg-orange-500' },
};

const AVATAR_COLOR: Record<string, string> = {
  SUPER_ADMIN: 'from-purple-500 to-indigo-600',
  ADMIN:       'from-blue-500 to-primary-600',
  INSTRUCTOR:  'from-teal-500 to-teal-600',
  STUDENT:     'from-orange-400 to-orange-500',
};

// ─── Bell icon ────────────────────────────────────────────────────────────────
const BellIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
      d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
  </svg>
);

// ─── Search bar ───────────────────────────────────────────────────────────────
const SearchBar: React.FC = () => {
  const [focused, setFocused] = useState(false);
  const [value, setValue] = useState('');

  return (
    <div className={`relative transition-all duration-200 ${focused ? 'w-72' : 'w-56'}`}>
      <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
        <svg className={`w-4 h-4 transition-colors ${focused ? 'text-primary-500' : 'text-slate-400'}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>
      <input
        type="search"
        value={value}
        onChange={e => setValue(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="Search…"
        className={`w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border rounded-xl transition-all duration-200 focus:outline-none
          ${focused
            ? 'border-primary-400 ring-2 ring-primary-500/15 bg-white shadow-sm'
            : 'border-slate-200 hover:border-slate-300'
          }`}
      />
      {value && (
        <button
          onClick={() => setValue('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
};

// ─── Navbar ───────────────────────────────────────────────────────────────────
const Navbar: React.FC<NavbarProps> = ({ onMenuToggle }) => {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const crumbs = BREADCRUMBS[pathname] ?? ['', ''];
  const pageSection = crumbs[0];
  const pageTitle   = crumbs[1];
  const roleBadge   = user ? ROLE_BADGE[user.role] : null;
  const avatarGrad  = user ? AVATAR_COLOR[user.role] : 'from-slate-400 to-slate-500';
  const initials    = user ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase() : '??';

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    setDropdownOpen(false);
    await logout();
    navigate('/login');
    setLoggingOut(false);
  };

  const settingsPath = user?.role === 'INSTRUCTOR' ? '/instructor/settings' : null;
  const dashboardPath =
    user?.role === 'SUPER_ADMIN' ? '/super-admin' :
    user?.role === 'ADMIN'       ? '/admin' :
    user?.role === 'INSTRUCTOR'  ? '/instructor' :
    user?.role === 'STUDENT'     ? '/student' : '/';
  const profilePath =
    user?.role === 'SUPER_ADMIN' ? '/super-admin/profile' :
    user?.role === 'ADMIN'       ? '/admin/profile' :
    user?.role === 'INSTRUCTOR'  ? '/instructor/profile' :
    user?.role === 'STUDENT'     ? '/student/profile' : null;

  return (
    <header className="h-16 bg-white border-b border-slate-200/80 flex items-center px-5 gap-4 flex-shrink-0 z-10 shadow-sm">

      {/* Mobile hamburger */}
      {onMenuToggle && (
        <button
          onClick={onMenuToggle}
          className="p-2 rounded-xl hover:bg-slate-100 transition text-slate-500 hover:text-slate-700 lg:hidden flex-shrink-0"
          aria-label="Open navigation"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      )}

      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm min-w-0 mr-2 flex-shrink-0" aria-label="Breadcrumb">
        {pageSection && pageSection !== 'Dashboard' ? (
          <>
            <span className="text-primary-600 font-semibold truncate max-w-24">{pageSection}</span>
            <svg className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            <span className="text-slate-600 font-medium truncate">{pageTitle}</span>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <span className="text-slate-800 font-semibold">{pageSection || 'Dashboard'}</span>
          </div>
        )}
      </nav>

      {/* Search — hidden on mobile */}
      <div className="hidden md:block">
        <SearchBar />
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Right side actions */}
      <div className="flex items-center gap-1.5">

        {/* Notifications bell */}
        {user && (
          <Link
            to={
              user.role === 'INSTRUCTOR' ? '/instructor/notifications' :
              user.role === 'STUDENT' ? '/student/notifications' :
              user.role === 'SUPER_ADMIN' ? '/super-admin/notifications' : '#'
            }
            className="relative p-2 rounded-xl hover:bg-slate-100 transition text-slate-500 hover:text-slate-700"
            aria-label="Notifications"
          >
            <BellIcon />
            {/* Notification dot */}
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
          </Link>
        )}

        {/* User dropdown */}
        {user && (
          <div className="relative ml-1" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(o => !o)}
              className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl hover:bg-slate-100 transition-all duration-150"
              aria-expanded={dropdownOpen}
              aria-haspopup="true"
            >
              {/* Avatar */}
              <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${avatarGrad} flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-sm`}>
                {initials}
              </div>

              {/* Name & role — hidden on small screens */}
              <div className="text-left hidden sm:block">
                <p className="text-sm font-semibold text-slate-800 leading-tight">
                  {user.firstName} {user.lastName}
                </p>
                {roleBadge && (
                  <p className="text-[11px] text-slate-500 leading-tight font-medium">{roleBadge.label}</p>
                )}
              </div>

              {/* Chevron */}
              <svg className={`w-4 h-4 text-slate-400 transition-transform duration-200 flex-shrink-0 ${dropdownOpen ? 'rotate-180' : ''}`}
                fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {/* Dropdown menu */}
            {dropdownOpen && (
              <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-card-xl border border-slate-200/80 py-1.5 z-50 animate-slide-down">

                {/* Profile header */}
                <div className="px-4 py-3.5 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${avatarGrad} flex items-center justify-center text-white font-bold text-sm shadow-sm flex-shrink-0`}>
                      {initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{user.firstName} {user.lastName}</p>
                      <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    </div>
                  </div>
                  {roleBadge && (
                    <div className="mt-2.5">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${roleBadge.className}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${roleBadge.dot}`} />
                        {roleBadge.label}
                      </span>
                    </div>
                  )}
                </div>

                {/* Menu items */}
                <div className="py-1.5 px-1.5">
                  <button
                    onClick={() => { setDropdownOpen(false); navigate(dashboardPath); }}
                    className="flex items-center gap-3 w-full px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-xl transition"
                  >
                    <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center">
                      <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                      </svg>
                    </div>
                    <span>Dashboard</span>
                  </button>

                  {profilePath && (
                    <button
                      onClick={() => { setDropdownOpen(false); navigate(profilePath); }}
                      className="flex items-center gap-3 w-full px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-xl transition"
                    >
                      <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center">
                        <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                      <span>My Profile</span>
                    </button>
                  )}

                  {settingsPath && (
                    <button
                      onClick={() => { setDropdownOpen(false); navigate(settingsPath); }}
                      className="flex items-center gap-3 w-full px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-xl transition"
                    >
                      <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center">
                        <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                      <span>Account Settings</span>
                    </button>
                  )}
                </div>

                {/* Logout */}
                <div className="border-t border-slate-100 px-1.5 pb-1.5 pt-1">
                  <button
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex items-center gap-3 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-xl transition disabled:opacity-60"
                  >
                    <div className="w-7 h-7 rounded-lg bg-red-50 flex items-center justify-center">
                      <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                    </div>
                    <span className="font-medium">{loggingOut ? 'Logging out…' : 'Log out'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
