import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import api from '../services/api';
import {
  Zap,
  ArrowRight,
  Check,
  X,
  FileText,
  Code2,
  Mic,
  Target,
  ShieldCheck,
  Sparkles,
  Upload,
  Star,
  Github,
  Twitter,
  Linkedin,
  Globe,
  BarChart3,
  Cpu,
  Terminal,
  LogOut,
} from 'lucide-react';

const MARQUEE_BRANDS = [
  'ACME',
  'GLOBEX',
  'INITECH',
  'SOYLENT',
  'VERIDIAN',
  'SOLARIS',
  'KINETIC',
  'HYPERION',
];

const FEATURE_CARDS = [
  {
    icon: FileText,
    title: '27-Point ATS Audit',
    desc: 'Every bullet, metric, section heading, and keyword cluster scored deterministically against real recruiter parsers.',
  },
  {
    icon: ShieldCheck,
    title: 'Claim Verification',
    desc: 'Extract claims directly from your uploaded PDF or DOCX and verify depth before interviewers press you.',
  },
  {
    icon: Mic,
    title: 'Adaptive Mock Stage',
    desc: 'Interactive technical and behavioral questioning tailored to your target software role with instant critique.',
  },
  {
    icon: Code2,
    title: 'Live Coding Sandbox',
    desc: 'Execute algorithmic challenges and SQL queries with real test-case evaluation wired directly to your readiness score.',
  },
  {
    icon: Target,
    title: '7-Round Project Viva',
    desc: 'Defend system architecture, database schema trade-offs, failure recovery, and scaling assumptions line by line.',
  },
  {
    icon: BarChart3,
    title: '7-Axis Weakness Radar',
    desc: 'Spot your lowest-scoring interview pillars at a glance and auto-generate focused 7-day remediation sprints.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Arjun Menon',
    role: 'Backend Engineer @ FinTech',
    quote:
      'Seeing every resume bullet ripped apart by the 27-point ATS checker fixed two silent parser traps I had missed for months.',
  },
  {
    name: 'Priya Nair',
    role: 'Full Stack Developer',
    quote:
      'The 7-round Project Viva grilled me on my Redis caching trade-offs the exact way my panel did two days later.',
  },
  {
    name: 'Daniel Park',
    role: 'Software Engineer',
    quote:
      'Zero fluff, zero fake score inflation. My placement index moved from 54 to 86 strictly as I cleared real coding and interview trials.',
  },
];

