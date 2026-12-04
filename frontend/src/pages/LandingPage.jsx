import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import api from '../services/api';
import {
  ShieldCheck,
  Terminal,
  Cpu,
  FileText,
  Mic,
  Code2,
  BarChart3,
  ArrowRight,
  Upload,
  CheckCircle2,
  Zap,
  Target,
  LogOut,
  ChevronRight,
} from 'lucide-react';

const PLATFORM_PILLARS = [
  {
    icon: FileText,
    title: '27-Point ATS Engine',
    desc: 'Every uploaded PDF and DOCX undergoes deterministic structural parsing across section headers, keyword coverage, and measurable impact bullets.',
    metric: '27 Structural Checks',
    route: '/resume-analyzer',
  },
  {
    icon: ShieldCheck,
    title: 'Claim Verification',
    desc: 'Extracts technical stack assertions directly from your submitted resume and challenges engineering depth before interviewers do.',
    metric: 'Resume-Linked Probe',
    route: '/resume-claim-verification',
  },
  {
    icon: Target,
    title: '7-Round Project Viva',
    desc: 'Structured architectural interrogation across database schemas, latency bottlenecks, concurrency limits, and failure recovery.',
    metric: '7 Progressive Rounds',
    route: '/project-defense',
  },
  {
    icon: Code2,
    title: 'DSA & SQL Sandbox',
    desc: 'Execute real Python, JavaScript, and SQL test suites in an isolated runner directly connected to your Readiness Index.',
    metric: 'Live Test Cases',
    route: '/coding-interview',
  },
  {
    icon: Mic,
    title: 'Technical Mock Stage',
    desc: 'Role-calibrated multi-turn mock interviews scoring technical accuracy and communication clarity without generic flashcards.',
    metric: 'Role-Specific Eval',
    route: '/mock-interview',
  },
  {
    icon: BarChart3,
    title: '7-Axis Weakness Radar',
    desc: 'Pinpoint your lowest competency axis and auto-generate a checkable 7-day remediation drill tailored to your gap.',
    metric: '7-Day Cure Plans',
    route: '/dashboard',
  },
];

const SHOWCASE_TABS = [
  {
    id: 'ats',
    label: 'ATS Audit',
    headline: 'Deterministic 27-Point Parsing',
    score: '91%',
    sub: '25 Passed · 1 Warn · 1 Critical',
    items: [
      'Quantified throughput and API latency metrics verified',
      'Clean single-column structure without parser traps',
      'Full keyword extraction across backend & cloud stacks',
    ],
  },
  {
    id: 'viva',
    label: 'Project Viva',
    headline: '7-Round System Architecture Defense',
    score: '7 / 7',
    sub: 'Schema, Caching & Bottleneck Drills',
    items: [
      'Round 1–2: Core architecture choices and database normalization',
      'Round 3–5: Cache invalidation, indexing, and p99 latency under load',
      'Round 6–7: Failure isolation, retries, and trade-off justification',
    ],
  },
  {
    id: 'sandbox',
    label: 'Coding Sandbox',
    headline: 'Verified DSA & SQL Execution',
    score: '100%',
    sub: 'Weighted 35% of Total Index',
    items: [
      'Real test-case evaluation wired to DSA Coding (20%) and SQL (15%)',
      'Instant pass/fail telemetry updating Placement Readiness live',
      'Zero inflated dummy scores for unevaluated accounts',
    ],
  },
  {
    id: 'radar',
    label: 'Readiness Index',
    headline: '6-Pillar Calibrated Telemetry',
    score: '86 / 100',
    sub: 'Status: Interview Ready',
    items: [
      'Combines Resume ATS, DSA, SQL, Interview, Projects & Comms',
      'Direct click-to-inspect subtopic modal for every dimension',
      'One-click 7-day targeted drill generation on weakest pillar',
    ],
  },
];

