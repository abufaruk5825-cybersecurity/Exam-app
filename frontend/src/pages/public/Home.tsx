import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Logo from '../../components/common/Logo';

export const Home: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', institution: '', message: '' });

  const getDashboardPath = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'SUPER_ADMIN': return '/super-admin';
      case 'ADMIN': return '/admin';
      case 'INSTRUCTOR': return '/instructor';
      case 'STUDENT': return '/student';
      default: return '/login';
    }
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSubmitted(true);
    setTimeout(() => {
      setContactSubmitted(false);
      setContactForm({ name: '', email: '', institution: '', message: '' });
    }, 4000);
  };

  const faqs = [
    {
      q: 'How does OEMS protect academic integrity during examinations?',
      a: 'OEMS features automated anti-cheat tracking including real-time tab-switch detection, fullscreen monitoring, copy-paste prevention, randomized question banks, timed test sessions, and session verification logs accessible to proctors and instructors.',
    },
    {
      q: 'Can students register publicly without an institutional invite?',
      a: 'Yes, public registration is open for Students to access enrolled open exams and demo assessments. Instructor, Institution Administrator, and Super Admin credentials are strictly managed and issued through secure institutional onboarding.',
    },
    {
      q: 'What types of questions and assessment models are supported?',
      a: 'OEMS supports Multiple Choice (Single and Multi-select), True/False, Short Answer, Coding & Technical Snippets, and Subjective Essay questions. Objective sections are graded automatically and instantly upon submission.',
    },
    {
      q: 'Is OEMS multi-tenant for multi-campus universities?',
      a: 'Yes. OEMS uses enterprise-grade institutional isolation. Campus administrators manage only their designated institution and departments, while Super Administrators maintain global platform governance and cross-tenant subscriptions.',
    },
    {
      q: 'What devices and browsers are compatible with OEMS?',
      a: 'OEMS is fully responsive and optimized for modern web browsers (Chrome, Edge, Firefox, Safari) across laptops, desktops, tablets, and mobile devices without requiring third-party browser extensions or bulky plugins.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-blue-600 selection:text-white">
      {/* ───────────────── NAVIGATION BAR ───────────────── */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Brand Logo */}
            <Link to="/" className="flex items-center gap-2 group">
              <Logo size="lg" className="py-1" />
              <span className="hidden sm:inline-block ml-1 text-xs font-semibold px-2 py-0.5 bg-blue-100 text-blue-800 rounded-full">
                Enterprise
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition">Features</a>
              <a href="#how-it-works" className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition">How It Works</a>
              <a href="#roles" className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition">Portals</a>
              <a href="#benefits" className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition">Benefits</a>
              <a href="#faq" className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition">FAQ</a>
              <a href="#contact" className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition">Contact</a>
            </nav>

            {/* Auth Actions */}
            <div className="hidden md:flex items-center gap-3">
              {user ? (
                <button
                  onClick={() => navigate(getDashboardPath())}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-500/20 transition-all hover:shadow-lg hover:shadow-blue-500/30 active:scale-95"
                >
                  <span>Go to Dashboard</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="px-4 py-2.5 text-sm font-semibold text-slate-700 hover:text-blue-600 rounded-xl hover:bg-slate-100 transition"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/30 transition-all active:scale-95"
                  >
                    Get Started Free
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Hamburger Button */}
            <div className="flex md:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-slate-200 bg-white px-4 pt-2 pb-6 space-y-3">
            <a href="#features" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-base font-semibold text-slate-700 hover:text-blue-600">Features</a>
            <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-base font-semibold text-slate-700 hover:text-blue-600">How It Works</a>
            <a href="#roles" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-base font-semibold text-slate-700 hover:text-blue-600">User Roles</a>
            <a href="#benefits" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-base font-semibold text-slate-700 hover:text-blue-600">Benefits</a>
            <a href="#faq" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-base font-semibold text-slate-700 hover:text-blue-600">FAQ</a>
            <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-base font-semibold text-slate-700 hover:text-blue-600">Contact</a>
            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
              {user ? (
                <button
                  onClick={() => navigate(getDashboardPath())}
                  className="w-full text-center py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-sm"
                >
                  Go to Dashboard
                </button>
              ) : (
                <>
                  <Link to="/login" className="w-full text-center py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm hover:bg-slate-50">
                    Sign In
                  </Link>
                  <Link to="/register" className="w-full text-center py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-sm shadow">
                    Get Started Free
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* ───────────────── HERO SECTION ───────────────── */}
      <section className="relative overflow-hidden pt-8 pb-16 lg:pt-16 lg:pb-24 bg-gradient-to-b from-blue-50/80 via-white to-slate-50 border-b border-slate-200/80">
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(59,130,246,0.14),rgba(255,255,255,0))]" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left Column: Headlines, Value Props & CTAs (55% width on desktop) */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              {/* Tagline Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100/90 border border-blue-200/90 text-blue-800 text-xs sm:text-sm font-semibold tracking-wide shadow-sm">
                <span className="flex h-2 w-2 rounded-full bg-blue-600 animate-pulse" />
                Next-Gen Academic Assessment &amp; Proctoring Platform
              </div>

              {/* Main Headline */}
              <h1 className="text-4xl sm:text-5xl xl:text-6xl font-black text-slate-900 tracking-tight leading-[1.15]">
                Intelligent, Secure &amp; Seamless{' '}
                <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 bg-clip-text text-transparent">
                  Online Examinations
                </span>
              </h1>

              {/* Subtitle */}
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                Empower universities, institutions, and educators with automated anti-cheat proctoring, dynamic question banks, instant auto-grading, and multi-tenant role governance.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  to="/register"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-7 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm sm:text-base shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/35 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  <span>Student Registration</span>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
                <Link
                  to="/login"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-bold text-sm sm:text-base shadow-sm hover:shadow transition"
                >
                  <span>Sign In to Your Portal</span>
                </Link>
              </div>

              {/* Trust Points */}
              <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-5 text-xs sm:text-sm font-semibold text-slate-600">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span>Multi-Tenant RBAC</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span>Anti-Cheat AI Proctoring</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span>Instant Grading</span>
                </div>
              </div>
            </div>

            {/* Right Column: Premium Online Examination Hero Visual & Live Assessment Card (45% width) */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-lg lg:max-w-none">
                {/* Glow backdrop decorative accent */}
                <div className="absolute -top-6 -left-6 w-72 h-72 bg-blue-400/20 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-8 -right-8 w-72 h-72 bg-indigo-400/20 rounded-full blur-3xl pointer-events-none" />

                {/* Main Hero Visual Card */}
                <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200/90 bg-white shadow-2xl shadow-blue-900/15">
                  {/* High quality online examination photography */}
                  <div className="relative h-64 sm:h-72 w-full overflow-hidden bg-slate-900">
                    <img
                      src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200&auto=format&fit=crop"
                      alt="Student taking a verified online examination with OEMS platform"
                      className="w-full h-full object-cover object-center transform hover:scale-105 transition duration-700"
                      loading="eager"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/30 to-transparent" />
                    
                    {/* Floating Proctored Badge on the Photo */}
                    <div className="absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-full text-xs font-semibold text-emerald-400 shadow-md">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      <span>Proctored Live Session</span>
                    </div>

                    <div className="absolute bottom-3 left-4 right-4 text-white">
                      <div className="text-xs font-bold uppercase tracking-wider text-blue-300">Live Assessment #CS-401</div>
                      <div className="text-sm font-bold truncate">Distributed Systems &amp; Cloud Architecture</div>
                    </div>
                  </div>

                  {/* Integrated Live Exam Simulation Snippet inside the Hero Card */}
                  <div className="p-4 sm:p-5 bg-white space-y-3.5">
                    {/* Examination Status Bar */}
                    <div className="flex items-center justify-between text-xs pb-2.5 border-b border-slate-100">
                      <div className="flex items-center gap-1.5 font-bold text-slate-700">
                        <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>Time Remaining:</span>
                        <span className="font-mono text-blue-600 bg-blue-50 px-2 py-0.5 rounded font-bold">42m : 18s</span>
                      </div>
                      <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 rounded-full text-[11px] font-bold">
                        100% Focused
                      </span>
                    </div>

                    {/* Question Prompt */}
                    <div>
                      <div className="text-[11px] font-bold uppercase text-slate-400 tracking-wider">Question 4 of 25</div>
                      <div className="text-xs sm:text-sm font-semibold text-slate-800 mt-0.5">
                        In Raft consensus, which RPC is used by the leader as a heartbeat?
                      </div>
                    </div>

                    {/* Answer Option Snippet */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 rounded-lg bg-blue-50/80 border border-blue-500/50 text-blue-900 font-medium flex items-center gap-2 shadow-sm">
                        <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">✓</span>
                        <span className="truncate">AppendEntries RPC</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 font-medium flex items-center gap-2">
                        <span className="w-4 h-4 rounded-full border border-slate-300 flex items-center justify-center text-[10px] text-slate-400">B</span>
                        <span className="truncate">RequestVote RPC</span>
                      </div>
                    </div>

                    {/* Anti-cheat proctoring indicator */}
                    <div className="pt-1 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100">
                      <span className="flex items-center gap-1.5 text-emerald-700 font-medium">
                        <svg className="w-3.5 h-3.5 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        Fullscreen &amp; Tab Lock Active
                      </span>
                      <span className="font-semibold text-slate-400">OEMS Guard v2.4</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* ───────────────── PRODUCT PREVIEW ───────────────── */}
          <div className="mt-16 sm:mt-24 max-w-6xl mx-auto">
            <div className="relative rounded-2xl sm:rounded-3xl p-2 sm:p-4 bg-gradient-to-b from-blue-200/50 via-slate-200/40 to-slate-300/40 border border-slate-200 shadow-2xl shadow-blue-900/10 backdrop-blur-sm">
              <div className="bg-slate-900 rounded-xl sm:rounded-2xl overflow-hidden shadow-inner border border-slate-800">
                {/* Mock Browser Header */}
                <div className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                    <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                    <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  </div>
                  <div className="bg-slate-900 border border-slate-800 rounded-lg px-4 py-1 text-xs text-slate-400 font-mono tracking-tight">
                    https://oems.platform.edu/dashboard
                  </div>
                  <div className="w-16 flex justify-end">
                    <span className="flex h-2 w-2 rounded-full bg-emerald-400" />
                  </div>
                </div>

                {/* Dashboard UI Simulation */}
                <div className="p-4 sm:p-8 bg-slate-900 text-slate-100 space-y-6">
                  {/* Top Bar simulation */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Live Academic Overview</h2>
                      <p className="text-xs sm:text-sm text-slate-400">Online Examination &amp; Proctoring Management Console</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-lg text-xs font-semibold">
                        System Active
                      </span>
                      <span className="px-3 py-1 bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded-lg text-xs font-semibold">
                        4 Portals Connected
                      </span>
                    </div>
                  </div>

                  {/* 4 Mock Dashboard Metric Cards */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                    <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-4">
                      <span className="text-xs text-slate-400 font-medium">Active Exams</span>
                      <div className="text-2xl font-black text-white mt-1">Multi-Course</div>
                      <span className="text-xs text-emerald-400 font-medium mt-1 inline-block">Scheduled &amp; Timed</span>
                    </div>
                    <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-4">
                      <span className="text-xs text-slate-400 font-medium">Question Banks</span>
                      <div className="text-2xl font-black text-white mt-1">Rich Types</div>
                      <span className="text-xs text-blue-400 font-medium mt-1 inline-block">MCQ, Code, Essay</span>
                    </div>
                    <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-4">
                      <span className="text-xs text-slate-400 font-medium">Anti-Cheat Engine</span>
                      <div className="text-2xl font-black text-emerald-400 mt-1">100% Guard</div>
                      <span className="text-xs text-slate-400 font-medium mt-1 inline-block">Tab &amp; Fullscreen Lock</span>
                    </div>
                    <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-4">
                      <span className="text-xs text-slate-400 font-medium">Auto-Evaluation</span>
                      <div className="text-2xl font-black text-white mt-1">Instant</div>
                      <span className="text-xs text-indigo-400 font-medium mt-1 inline-block">Rubric Scoring</span>
                    </div>
                  </div>

                  {/* Simulated Question & Examination Screen */}
                  <div className="bg-slate-950/70 rounded-xl border border-slate-800 p-4 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800 pb-3">
                      <span className="font-semibold text-blue-400">Examination Session #CS-401 • In Progress</span>
                      <span className="font-mono text-emerald-400 bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-800/50">
                        Remaining: 42m 18s
                      </span>
                    </div>
                    <div className="text-sm sm:text-base font-semibold text-slate-200">
                      Question 4: Which protocol ensures Byzantine fault tolerance in distributed state machine replication?
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                      <div className="p-3 rounded-lg bg-slate-900 border border-blue-500/40 text-blue-300 font-medium flex items-center gap-2">
                        <span className="w-4 h-4 rounded-full border-2 border-blue-400 flex items-center justify-center text-[10px]">A</span>
                        Practical Byzantine Fault Tolerance (PBFT)
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-400 flex items-center gap-2">
                        <span className="w-4 h-4 rounded-full border border-slate-600 flex items-center justify-center text-[10px]">B</span>
                        Standard Unicast UDP Datagram
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────── KEY FEATURES ───────────────── */}
      <section id="features" className="py-20 md:py-28 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h2 className="text-xs font-bold uppercase tracking-widest text-blue-600">Enterprise Capabilities</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Engineered for High-Stakes Assessments
            </h3>
            <p className="text-slate-600 text-base sm:text-lg">
              Every tool required by educators, institutions, and learners unified in one intuitive, high-performance ecosystem.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-7 hover:border-blue-400 hover:shadow-lg transition group">
              <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h4 className="text-xl font-bold text-slate-900 mb-2">Automated Anti-Cheat Proctoring</h4>
              <p className="text-slate-600 text-sm leading-relaxed">
                Real-time tracking of browser focus, tab switches, clipboard interactions, and fullscreen exits to maintain uncompromised academic integrity.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-7 hover:border-blue-400 hover:shadow-lg transition group">
              <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <h4 className="text-xl font-bold text-slate-900 mb-2">Dynamic Question Bank</h4>
              <p className="text-slate-600 text-sm leading-relaxed">
                Centralized question repository categorized by course, difficulty, and taxonomy. Supports MCQ, True/False, Short Answer, and rich text essays.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-7 hover:border-blue-400 hover:shadow-lg transition group">
              <div className="w-12 h-12 rounded-xl bg-teal-100 text-teal-600 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-teal-600 group-hover:text-white transition">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
              <h4 className="text-xl font-bold text-slate-900 mb-2">Automated &amp; Rubric Grading</h4>
              <p className="text-slate-600 text-sm leading-relaxed">
                Objective questions calculate instantly upon student submission. Subjective essays provide instructors with structured rubric grading workflows.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-7 hover:border-blue-400 hover:shadow-lg transition group">
              <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-purple-600 group-hover:text-white transition">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h4 className="text-xl font-bold text-slate-900 mb-2">Real-Time Analytics &amp; Reports</h4>
              <p className="text-slate-600 text-sm leading-relaxed">
                In-depth visual insights with class average scores, pass/fail distributions, attendance records, and downloadable academic performance audits.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-7 hover:border-blue-400 hover:shadow-lg transition group">
              <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-amber-600 group-hover:text-white transition">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h4 className="text-xl font-bold text-slate-900 mb-2">Flexible Examination Scheduling</h4>
              <p className="text-slate-600 text-sm leading-relaxed">
                Configure start windows, strict time durations, attempt limits, late entry rules, and automated paper auto-submission when timers expire.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-7 hover:border-blue-400 hover:shadow-lg transition group">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-emerald-600 group-hover:text-white transition">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h4 className="text-xl font-bold text-slate-900 mb-2">Enterprise Multi-Tenant Security</h4>
              <p className="text-slate-600 text-sm leading-relaxed">
                Protected by JSON Web Tokens, cryptographic password hashing, strict institutional data boundaries, and granular permission matrices.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────── HOW IT WORKS ───────────────── */}
      <section id="how-it-works" className="py-20 md:py-28 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h2 className="text-xs font-bold uppercase tracking-widest text-blue-600">Step-by-Step Workflow</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              How the Examination System Works
            </h3>
            <p className="text-slate-600 text-base sm:text-lg">
              A streamlined, foolproof lifecycle from question creation to certified result publishing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
            {/* Step 1 */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 relative shadow-sm">
              <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-black text-sm flex items-center justify-center mb-4 shadow-md shadow-blue-500/20">
                01
              </div>
              <h4 className="text-lg font-bold text-slate-900 mb-2">Create &amp; Schedule</h4>
              <p className="text-slate-600 text-sm leading-relaxed">
                Instructors assemble question papers from the question bank, set durations, and establish exam scheduling windows.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 relative shadow-sm">
              <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-black text-sm flex items-center justify-center mb-4 shadow-md shadow-blue-500/20">
                02
              </div>
              <h4 className="text-lg font-bold text-slate-900 mb-2">Enforce &amp; Monitor</h4>
              <p className="text-slate-600 text-sm leading-relaxed">
                Students access examinations with secure timers, while automated background proctoring logs unauthorized behaviors.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 relative shadow-sm">
              <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-black text-sm flex items-center justify-center mb-4 shadow-md shadow-blue-500/20">
                03
              </div>
              <h4 className="text-lg font-bold text-slate-900 mb-2">Auto-Grade &amp; Review</h4>
              <p className="text-slate-600 text-sm leading-relaxed">
                Objective questions calculate instantly. Instructors review essay answers and confirm finalized grade distribution.
              </p>
            </div>

            {/* Step 4 */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 relative shadow-sm">
              <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-black text-sm flex items-center justify-center mb-4 shadow-md shadow-blue-500/20">
                04
              </div>
              <h4 className="text-lg font-bold text-slate-900 mb-2">Publish &amp; Analyze</h4>
              <p className="text-slate-600 text-sm leading-relaxed">
                Authorized results are published to student dashboards alongside comprehensive institutional performance reports.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────── FOUR USER ROLES ───────────────── */}
      <section id="roles" className="py-20 md:py-28 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h2 className="text-xs font-bold uppercase tracking-widest text-blue-600">Role-Based Access Control</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Tailored Portals for Every Stakeholder
            </h3>
            <p className="text-slate-600 text-base sm:text-lg">
              Dedicated, specialized workflows designed for platform governors, campus administrators, educators, and learners.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Super Admin */}
            <div className="bg-gradient-to-b from-purple-50/50 to-white border border-purple-200/80 rounded-2xl p-6 flex flex-col justify-between hover:shadow-lg transition">
              <div>
                <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center mb-4">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <h4 className="text-xl font-bold text-slate-900 mb-1">Super Admin</h4>
                <p className="text-xs text-purple-700 font-semibold mb-3">Global Platform Governance</p>
                <ul className="text-xs text-slate-600 space-y-2 mb-6">
                  <li className="flex items-start gap-1.5">
                    <span className="text-purple-600 font-bold">•</span>
                    <span>Cross-institution management</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-purple-600 font-bold">•</span>
                    <span>Platform settings &amp; security policies</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-purple-600 font-bold">•</span>
                    <span>Global audit logs &amp; subscriptions</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-purple-600 font-bold">•</span>
                    <span>Administrator account issuance</span>
                  </li>
                </ul>
              </div>
              <Link to="/login" className="text-xs font-bold text-purple-700 hover:text-purple-900 flex items-center gap-1">
                Access Portal &rarr;
              </Link>
            </div>

            {/* Institution Admin */}
            <div className="bg-gradient-to-b from-indigo-50/50 to-white border border-indigo-200/80 rounded-2xl p-6 flex flex-col justify-between hover:shadow-lg transition">
              <div>
                <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center mb-4">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <h4 className="text-xl font-bold text-slate-900 mb-1">Admin</h4>
                <p className="text-xs text-indigo-700 font-semibold mb-3">Campus &amp; Faculty Operations</p>
                <ul className="text-xs text-slate-600 space-y-2 mb-6">
                  <li className="flex items-start gap-1.5">
                    <span className="text-indigo-600 font-bold">•</span>
                    <span>Department &amp; course administration</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-indigo-600 font-bold">•</span>
                    <span>Instructor &amp; student onboarding</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-indigo-600 font-bold">•</span>
                    <span>Institution exam schedules &amp; results</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-indigo-600 font-bold">•</span>
                    <span>Faculty academic reports</span>
                  </li>
                </ul>
              </div>
              <Link to="/login" className="text-xs font-bold text-indigo-700 hover:text-indigo-900 flex items-center gap-1">
                Access Portal &rarr;
              </Link>
            </div>

            {/* Instructor */}
            <div className="bg-gradient-to-b from-teal-50/50 to-white border border-teal-200/80 rounded-2xl p-6 flex flex-col justify-between hover:shadow-lg transition">
              <div>
                <div className="w-12 h-12 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center mb-4">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                <h4 className="text-xl font-bold text-slate-900 mb-1">Instructor</h4>
                <p className="text-xs text-teal-700 font-semibold mb-3">Assessments &amp; Grading</p>
                <ul className="text-xs text-slate-600 space-y-2 mb-6">
                  <li className="flex items-start gap-1.5">
                    <span className="text-teal-600 font-bold">•</span>
                    <span>Exam paper design &amp; question bank</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-teal-600 font-bold">•</span>
                    <span>Submission evaluation &amp; rubric grading</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-teal-600 font-bold">•</span>
                    <span>Student proctoring alerts review</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-teal-600 font-bold">•</span>
                    <span>Course performance analytics</span>
                  </li>
                </ul>
              </div>
              <Link to="/login" className="text-xs font-bold text-teal-700 hover:text-teal-900 flex items-center gap-1">
                Access Portal &rarr;
              </Link>
            </div>

            {/* Student */}
            <div className="bg-gradient-to-b from-blue-50/50 to-white border border-blue-200/80 rounded-2xl p-6 flex flex-col justify-between hover:shadow-lg transition">
              <div>
                <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center mb-4">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <h4 className="text-xl font-bold text-slate-900 mb-1">Student</h4>
                <p className="text-xs text-blue-700 font-semibold mb-3">Self-Service Examination</p>
                <ul className="text-xs text-slate-600 space-y-2 mb-6">
                  <li className="flex items-start gap-1.5">
                    <span className="text-blue-600 font-bold">•</span>
                    <span>Available &amp; upcoming exam calendar</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-blue-600 font-bold">•</span>
                    <span>Distraction-free test taking interface</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-blue-600 font-bold">•</span>
                    <span>Instant score review &amp; attempt history</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-blue-600 font-bold">•</span>
                    <span>Performance analytics &amp; announcements</span>
                  </li>
                </ul>
              </div>
              <Link to="/register" className="text-xs font-bold text-blue-700 hover:text-blue-900 flex items-center gap-1">
                Create Student Account &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────── BENEFITS SECTION ───────────────── */}
      <section id="benefits" className="py-20 md:py-28 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h2 className="text-xs font-bold uppercase tracking-widest text-blue-600">Why Choose OEMS</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Institutional Advantages &amp; Impact
            </h3>
            <p className="text-slate-600 text-base sm:text-lg">
              Designed to eliminate assessment overhead, reduce grading turnaround, and guarantee high-trust results.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xl mb-6">
                ⚡
              </div>
              <h4 className="text-xl font-bold text-slate-900 mb-3">90% Faster Turnaround</h4>
              <p className="text-slate-600 text-sm leading-relaxed">
                Objective scoring is automated. Instant result calculation eliminates manual grading bottlenecks for faculties with thousands of enrolled students.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xl mb-6">
                🛡️
              </div>
              <h4 className="text-xl font-bold text-slate-900 mb-3">Certified Exam Integrity</h4>
              <p className="text-slate-600 text-sm leading-relaxed">
                Proctoring intelligence flags dishonest behaviors automatically, giving universities verified confidence in distance examinations and remote tests.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xl mb-6">
                📊
              </div>
              <h4 className="text-xl font-bold text-slate-900 mb-3">Data-Driven Accreditation</h4>
              <p className="text-slate-600 text-sm leading-relaxed">
                Automated generation of departmental pass rates, question discrimination indices, and exportable CSV/PDF reports tailored for academic compliance audits.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────── FAQS ───────────────── */}
      <section id="faq" className="py-20 md:py-28 bg-white border-y border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-xs font-bold uppercase tracking-widest text-blue-600">Frequently Asked Questions</h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Common Questions About OEMS
            </h3>
            <p className="text-slate-600 text-base sm:text-lg">
              Everything you need to know about testing, proctoring, and platform access.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((item, idx) => (
              <div
                key={idx}
                className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50/50 transition-colors"
              >
                <button
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full text-left px-6 py-5 flex items-center justify-between gap-4 font-bold text-slate-900 text-base hover:text-blue-600 transition"
                >
                  <span>{item.q}</span>
                  <span className="text-slate-400 text-xl font-mono">
                    {activeFaq === idx ? '−' : '+'}
                  </span>
                </button>
                {activeFaq === idx && (
                  <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-200/60 pt-4 bg-white">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────────── CONTACT SECTION ───────────────── */}
      <section id="contact" className="py-20 md:py-28 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="text-xs font-bold uppercase tracking-widest text-blue-600">Get in Touch</h2>
              <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Request an Institutional Demo or Academic Pilot
              </h3>
              <p className="text-slate-600 text-base leading-relaxed">
                Connect with our academic solutions team to deploy OEMS across your faculty, configure custom single sign-on (SSO), or schedule an onboarding walkthrough.
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-3 text-slate-700">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 font-medium">Direct Inquiries</div>
                    <div className="font-semibold text-sm">support@oems-platform.edu</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-slate-700">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 font-medium">Enterprise Security</div>
                    <div className="font-semibold text-sm">ISO-compliant multi-tenant isolation</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form Card */}
            <div className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-10 shadow-xl shadow-slate-200/50">
              {contactSubmitted ? (
                <div className="text-center py-10 space-y-3">
                  <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h4 className="text-xl font-bold text-slate-900">Message Received</h4>
                  <p className="text-sm text-slate-600 max-w-sm mx-auto">
                    Thank you for reaching out. Our academic technology specialist will contact you within 24 business hours.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={contactForm.name}
                      onChange={e => setContactForm({ ...contactForm, name: e.target.value })}
                      placeholder="Prof. Alex Smith"
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Work / Academic Email</label>
                    <input
                      type="email"
                      required
                      value={contactForm.email}
                      onChange={e => setContactForm({ ...contactForm, email: e.target.value })}
                      placeholder="alex.smith@university.edu"
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Institution / University</label>
                    <input
                      type="text"
                      required
                      value={contactForm.institution}
                      onChange={e => setContactForm({ ...contactForm, institution: e.target.value })}
                      placeholder="State University of Technology"
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Message</label>
                    <textarea
                      required
                      rows={3}
                      value={contactForm.message}
                      onChange={e => setContactForm({ ...contactForm, message: e.target.value })}
                      placeholder="Describe your student cohort size, requirements, or pilot timeline..."
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition active:scale-95"
                  >
                    Submit Inquiry
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────── FOOTER ───────────────── */}
      <footer className="bg-slate-900 text-slate-400 py-16 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-slate-800">
            {/* Col 1 */}
            <div className="space-y-4">
              <div className="p-2 bg-white/10 rounded-xl inline-block backdrop-blur-sm">
                <Logo size="md" />
              </div>
              <p className="text-xs leading-relaxed text-slate-400">
                Online Examination Management System. Enterprise cloud infrastructure delivering secure, proctored assessments for leading academic institutions.
              </p>
            </div>

            {/* Col 2 */}
            <div className="space-y-3">
              <h5 className="text-sm font-bold text-white">Portals &amp; Auth</h5>
              <ul className="text-xs space-y-2">
                <li><Link to="/login" className="hover:text-blue-400 transition">Sign In Portal</Link></li>
                <li><Link to="/register" className="hover:text-blue-400 transition">Student Registration</Link></li>
                <li><Link to="/login" className="hover:text-blue-400 transition">Instructor Onboarding</Link></li>
                <li><Link to="/login" className="hover:text-blue-400 transition">Campus Admin Access</Link></li>
              </ul>
            </div>

            {/* Col 3 */}
            <div className="space-y-3">
              <h5 className="text-sm font-bold text-white">Platform Modules</h5>
              <ul className="text-xs space-y-2">
                <li><a href="#features" className="hover:text-blue-400 transition">Anti-Cheat Proctoring</a></li>
                <li><a href="#features" className="hover:text-blue-400 transition">Question Bank Engine</a></li>
                <li><a href="#features" className="hover:text-blue-400 transition">Automated Grading</a></li>
                <li><a href="#features" className="hover:text-blue-400 transition">Performance Analytics</a></li>
              </ul>
            </div>

            {/* Col 4 */}
            <div className="space-y-3">
              <h5 className="text-sm font-bold text-white">Security &amp; Privacy</h5>
              <ul className="text-xs space-y-2">
                <li><span className="text-slate-400">Role-Based Access Control</span></li>
                <li><span className="text-slate-400">Data Isolation &amp; Encryption</span></li>
                <li><span className="text-slate-400">Audit Logging System</span></li>
                <li><span className="text-slate-400">Proctoring Verification</span></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
            <div>
              &copy; {new Date().getFullYear()} Online Examination Management System (OEMS). All rights reserved.
            </div>
            <div className="flex items-center gap-6">
              <Link to="/login" className="hover:text-slate-400 transition">Sign In</Link>
              <Link to="/register" className="hover:text-slate-400 transition">Register</Link>
              <a href="#contact" className="hover:text-slate-400 transition">Support</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