export default function LandingPage() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mockupMetric, setMockupMetric] = useState('readiness');

  const { user, logout } = useAuth();
  const { addToast } = useNotification();
  const navigate = useNavigate();

  const handleProtectedNavigation = (path, featureName = 'this feature') => {
    if (!user) {
      addToast(`Please sign in or create an account to access ${featureName}.`, 'warning');
      navigate('/login', { state: { from: { pathname: path } } });
      return;
    }
    navigate(path);
  };

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (selected) {
      if (selected.size > 10 * 1024 * 1024) {
        addToast('Resume file exceeds maximum limit of 10MB.', 'error');
        return;
      }
      setFile(selected);
      addToast(`Attached "${selected.name}".`, 'success');
    }
  };

  const handleUploadAndAnalyze = async () => {
    if (!user) {
      addToast('Sign in required before running a live resume audit.', 'warning');
      navigate('/login', { state: { from: { pathname: '/resume-analyzer' } } });
      return;
    }

    if (!file) {
      addToast('Select a PDF or DOCX resume file first.', 'error');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/resume/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      addToast('Resume analyzed successfully.', 'success');
      navigate(`/dashboard?analysis_id=${res.data.id || ''}`);
    } catch (err) {
      addToast('Failed to analyze resume. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const revenueBars =
    mockupMetric === 'readiness'
      ? [64, 72, 78, 84, 91, 95]
      : mockupMetric === 'dsa'
      ? [50, 68, 75, 88, 92, 100]
      : [58, 65, 70, 76, 82, 89];

  return (
    <div className="min-h-screen bg-[#ffe17c] text-black font-sans selection:bg-[#171e19] selection:text-[#ffe17c] overflow-x-hidden">
      {/* ─── 1. FIXED NAVIGATION BAR (h-20, #ffe17c, border-b-2 border-black) ─── */}
      <header className="fixed top-0 left-0 right-0 z-50 h-20 bg-[#ffe17c] border-b-2 border-black">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Left: 10x10 Black Square Icon w/ #ffe17c Bolt */}
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 bg-black border-2 border-black rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-[#ffe17c] fill-[#ffe17c]" />
            </div>
            <span className="font-display text-2xl font-extrabold tracking-tighter text-black">
              NexHire AI
            </span>
          </Link>

          {/* Center: Bold Satoshi Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-bold text-black">
            <button
              type="button"
              onClick={() => scrollToSection('problem-solution')}
              className="hover:underline decoration-2 underline-offset-4"
            >
              Why NexHire
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="hover:underline decoration-2 underline-offset-4"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="hover:underline decoration-2 underline-offset-4"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('personas')}
              className="hover:underline decoration-2 underline-offset-4"
            >
              Personas
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('testimonials')}
              className="hover:underline decoration-2 underline-offset-4"
            >
              Reviews
            </button>
          </nav>

          {/* Right: Start Free Trial Push Button */}
          <div className="flex items-center gap-2.5 shrink-0">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => navigate(user?.is_admin ? '/admin' : '/dashboard')}
                  className="nb-btn-black-sm px-4 sm:px-5 py-2.5 text-xs sm:text-sm inline-flex items-center gap-2"
                >
                  <span>Open Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="nb-btn-white p-2.5"
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden sm:inline-flex nb-btn-white px-4 py-2 text-xs sm:text-sm"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="nb-btn-black-sm px-4 sm:px-5 py-2.5 text-xs sm:text-sm inline-flex items-center gap-1.5"
                >
                  <span>Start Free Trial</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ─── 2. HERO SECTION (Yellow #ffe17c + 32x32 Dot Pattern) ─── */}
      <section className="nb-dot-yellow pt-28 pb-20 border-b-2 border-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border-2 border-black text-xs font-bold shadow-[4px_4px_0px_0px_#000000]">
              <Sparkles className="w-3.5 h-3.5 text-black" />
              <span>NEW: AI Content Assistant 2.0</span>
            </div>

            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-extrabold tracking-tighter text-black leading-[0.95]">
              Crush Every <span className="nb-text-outline">Technical</span> Interview.
            </h1>

            <p className="text-base sm:text-lg font-medium text-black/85 max-w-xl leading-relaxed">
              Audit your resume against 27 recruiter checks, rehearse live DSA &amp; SQL challenges, and pass 7-round architectural project vivas with verified placement telemetry.
            </p>

            {/* Primary Black Button (8px shadow) + Secondary White Button (4px shadow) */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() =>
                  user
                    ? navigate('/dashboard')
                    : navigate('/register')
                }
                className="nb-btn-black px-7 py-4 text-sm sm:text-base inline-flex items-center gap-2.5"
              >
                <span>{user ? 'Enter Workspace' : 'Start Free Trial'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() =>
                  handleProtectedNavigation('/resume-analyzer', 'Resume ATS Analyzer')
                }
                className="nb-btn-white px-6 py-4 text-sm sm:text-base inline-flex items-center gap-2"
              >
                <Upload className="w-4 h-4" />
                <span>Audit Resume</span>
              </button>
            </div>

            {/* Inline Quick Resume Drop Trigger (Auth Gated) */}
            <div className="nb-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 max-w-xl">
              <label className="flex items-center gap-3 cursor-pointer min-w-0">
                <div className="w-10 h-10 bg-[#b7c6c2] border-2 border-black rounded-lg flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5 text-black" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-black truncate">
                    {file ? file.name : 'Attach PDF / DOCX for instant audit'}
                  </p>
                  <p className="text-[11px] font-mono text-black/70">
                    {user ? 'Authenticated vault ready' : 'Sign in required before submission'}
                  </p>
                </div>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                disabled={loading}
                onClick={handleUploadAndAnalyze}
                className="nb-btn-yellow px-4 py-2 text-xs shrink-0"
              >
                {loading ? 'Auditing...' : user ? 'Run 27-Pt Audit' : 'Sign In to Audit'}
              </button>
            </div>
          </div>

          {/* Right Column: Browser Mockup Dashboard (12px Hard Shadow) */}
          <div className="lg:col-span-6">
            <div className="nb-browser-mockup overflow-hidden">
              {/* Top Black Window Bar */}
              <div className="bg-black px-4 py-3 flex items-center justify-between border-b-2 border-black">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#ff5f57] inline-block" />
                  <span className="w-3 h-3 rounded-full bg-[#febc2e] inline-block" />
                  <span className="w-3 h-3 rounded-full bg-[#28c840] inline-block" />
                </div>
                <div className="px-3 py-0.5 bg-[#272727] rounded-md text-[11px] font-mono text-[#b7c6c2]">
                  app.nexhire.ai/dashboard
                </div>
                <div className="w-10" />
              </div>

              {/* Mockup Interior Content Grid */}
              <div className="p-5 sm:p-6 space-y-4 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-mono uppercase font-bold text-black/60">
                      Placement Index Telemetry
                    </span>
                    <h2 className="font-display text-2xl font-extrabold text-black">
                      Candidate Readiness: 86 / 100
                    </h2>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {[
                      { id: 'readiness', label: 'ATS' },
                      { id: 'dsa', label: 'DSA' },
                      { id: 'viva', label: 'Viva' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setMockupMetric(tab.id)}
                        className={`px-3 py-1.5 text-xs border-2 border-black rounded-lg font-bold transition-transform ${
                          mockupMetric === tab.id
                            ? 'bg-[#ffe17c] text-black'
                            : 'bg-white text-black hover:bg-[#b7c6c2]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sage & Charcoal Accent Panels */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-[#b7c6c2] border-2 border-black rounded-xl p-4 space-y-2 shadow-[4px_4px_0px_0px_#000000]">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono uppercase font-bold text-black">
                        ATS Resume Score
                      </span>
                      <span className="px-2 py-0.5 bg-white border-2 border-black rounded-md text-[10px] font-mono font-bold">
                        GRADE A
                      </span>
                    </div>
                    <div className="font-display text-4xl font-extrabold text-black">91%</div>
                    <p className="text-xs font-medium text-black/80">
                      25 / 27 structural checks verified across formatting &amp; impact bullets.
                    </p>
                  </div>

                  <div className="bg-[#171e19] text-white border-2 border-black rounded-xl p-4 space-y-2 shadow-[4px_4px_0px_0px_#000000]">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono uppercase font-bold text-[#b7c6c2]">
                        Project Defense
                      </span>
                      <span className="px-2 py-0.5 bg-[#ffe17c] text-black border-2 border-black rounded-md text-[10px] font-mono font-bold">
                        LIVE
                      </span>
                    </div>
                    <div className="font-display text-4xl font-extrabold text-[#ffe17c]">
                      7 / 7
                    </div>
                    <p className="text-xs font-medium text-[#b7c6c2]">
                      Architecture &amp; SQL scaling claims stress-tested without scripted fluff.
                    </p>
                  </div>
                </div>

                {/* Flat Geometric Progression Bar Chart (Zero Gradients) */}
                <div className="bg-[#ffe17c] border-2 border-black rounded-xl p-4 space-y-3 shadow-[4px_4px_0px_0px_#000000]">
                  <div className="flex items-center justify-between text-xs font-bold text-black">
                    <span>Weekly Cohort Progression</span>
                    <span className="font-mono uppercase">{mockupMetric} velocity</span>
                  </div>
                  <div className="grid grid-cols-6 gap-2.5 items-end h-28 pt-2">
                    {revenueBars.map((val, idx) => (
                      <div key={idx} className="flex flex-col items-center gap-1.5 h-full justify-end">
                        <div
                          className={`w-full border-2 border-black rounded-t-md transition-all duration-300 ${
                            idx % 2 === 0 ? 'bg-[#171e19]' : 'bg-white'
                          }`}
                          style={{ height: `${val}%` }}
                        />
                        <span className="font-mono text-[10px] font-bold text-black">
                          W{idx + 1}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 3. SOCIAL PROOF MARQUEE (#171e19 Charcoal Bar) ─── */}
      <section className="bg-[#171e19] border-b-2 border-black py-5 overflow-hidden">
        <div className="nb-marquee-track items-center gap-14 whitespace-nowrap">
          {[...MARQUEE_BRANDS, ...MARQUEE_BRANDS, ...MARQUEE_BRANDS].map((brand, idx) => (
            <div key={idx} className="flex items-center gap-14 px-2">
              <span className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#b7c6c2] opacity-50">
                {brand}
              </span>
              <span className="w-2.5 h-2.5 bg-[#ffe17c] border border-black inline-block opacity-50" />
            </div>
          ))}
        </div>
      </section>

      {/* ─── 4. PROBLEM VS SOLUTION (White Background) ─── */}
      <section id="problem-solution" className="bg-white py-20 border-b-2 border-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="max-w-2xl space-y-3">
            <span className="inline-block px-3.5 py-1 bg-[#b7c6c2] border-2 border-black rounded-full text-xs font-bold uppercase tracking-wider">
              The Hiring Gap
            </span>
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tighter text-black">
              Stop guessing why recruiters ghost strong engineers.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Card A: Problem (#f4f4f5, 2px dashed gray border, 70% opacity) */}
            <div className="bg-[#f4f4f5] border-2 border-dashed border-zinc-400 opacity-70 rounded-3xl p-8 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-3xl font-extrabold text-black">
                  Generic Prep Tools
                </h3>
                <span className="px-3 py-1 bg-white border-2 border-zinc-400 rounded-full text-xs font-mono font-bold">
                  THE OLD WAY
                </span>
              </div>
              <ul className="space-y-4">
                {[
                  'Inflated dummy ATS percentages disconnected from real resume parsing',
                  'Surface-level trivia questions that ignore the stack on your resume',
                  'Zero live code or SQL evaluation feeding into readiness telemetry',
                  'No defense drills when panels ask how your project actually scales',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm sm:text-base font-bold text-black">
                    <span className="w-6 h-6 mt-0.5 bg-white border-2 border-black rounded-md flex items-center justify-center shrink-0">
                      <X className="w-4 h-4 text-black" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Card B: Solution (#ffe17c, 2px solid black border, 8px hard shadow) */}
            <div className="bg-[#ffe17c] border-2 border-black rounded-3xl p-8 space-y-6 shadow-[8px_8px_0px_0px_#000000]">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-3xl font-extrabold text-black">
                  NexHire Engine
                </h3>
                <span className="px-3 py-1 bg-black text-[#ffe17c] border-2 border-black rounded-full text-xs font-mono font-bold">
                  THE NEO-BRUTAL EDGE
                </span>
              </div>
              <ul className="space-y-4">
                {[
                  'Strict 27-point structural ATS parser calibrated to your uploaded PDF/DOCX',
                  'Targeted resume claim verification probing exact bullet points & metrics',
                  'Integrated Python / JS / SQL coding sandbox updating live Placement Index',
                  '7-round architectural Project Viva + custom 7-day remedial drill plans',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm sm:text-base font-bold text-black">
                    <span className="w-6 h-6 mt-0.5 bg-black border-2 border-black rounded-md flex items-center justify-center shrink-0">
                      <Check className="w-4 h-4 text-[#ffe17c]" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 5. FEATURE GRID (#ffe17c Yellow w/ Dot Pattern, border-y-2 border-black) ─── */}
      <section id="features" className="nb-dot-yellow py-20 border-b-2 border-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-block px-3.5 py-1 bg-white border-2 border-black rounded-full text-xs font-bold uppercase tracking-wider shadow-[3px_3px_0px_0px_#000000]">
                Full Diagnostic Suite
              </span>
              <h2 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tighter text-black">
                Built like an engineering gauntlet.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => handleProtectedNavigation('/dashboard', 'Candidate Workspace')}
              className="nb-btn-white px-5 py-3 text-sm inline-flex items-center gap-2 self-start"
            >
              <span>Explore All Modules</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURE_CARDS.map((card, i) => {
              const Icon = card.icon;
              return (
                <div
                  key={i}
                  className="group nb-card p-7 space-y-5 transition-transform duration-200 hover:-translate-y-1"
                >
                  <div className="w-16 h-16 bg-[#b7c6c2] group-hover:bg-[#ffe17c] border-2 border-black rounded-xl flex items-center justify-center transition-colors">
                    <Icon className="w-7 h-7 text-black" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-display text-2xl font-extrabold text-black">
                      {card.title}
                    </h3>
                    <p className="text-sm font-medium text-black/80 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── 6. HOW IT WORKS (#171e19 Dark Mode Horizontal Flow) ─── */}
      <section id="how-it-works" className="bg-[#171e19] text-white py-20 border-b-2 border-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-14">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="inline-block px-3.5 py-1 bg-[#272727] text-[#ffe17c] border-2 border-[#ffe17c] rounded-full text-xs font-mono font-bold uppercase tracking-wider">
              3-Stage Calibration
            </span>
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tighter text-white">
              From raw PDF to interview-ready in three passes.
            </h2>
          </div>

          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-10 items-start">
            {/* Horizontal connecting line behind circles on md+ */}
            <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-1 bg-[#272727] z-0" />

            {[
              {
                num: '01',
                title: 'Upload & Parse',
                desc: 'Submit your PDF/DOCX resume for instant 27-point ATS verification and skill extraction.',
                ringClass: 'border-[#b7c6c2] text-[#b7c6c2]',
              },
              {
                num: '02',
                title: 'Simulate & Code',
                desc: 'Take adaptive AI mock interviews, solve DSA/SQL sandbox problems, and defend projects.',
                ringClass: 'border-[#ffe17c] text-[#ffe17c]',
              },
              {
                num: '03',
                title: 'Close Deficits',
                desc: 'Inspect your 7-axis Weakness Radar and execute tailored 7-day improvement sprints.',
                ringClass: 'border-white text-white',
              },
            ].map((step) => (
              <div key={step.num} className="relative z-10 flex flex-col items-center text-center space-y-5">
                <div
                  className={`w-24 h-24 rounded-full bg-[#171e19] border-4 ${step.ringClass} flex items-center justify-center font-display text-3xl font-extrabold`}
                >
                  {step.num}
                </div>
                <div className="space-y-2 max-w-xs">
                  <h3 className="font-display text-2xl font-extrabold text-white">
                    {step.title}
                  </h3>
                  <p className="text-sm font-medium text-[#b7c6c2] leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 7. USE CASE PERSONAS (White Background, 3 Bento Cards) ─── */}
      <section id="personas" className="bg-white py-20 border-b-2 border-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="max-w-2xl space-y-3">
            <span className="inline-block px-3.5 py-1 bg-[#ffe17c] border-2 border-black rounded-full text-xs font-bold uppercase tracking-wider">
              Who Uses NexHire
            </span>
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tighter text-black">
              Built for every stage of technical recruiting.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Card 1: Sage (#b7c6c2) */}
            <div className="bg-[#b7c6c2] border-2 border-black rounded-2xl p-7 shadow-[4px_4px_0px_0px_#000000] space-y-5 flex flex-col justify-between">
              <div className="space-y-4">
                <span className="inline-block px-3.5 py-1 bg-white text-black border-2 border-black rounded-full text-xs font-bold">
                  New Grads &amp; Interns
                </span>
                <h3 className="font-display text-2xl font-extrabold text-black">
                  Pass initial ATS filters on day one.
                </h3>
                <p className="text-sm font-medium text-black/85 leading-relaxed">
                  Catch formatting bugs, missing quantitative bullets, and weak project explanations before sending out 50 applications.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleProtectedNavigation('/resume-analyzer', 'Resume Analyzer')}
                className="nb-btn-white px-4 py-2.5 text-xs inline-flex items-center justify-between w-full"
              >
                <span>Run Resume Check</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Card 2: Yellow (#ffe17c) with 8px hard shadow */}
            <div className="bg-[#ffe17c] border-2 border-black rounded-2xl p-7 shadow-[8px_8px_0px_0px_#000000] space-y-5 flex flex-col justify-between">
              <div className="space-y-4">
                <span className="inline-block px-3.5 py-1 bg-white text-black border-2 border-black rounded-full text-xs font-bold">
                  Software Engineers
                </span>
                <h3 className="font-display text-2xl font-extrabold text-black">
                  Stress-test system &amp; coding readiness.
                </h3>
                <p className="text-sm font-medium text-black/85 leading-relaxed">
                  Unify DSA speed, SQL joins, mock interviews, and company-specific tracks into one real-time Readiness Index.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleProtectedNavigation('/coding-interview', 'Coding Sandbox')}
                className="nb-btn-black-sm px-4 py-2.5 text-xs inline-flex items-center justify-between w-full"
              >
                <span>Open Coding Sandbox</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Card 3: Dark Gray (#272727) with white text */}
            <div className="bg-[#272727] text-white border-2 border-black rounded-2xl p-7 shadow-[4px_4px_0px_0px_#000000] space-y-5 flex flex-col justify-between">
              <div className="space-y-4">
                <span className="inline-block px-3.5 py-1 bg-white text-black border-2 border-black rounded-full text-xs font-bold">
                  System Architects &amp; Leads
                </span>
                <h3 className="font-display text-2xl font-extrabold text-white">
                  Defend real architecture claims under fire.
                </h3>
                <p className="text-sm font-medium text-[#b7c6c2] leading-relaxed">
                  Practice handling tough deep-dive follow-ups on bottlenecks, schema choices, and measurable latency metrics.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleProtectedNavigation('/project-defense', 'Project Defense Viva')}
                className="nb-btn-yellow px-4 py-2.5 text-xs inline-flex items-center justify-between w-full"
              >
                <span>Start Project Viva</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 8. TESTIMONIALS (Sage #b7c6c2 Background, Asymmetric Rounding) ─── */}
      <section id="testimonials" className="bg-[#b7c6c2] py-20 border-b-2 border-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="inline-block px-3.5 py-1 bg-white border-2 border-black rounded-full text-xs font-bold uppercase tracking-wider">
              Candidate Reports
            </span>
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tighter text-black">
              Verified results from engineers in the field.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, idx) => (
              <div key={idx} className="nb-testimonial-card p-7 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, starIdx) => (
                      <Star
                        key={starIdx}
                        className="w-5 h-5 text-[#ffbc2e] fill-[#ffbc2e] stroke-black stroke-[1.5]"
                      />
                    ))}
                  </div>
                  <p className="text-sm sm:text-base font-medium text-black leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <div className="pt-4 border-t-2 border-black">
                  <p className="font-display text-lg font-extrabold text-black">{t.name}</p>
                  <p className="text-xs font-mono font-bold text-black/70">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 9. FINAL CTA (#ffe17c Yellow w/ Dot Pattern) & FOOTER (#171e19) ─── */}
      <section className="nb-dot-yellow py-24 border-b-2 border-black">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-7">
          <span className="inline-block px-4 py-1.5 bg-white border-2 border-black rounded-full text-xs font-bold uppercase tracking-wider shadow-[4px_4px_0px_0px_#000000]">
            Ready When You Are
          </span>
          <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tighter text-black leading-[0.95]">
            Stop leaving offers to guesswork.
          </h2>
          <p className="text-base sm:text-lg font-medium text-black/85 max-w-2xl mx-auto">
            Create your candidate vault in 15 seconds, upload your resume, and get calibrated scores grounded strictly in your actual work.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              to={user ? '/dashboard' : '/register'}
              className="nb-btn-black px-8 py-4 text-base inline-flex items-center gap-2.5"
            >
              <span>{user ? 'Open My Dashboard' : 'Start Free Trial'}</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/login"
              className="nb-btn-white px-7 py-4 text-base inline-flex items-center gap-2"
            >
              <span>Candidate Sign In</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 4-Column Charcoal Footer (#171e19) */}
      <footer className="bg-[#171e19] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Col 1: Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#ffe17c] border-2 border-black rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-black fill-black" />
              </div>
              <span className="font-display text-2xl font-extrabold tracking-tighter text-white">
                NexHire AI
              </span>
            </div>
            <p className="text-sm text-[#b7c6c2] leading-relaxed">
              Calibrated resume audits, live sandbox assessments, and architectural defense prep with zero score inflation.
            </p>
          </div>

          {/* Col 2: Core Modules */}
          <div className="space-y-3">
            <h4 className="font-display text-lg font-extrabold text-[#ffe17c]">Modules</h4>
            <ul className="space-y-2 text-sm text-[#b7c6c2]">
              <li>
                <button type="button" onClick={() => handleProtectedNavigation('/resume-analyzer', 'Resume Analyzer')} className="hover:text-[#ffe17c]">
                  Resume ATS Audit
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleProtectedNavigation('/coding-interview', 'Coding Sandbox')} className="hover:text-[#ffe17c]">
                  Coding &amp; SQL Sandbox
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleProtectedNavigation('/mock-interview', 'Mock Interview')} className="hover:text-[#ffe17c]">
                  Mock Interview Stage
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleProtectedNavigation('/project-defense', 'Project Defense')} className="hover:text-[#ffe17c]">
                  Project Defense Viva
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Telemetry */}
          <div className="space-y-3">
            <h4 className="font-display text-lg font-extrabold text-[#ffe17c]">Telemetry</h4>
            <ul className="space-y-2 text-sm text-[#b7c6c2]">
              <li>
                <button type="button" onClick={() => handleProtectedNavigation('/dashboard', 'Dashboard')} className="hover:text-[#ffe17c]">
                  Placement Index
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleProtectedNavigation('/analytics', 'Career Analytics')} className="hover:text-[#ffe17c]">
                  Career Analytics
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleProtectedNavigation('/job-match', 'Job Match')} className="hover:text-[#ffe17c]">
                  Role Matching
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleProtectedNavigation('/career-roadmap', 'Career Roadmap')} className="hover:text-[#ffe17c]">
                  Career Roadmap
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Social Squares */}
          <div className="space-y-4">
            <h4 className="font-display text-lg font-extrabold text-[#ffe17c]">Connect</h4>
            <p className="text-xs font-mono text-[#b7c6c2]">
              FastAPI + React + Google Gemini 2.5
            </p>
            <div className="flex items-center gap-3">
              {[
                { icon: Github, label: 'GitHub', href: '#features' },
                { icon: Twitter, label: 'Twitter', href: '#features' },
                { icon: Linkedin, label: 'LinkedIn', href: '#features' },
                { icon: Globe, label: 'Portal', href: '#features' },
              ].map((soc) => {
                const Icon = soc.icon;
                return (
                  <a
                    key={soc.label}
                    href={soc.href}
                    aria-label={soc.label}
                    className="w-10 h-10 bg-[#272727] border-2 border-zinc-400 rounded-lg flex items-center justify-center text-white hover:bg-[#ffe17c] hover:text-black hover:border-black transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-12 pt-6 border-t-2 border-[#272727] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-[#b7c6c2]">
          <span>&copy; {new Date().getFullYear()} NexHire AI Placement Engine.</span>
          <span>Neo-Brutalist SaaS Edition · Strict 2px Geometry</span>
        </div>
      </footer>
    </div>
  );
}