export default function LandingPage() {
  const { user, logout } = useAuth();
  const { addToast } = useNotification();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState(SHOWCASE_TABS[0].id);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleProtectedNavigation = (path, featureName = 'this module') => {
    if (!user) {
      addToast(`Please sign in to access ${featureName}.`, 'warning');
      navigate('/login', { state: { from: { pathname: path } } });
      return;
    }
    navigate(path);
  };

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (selected) {
      if (selected.size > 10 * 1024 * 1024) {
        addToast('File exceeds 10MB limit.', 'error');
        return;
      }
      setFile(selected);
      addToast(`Attached "${selected.name}".`, 'success');
    }
  };

  const handleAnalyzeSubmit = async () => {
    if (!user) {
      addToast('Sign in required before running a resume audit.', 'warning');
      navigate('/login');
      return;
    }
    if (!file) {
      addToast('Select a PDF or DOCX resume file first.', 'error');
      return;
    }
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await api.post('/resume/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      addToast('Resume analyzed successfully.', 'success');
      navigate(`/dashboard?analysis_id=${res.data.id || ''}`);
    } catch {
      addToast('Failed to analyze resume.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const currentTab = SHOWCASE_TABS.find((t) => t.id === activeTab) || SHOWCASE_TABS[0];

  return (
    <div className="min-h-screen workspace-exec-bg text-[#F8FAFC] font-sans overflow-x-hidden">
      {/* ─── TOP COMMAND HEADER ─── */}
      <header className="sticky top-0 z-50 h-20 border-b border-slate-800/80 bg-[#0B0E14]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-[#3B82F6] flex items-center justify-center shadow-[0_4px_14px_rgba(59,130,246,0.45)]">
              <Zap className="w-5 h-5 text-white fill-white" />
            </div>
            <div>
              <span className="font-display text-2xl font-bold tracking-tight text-white">
                NexHire
              </span>
              <span className="ml-2 text-xs font-mono uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#1A2130] text-[#60A5FA] border border-slate-700">
                PRO
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-base font-medium text-slate-300">
            <a href="#telemetry" className="hover:text-white transition-colors">
              Telemetry
            </a>
            <a href="#modules" className="hover:text-white transition-colors">
              Modules
            </a>
            <a href="#audit" className="hover:text-white transition-colors">
              Resume Audit
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => navigate(user?.is_admin ? '/admin' : '/dashboard')}
                  className="exec-btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-2"
                >
                  <span>Open Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="exec-btn-steel p-2.5"
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="exec-btn-steel px-5 py-2.5 text-sm hidden sm:inline-flex">
                  Sign In
                </Link>
                <Link to="/register" className="exec-btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-2">
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ─── HERO SECTION ─── */}
      <section className="py-16 sm:py-24 px-5 sm:px-8 border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-lg bg-[#1A2130] border border-slate-700 text-sm font-medium text-[#60A5FA]">
              <Terminal className="w-4 h-4" />
              <span>Technical Placement Command Center</span>
            </div>

            <h1 className="font-display text-4xl sm:text-6xl lg:text-[64px] font-bold tracking-tight text-white leading-[1.06]">
              Prove every engineering skill under real pressure.
            </h1>

            <p className="text-lg text-slate-300 leading-relaxed max-w-xl">
              Audit your resume with 27 deterministic recruiter checks, execute live DSA and SQL benchmarks, and defend your system architecture across seven technical rounds.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() =>
                  user
                    ? navigate(user?.is_admin ? '/admin' : '/dashboard')
                    : navigate('/register')
                }
                className="exec-btn-primary px-7 py-3.5 text-base inline-flex items-center gap-2.5"
              >
                <span>{user ? 'Enter Workspace' : 'Launch Candidate Portal'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => handleProtectedNavigation('/resume-analyzer', 'Resume ATS Analyzer')}
                className="exec-btn-steel px-6 py-3.5 text-base inline-flex items-center gap-2"
              >
                <Upload className="w-4 h-4 text-[#60A5FA]" />
                <span>Audit Resume</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-800 max-w-lg">
              <div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-white">27</div>
                <div className="text-sm text-slate-400">ATS Checks</div>
              </div>
              <div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-[#3B82F6]">7 Rounds</div>
                <div className="text-sm text-slate-400">Project Viva</div>
              </div>
              <div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-[#10B981]">6 Pillars</div>
                <div className="text-sm text-slate-400">Live Scoring</div>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Command Telemetry Console */}
          <div id="telemetry" className="lg:col-span-6">
            <div className="exec-card p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-[#3B82F6]" />
                  <span className="font-display text-lg font-bold text-white">
                    Live Engine Output
                  </span>
                </div>
                <span className="text-xs font-mono uppercase tracking-wider px-3 py-1 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  Calibrated
                </span>
              </div>

              {/* Tab Switcher */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SHOWCASE_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors border ${
                      activeTab === tab.id
                        ? 'bg-[#3B82F6] text-white border-[#60A5FA]'
                        : 'bg-[#0E121B] text-slate-300 border-slate-700 hover:border-slate-500 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Active Tab Telemetry Card */}
              <div className="exec-panel p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-sm text-[#60A5FA] font-medium block">
                      {currentTab.sub}
                    </span>
                    <h2 className="font-display text-2xl font-bold text-white mt-0.5">
                      {currentTab.headline}
                    </h2>
                  </div>
                  <div className="px-4 py-2 rounded-xl bg-[#1A2130] border border-slate-700 text-right">
                    <span className="text-xs text-slate-400 block">Benchmark</span>
                    <span className="font-display text-2xl font-bold text-[#10B981]">
                      {currentTab.score}
                    </span>
                  </div>
                </div>

                <ul className="space-y-3 pt-2 border-t border-slate-800">
                  {currentTab.items.map((line, i) => (
                    <li key={i} className="flex items-start gap-3 text-base text-slate-200">
                      <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0 mt-0.5" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── MODULES GRID ─── */}
      <section id="modules" className="py-20 px-5 sm:px-8 border-b border-slate-800/80 bg-[#0E121B]">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="text-sm font-semibold uppercase tracking-wider text-[#3B82F6]">
                System Modules
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-bold text-white">
                Six engines built for real interviews.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => handleProtectedNavigation('/dashboard', 'Candidate Workspace')}
              className="exec-btn-steel px-5 py-3 text-sm inline-flex items-center gap-2 self-start"
            >
              <span>Open Full Workspace</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PLATFORM_PILLARS.map((mod) => {
              const Icon = mod.icon;
              return (
                <button
                  key={mod.title}
                  type="button"
                  onClick={() => handleProtectedNavigation(mod.route, mod.title)}
                  className="exec-card p-7 text-left space-y-4 hover:border-[#3B82F6] transition-colors group"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-xl bg-[#1A2130] border border-slate-700 flex items-center justify-center text-[#3B82F6] group-hover:bg-[#3B82F6] group-hover:text-white transition-colors">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-mono font-semibold px-3 py-1 rounded-md bg-[#0E121B] text-slate-300 border border-slate-700">
                      {mod.metric}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white group-hover:text-[#60A5FA] transition-colors">
                    {mod.title}
                  </h3>
                  <p className="text-base text-slate-300 leading-relaxed">
                    {mod.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── AUTH-GATED QUICK AUDIT CHAMBER ─── */}
      <section id="audit" className="py-20 px-5 sm:px-8">
        <div className="max-w-4xl mx-auto exec-card p-8 sm:p-12 space-y-6 text-center">
          <h2 className="font-display text-3xl sm:text-5xl font-bold text-white">
            Run a 27-point audit on your resume now.
          </h2>
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto">
            Attach your PDF or DOCX file below. Unauthenticated visitors will be routed to Sign In first so your telemetry stays private.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <label className="exec-btn-steel px-6 py-3.5 text-base inline-flex items-center gap-3 cursor-pointer">
              <FileText className="w-5 h-5 text-[#60A5FA]" />
              <span>{file ? file.name : 'Choose PDF / DOCX File'}</span>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            <button
              type="button"
              disabled={uploading}
              onClick={handleAnalyzeSubmit}
              className="exec-btn-primary px-7 py-3.5 text-base inline-flex items-center gap-2"
            >
              <span>{uploading ? 'Analyzing...' : user ? 'Analyze Resume' : 'Sign In & Analyze'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="border-t border-slate-800 py-10 px-5 sm:px-8 bg-[#0E121B]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-400">
          <div className="flex items-center gap-2.5">
            <Zap className="w-4 h-4 text-[#3B82F6]" />
            <span className="font-semibold text-white">NexHire AI</span>
            <span>· Executive Technical Placement Engine</span>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <button type="button" onClick={() => handleProtectedNavigation('/resume-analyzer', 'Resume Analyzer')} className="hover:text-white">
              Resume Analyzer
            </button>
            <button type="button" onClick={() => handleProtectedNavigation('/project-defense', 'Project Viva')} className="hover:text-white">
              Project Viva
            </button>
            <button type="button" onClick={() => handleProtectedNavigation('/coding-interview', 'Coding Sandbox')} className="hover:text-white">
              Coding Sandbox
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
