import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';
import Logo from '../../components/common/Logo';
import { 
  GraduationCap, 
  Lock, 
  Mail, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  ShieldCheck, 
  User as UserIcon,
  Building2,
  ShieldAlert,
  LogOut,
  CheckCircle2,
  HelpCircle,
  Sparkles
} from 'lucide-react';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, login, logout } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [activeRole, setActiveRole] = useState<'student' | 'instructor' | 'admin' | 'superadmin' | null>(null);
  const [rememberMe, setRememberMe] = useState(true);
  const [isUnlocked, setIsUnlocked] = useState(false);

  // Strictly enforce empty inputs on initial load to prevent browser credential managers from auto-filling
  useEffect(() => {
    setEmail('');
    setPassword('');
    setActiveRole(null);
    const timer1 = setTimeout(() => {
      if (!activeRole) {
        setEmail('');
        setPassword('');
      }
    }, 50);
    const timer2 = setTimeout(() => {
      if (!activeRole) {
        setEmail('');
        setPassword('');
      }
    }, 200);
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  const getDashboardPath = (role?: string) => {
    switch (role) {
      case 'SUPER_ADMIN': return '/super-admin';
      case 'ADMIN':       return '/admin';
      case 'INSTRUCTOR':  return '/instructor';
      case 'STUDENT':     return '/student';
      default:            return '/student';
    }
  };

  const handleRoleSelect = (roleKey: 'student' | 'instructor' | 'admin' | 'superadmin') => {
    setIsUnlocked(true);
    if (activeRole === roleKey) {
      // Toggle off / clear if clicked again
      setActiveRole(null);
      setEmail('');
      setPassword('');
      return;
    }
    setActiveRole(roleKey);
    const creds: Record<string, { email: string; password: string }> = {
      student:    { email: 'student@oems.com',    password: 'Student@123' },
      instructor: { email: 'instructor@oems.com', password: 'Instructor@123' },
      admin:      { email: 'admin@oems.com',      password: 'Admin@123' },
      superadmin: { email: 'superadmin@oems.com', password: 'SuperAdmin@123' },
    };
    setEmail(creds[roleKey].email);
    setPassword(creds[roleKey].password);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter your email and password');
      return;
    }
    setLoading(true);
    try {
      const loggedInUser = await login(email, password);
      toast.success(`Welcome back, ${loggedInUser?.firstName || 'User'}!`);
      navigate(getDashboardPath(loggedInUser?.role));
    } catch (err: any) {
      if (err?.code === 'ERR_NETWORK' || !err?.response) {
        toast.error('Unable to reach backend server. Please verify the backend is running on port 5000.');
      } else {
        toast.error(err?.response?.data?.message || 'Invalid email or password. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // If already logged in, show a clean continue prompt
  if (isAuthenticated && user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/50 flex flex-col justify-between p-4 sm:p-6">
        {/* Simple top bar */}
        <header className="max-w-6xl w-full mx-auto flex items-center justify-between py-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm shadow-blue-500/20">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-lg text-slate-900 tracking-tight">OEMS</span>
          </div>
          <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Session Active
          </span>
        </header>

        {/* Center Card */}
        <div className="w-full max-w-md mx-auto my-auto bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/60 border border-slate-200 text-center animate-fade-in">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white mx-auto shadow-md shadow-blue-500/20 mb-4">
            <GraduationCap className="w-8 h-8" />
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200">
            Authenticated
          </span>
          <h2 className="text-2xl font-bold text-slate-900 mt-3">Welcome Back, {user.firstName}!</h2>
          <p className="text-sm text-slate-600 mt-1.5">
            You are logged in as <span className="font-semibold text-blue-600 font-mono">{user.role}</span> ({user.email}).
          </p>

          <div className="mt-6 space-y-3">
            <button
              onClick={() => navigate(getDashboardPath(user.role))}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md shadow-blue-500/25 transition active:scale-95"
            >
              <span>Continue to Exam Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={async () => {
                await logout();
                toast.success('Signed out successfully');
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition text-sm"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out / Switch Account</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center text-xs text-slate-400 py-3">
          © 2026 Online Examination Management System (OEMS). All rights reserved.
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40 flex flex-col justify-between relative overflow-hidden">
      {/* Subtle light mesh background decoration */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-100/60 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-indigo-100/50 rounded-full blur-3xl pointer-events-none" />

      {/* Subtle grid pattern */}
      <div 
        className="absolute inset-0 opacity-[0.4] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, #cbd5e1 1px, transparent 0)`,
          backgroundSize: '24px 24px'
        }}
      />

      {/* Top Header Bar */}
      <header className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <Logo size="lg" />
          <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-bold rounded bg-blue-100 text-blue-700 border border-blue-200 ml-1">
            v2.4
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-slate-500 font-medium bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-full border border-slate-200 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Portal Status: Operational
          </span>
          <Link
            to="/register"
            className="text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-700 bg-white hover:bg-slate-50 px-3.5 py-1.5 rounded-xl border border-slate-200 shadow-sm transition"
          >
            Create Account
          </Link>
        </div>
      </header>

      {/* Main Single Centered Card Area */}
      <main className="relative z-10 max-w-md w-full mx-auto px-4 py-6 sm:py-8 my-auto animate-fade-in">
        {/* Card Header text */}
        <div className="text-center mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Sign In to Exam Portal
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1.5 max-w-sm mx-auto">
            Access your scheduled exams, student workspace, and grade transcripts.
          </p>
        </div>

        {/* Clean White Card */}
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/70 p-6 sm:p-8 border border-slate-200/80">
          {/* Role Quick Selector Tabs */}
          <div className="mb-6">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
              <span>Select Your Role</span>
              {email || password || activeRole ? (
                <button
                  type="button"
                  onClick={() => { setEmail(''); setPassword(''); setActiveRole(null); }}
                  className="text-slate-400 hover:text-slate-600 font-medium normal-case text-[11px] underline"
                >
                  Clear Fields
                </button>
              ) : (
                <span className="text-blue-600 font-semibold normal-case text-[11px]">Click role to auto-fill</span>
              )}
            </div>
            <div className="grid grid-cols-4 gap-1.5 p-1 bg-slate-100/90 rounded-2xl border border-slate-200/60">
              {[
                { key: 'student',    label: 'Student',    icon: UserIcon },
                { key: 'instructor', label: 'Instructor', icon: GraduationCap },
                { key: 'admin',      label: 'Admin',      icon: Building2 },
                { key: 'superadmin', label: 'Super',      icon: ShieldAlert },
              ].map(({ key, label, icon: Icon }) => {
                const isActive = activeRole === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleRoleSelect(key as any)}
                    className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-white text-blue-700 shadow-sm shadow-slate-200 border border-slate-200/60'
                        : 'text-slate-500 hover:text-slate-900 hover:bg-white/60'
                    }`}
                  >
                    <Icon className="w-4 h-4 mb-0.5" />
                    <span className="text-[11px] leading-tight">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
            {/* Browser autofill absorber */}
            <input type="text" name="fake_usernameremembered" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" />
            <input type="password" name="fake_passwordremembered" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" />

            {/* Email Field */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Institutional Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  name="oems_auth_email"
                  id="oems_auth_email"
                  required
                  readOnly={!isUnlocked}
                  onFocus={() => setIsUnlocked(true)}
                  onClick={() => setIsUnlocked(true)}
                  value={email}
                  onChange={(e) => {
                    setIsUnlocked(true);
                    setEmail(e.target.value);
                    if (activeRole) setActiveRole(null);
                  }}
                  placeholder="name@university.edu"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50/60 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition shadow-inner-sm"
                  autoComplete="new-password"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                >
                  Forgot?
                </Link>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="oems_auth_password"
                  id="oems_auth_password"
                  required
                  readOnly={!isUnlocked}
                  onFocus={() => setIsUnlocked(true)}
                  onClick={() => setIsUnlocked(true)}
                  value={password}
                  onChange={(e) => {
                    setIsUnlocked(true);
                    setPassword(e.target.value);
                    if (activeRole) setActiveRole(null);
                  }}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-50/60 border border-slate-300 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition shadow-inner-sm"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Keep me signed in */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                />
                <span className="text-xs text-slate-600 font-medium">Keep me signed in</span>
              </label>
              <span className="text-[11px] font-mono text-slate-500 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                SSL Protected
              </span>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 px-4 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold rounded-xl shadow-md shadow-blue-500/25 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Verifying Credentials…</span>
                </>
              ) : (
                <>
                  <span>Sign In{activeRole ? ` as ${activeRole.charAt(0).toUpperCase() + activeRole.slice(1)}` : ''}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Register Link */}
          <div className="mt-6 pt-5 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-600">
              New student to OEMS?{' '}
              <Link to="/register" className="font-bold text-blue-600 hover:text-blue-700 hover:underline">
                Create Free Account →
              </Link>
            </p>
          </div>
        </div>

        {/* Security & Guarantee Trust Notice */}
        <div className="mt-6 text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 border border-slate-200 text-[11px] text-slate-600 shadow-sm">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
            <span>Anti-Cheat Protected • Single Active Session Security</span>
          </div>
        </div>
      </main>

      {/* Bottom Footer */}
      <footer className="relative z-10 max-w-6xl w-full mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 border-t border-slate-200/70">
        <p>© 2026 Online Examination Management System (OEMS). All rights reserved.</p>
        <div className="flex items-center gap-4 text-[11px]">
          <span>Institutional Grade Platform</span>
          <span>•</span>
          <span className="font-mono text-slate-600">TLS 1.3 Encrypted</span>
        </div>
      </footer>
    </div>
  );
};

export default Login;
