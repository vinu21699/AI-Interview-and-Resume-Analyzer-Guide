import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import api from '../services/api';
import {
  Upload, CheckCircle2, ArrowRight,
  ShieldCheck, Check, ChevronDown, ChevronUp,
  RefreshCw, Target, Code2, Sparkles,
  Terminal, Layout, Lock, LogIn, LogOut,
  Activity, CheckCircle, FileCheck, Shield
} from 'lucide-react';

export default function LandingPage() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activePreviewTab, setActivePreviewTab] = useState('resume');
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const { user, logout } = useAuth();
  const { addToast } = useNotification();
  const navigate = useNavigate();

  // Strict gating: Unauthenticated visitors cannot access internal modules without logging in
  const handleProtectedNavigation = (path, featureName = 'This feature') => {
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
      addToast(`Attached "${selected.name}" successfully.`, 'success');
    }
  };

  const handleUploadAndAnalyze = async () => {
    if (!user) {
      addToast('Please sign in before submitting resumes for analysis.', 'warning');
      navigate('/login');
      return;
    }

    if (!file) {
      addToast('Please select a resume file (PDF or DOCX) to analyze.', 'error');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/resume/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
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
    const elem = document.getElementById(id);
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="workspace-tenebrism-bg min-h-screen text-[#F5EFE6] font-sans selection:bg-[#DCA95B]/30 selection:text-[#FFF8EE] relative overflow-x-hidden">
      
      {/* Skip to Content */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 z-50 px-4 py-2 btn-3d-gold text-xs"
      >
        Skip to main content
      </a>

      {/* Chiaroscuro Floating Header */}
      <header className="tenebrism-header sticky top-4 z-40 max-w-6xl mx-auto px-4 sm:px-6">
        <nav
          aria-label="Primary"
          className="tenebrism-card rounded-full px-5 sm:px-7 h-16 flex items-center justify-between border border-[#E6BE7A]/25"
        >
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-full bg-gradient-to-b from-[#FAE1B4] via-[#DCA95B] to-[#9E6B24] flex items-center justify-center text-[#160E06] shadow-[0_3px_0_#5E3B11,0_0_20px_rgba(220,169,91,0.35)] border border-[#FFF3D6]/70">
              <ShieldCheck className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-2xl font-bold tracking-wide tenebrism-title leading-none">
                NexHire
              </span>
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#C89B54]">
                Atelier
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-7 text-xs font-medium text-[#C5B8A8]">
            <button
              onClick={() => scrollToSection('features')}
              className="hover:text-[#FAE1B4] transition-colors"
            >
              Capabilities
            </button>
            <button
              onClick={() => handleProtectedNavigation('/resume-analyzer', 'Resume Review')}
              className="hover:text-[#FAE1B4] transition-colors flex items-center gap-1.5"
            >
              <span>Resume Audit</span>
              {!user && <Lock className="w-3 h-3 text-[#8A7E72]" />}
            </button>
            <button
              onClick={() => handleProtectedNavigation('/mock-interview', 'Technical Mock Interviews')}
              className="hover:text-[#FAE1B4] transition-colors flex items-center gap-1.5"
            >
              <span>Mock Interview</span>
              {!user && <Lock className="w-3 h-3 text-[#8A7E72]" />}
            </button>
            <button
              onClick={() => handleProtectedNavigation('/coding-interview', 'Coding Sandbox')}
              className="hover:text-[#FAE1B4] transition-colors flex items-center gap-1.5"
            >
              <span>Coding Sandbox</span>
              {!user && <Lock className="w-3 h-3 text-[#8A7E72]" />}
            </button>
            <button
              onClick={() => scrollToSection('faq')}
              className="hover:text-[#FAE1B4] transition-colors"
            >
              FAQ
            </button>
          </div>

          {/* 3D Rounded Auth Buttons */}
          <div className="flex items-center gap-2.5">
            {user ? (
              <div className="flex items-center gap-2.5">
                <Link
                  to="/dashboard"
                  className="btn-3d-gold px-5 py-2 text-xs flex items-center gap-1.5"
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span>Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  onClick={logout}
                  title="Sign out"
                  className="btn-3d-obsidian p-2 text-[#C5B8A8] hover:text-[#FFF8EE]"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  to="/login"
                  className="btn-3d-obsidian px-4 py-2 text-xs"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="btn-3d-gold px-5 py-2 text-xs flex items-center gap-1.5"
                >
                  <span>Begin Audit</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main id="main-content" className="tenebrism-main relative">
        
        {/* Dramatic Overhead Gallery Spotlight */}
        <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[960px] h-[520px] bg-[radial-gradient(ellipse_at_center,rgba(220,169,91,0.22)_0%,rgba(130,68,26,0.08)_42%,transparent_72%)] blur-2xl -z-0" />

        {/* HERO SECTION */}
        <section className="relative z-10 px-6 pt-16 sm:pt-24 pb-20 max-w-6xl mx-auto text-center">
          <div className="max-w-3xl mx-auto space-y-6">
            
            {/* Illuminated Gallery Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#120E0B] border border-[#E6BE7A]/30 text-xs font-mono text-[#EBD1A7] shadow-[0_6px_20px_rgba(0,0,0,0.85)]">
              <span className="w-2 h-2 rounded-full bg-[#DCA95B] shadow-[0_0_10px_#DCA95B]"></span>
              <span>Software Engineering Technical Preparation Studio</span>
            </div>

            {/* Chiaroscuro Editorial Headline */}
            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.06]">
              <span className="tenebrism-title block">Master technical interviews</span>
              <span className="text-[#B8AA99] italic font-medium block mt-1">
                out of the shadows.
              </span>
            </h1>

            {/* Refined Subheadline */}
            <p className="text-sm sm:text-base text-[#B8AA99] leading-relaxed max-w-2xl mx-auto">
              Step into the spotlight with complete preparation. Audit your resume against strict ATS criteria, rehearse coding challenges in an isolated sandbox, and defend every architectural decision before facing the hiring panel.
            </p>

            {/* 3D Rounded CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              {user ? (
                <>
                  <Link
                    to="/dashboard"
                    className="btn-3d-gold w-full sm:w-auto px-8 py-3.5 text-sm flex items-center justify-center gap-2"
                  >
                    <span>Enter Candidate Workspace</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => scrollToSection('audit')}
                    className="btn-3d-obsidian w-full sm:w-auto px-7 py-3.5 text-sm"
                  >
                    Audit Resume Now
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="btn-3d-gold w-full sm:w-auto px-8 py-3.5 text-sm flex items-center justify-center gap-2"
                  >
                    <span>Get Started Free</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/login"
                    className="btn-3d-obsidian w-full sm:w-auto px-7 py-3.5 text-sm"
                  >
                    Sign In to Account
                  </Link>
                </>
              )}
            </div>

            {/* Trust Assurances */}
            <div className="pt-4 flex flex-wrap items-center justify-center gap-6 text-xs text-[#9C8E7E] font-mono">
              <span className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#DCA95B]" />
                No credit card required
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#DCA95B]" />
                Encrypted candidate vault
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#DCA95B]" />
                Single-column ATS layouts
              </span>
            </div>

          </div>

          {/* TENEBRISM GALLERY SHOWCASE CHASSIS */}
          <div className="mt-16 max-w-5xl mx-auto tenebrism-card overflow-hidden text-left border border-[#E6BE7A]/25">
            
            {/* Chassis Top Bar */}
            <div className="px-5 py-4 border-b border-[#E6BE7A]/15 bg-[#090706] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#9E2323]"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-[#DCA95B]"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-[#688B58]"></span>
                <span className="text-xs font-mono text-[#9C8E7E] ml-2">nexhire.studio / gallery-preview</span>
              </div>

              {/* Rounded 3D Showcase Tabs */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {[
                  { id: 'resume', label: 'Resume & ATS', icon: FileCheck },
                  { id: 'interview', label: 'Technical Viva', icon: Terminal },
                  { id: 'coding', label: 'Coding Sandbox', icon: Code2 },
                  { id: 'readiness', label: 'Readiness Index', icon: Activity },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activePreviewTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActivePreviewTab(tab.id)}
                      className={`px-3.5 py-1.5 flex items-center gap-1.5 text-xs ${
                        isActive ? 'btn-3d-gold' : 'btn-3d-obsidian text-[#C5B8A8]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Illuminated Stage Interior */}
            <div className="p-6 sm:p-8 space-y-6">
              {activePreviewTab === 'resume' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="tenebrism-well p-5">
                      <span className="text-xs font-mono text-[#9C8E7E] block mb-1">ATS Parsability</span>
                      <div className="flex items-baseline gap-2">
                        <span className="font-display text-4xl font-bold text-[#FFF8EE]">94%</span>
                        <span className="text-xs text-[#DCA95B] font-medium">Verified</span>
                      </div>
                      <p className="text-xs text-[#9C8E7E] mt-2">Zero nested tables or obscured text layers detected.</p>
                    </div>

                    <div className="tenebrism-well p-5">
                      <span className="text-xs font-mono text-[#9C8E7E] block mb-1">Keywords Indexed</span>
                      <div className="flex items-baseline gap-2">
                        <span className="font-display text-4xl font-bold text-[#FFF8EE]">28 / 32</span>
                        <span className="text-xs text-[#EBD1A7] font-medium">Strong match</span>
                      </div>
                      <p className="text-xs text-[#9C8E7E] mt-2">Calibrated for backend and distributed systems roles.</p>
                    </div>

                    <div className="tenebrism-well p-5">
                      <span className="text-xs font-mono text-[#9C8E7E] block mb-1">Impact Metrics</span>
                      <div className="flex items-baseline gap-2">
                        <span className="font-display text-4xl font-bold text-[#FFF8EE]">8 Bullets</span>
                        <span className="text-xs text-[#CF6B5E] font-medium">2 need figures</span>
                      </div>
                      <p className="text-xs text-[#9C8E7E] mt-2">Quantify throughput and p99 latency impact.</p>
                    </div>
                  </div>

                  <div className="tenebrism-well p-5 space-y-3">
                    <h4 className="text-xs font-mono uppercase tracking-wider text-[#DCA95B]">
                      Chiaroscuro Audit Notes
                    </h4>
                    <div className="space-y-2.5 text-xs text-[#D6CBBF]">
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#DCA95B] shrink-0 mt-0.5" />
                        <span><strong>Clean single-column hierarchy:</strong> Experience timelines and headings parse accurately across enterprise ATS tools.</span>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#DCA95B] shrink-0 mt-0.5" />
                        <span><strong>Core stack spotlighted:</strong> Python, PostgreSQL, Redis, Docker, and FastAPI sit cleanly in the top fold.</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activePreviewTab === 'interview' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between text-xs font-mono text-[#9C8E7E] pb-2 border-b border-[#E6BE7A]/15">
                    <span>Session: Distributed Caching &amp; Consistency</span>
                    <span className="text-[#DCA95B]">Round 3 of 7</span>
                  </div>

                  <div className="tenebrism-well p-5 space-y-2">
                    <span className="text-[11px] font-mono text-[#DCA95B] uppercase tracking-wider block">
                      Examiner Inquiry
                    </span>
                    <p className="text-sm text-[#FFF8EE] leading-relaxed font-medium">
                      "Your resume cites a 40% reduction in database latency via Redis. How did you handle cache invalidation under concurrent writes and prevent thundering-herd stampedes?"
                    </p>
                  </div>

                  <div className="tenebrism-well p-5 space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-[#EBD1A7]">Evaluation Score</span>
                      <span className="text-[#DCA95B] font-bold">Depth: 92%</span>
                    </div>
                    <p className="text-xs text-[#B8AA99] leading-relaxed">
                      Clearly articulated single-flight mutex locking, jittered TTLs, and write-through fallback behavior under load spikes.
                    </p>
                  </div>
                </div>
              )}

              {activePreviewTab === 'coding' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-[#9C8E7E] pb-2 border-b border-[#E6BE7A]/15">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#DCA95B]/15 text-[#EBD1A7] border border-[#DCA95B]/30 text-[11px] font-mono">Medium</span>
                      <span className="text-[#FFF8EE] font-medium">LRU Cache Implementation</span>
                    </div>
                    <span className="font-mono text-[11px]">Python 3.11</span>
                  </div>

                  <div className="tenebrism-well p-4 font-mono text-xs text-[#D6CBBF] space-y-1">
                    <p className="text-[#786D62]"># O(1) lookup and eviction with OrderedDict</p>
                    <p><span className="text-[#DCA95B]">class</span> <span className="text-[#FFF8EE]">LRUCache</span>:</p>
                    <p className="pl-4"><span className="text-[#DCA95B]">def</span> <span className="text-[#EBD1A7]">__init__</span>(self, capacity: int):</p>
                    <p className="pl-8">self.capacity = capacity</p>
                    <p className="pl-8">self.cache = {'{}'}</p>
                    <p className="pl-4"><span className="text-[#DCA95B]">def</span> <span className="text-[#EBD1A7]">get</span>(self, key: int) -&gt; int:</p>
                    <p className="pl-8"><span className="text-[#DCA95B]">return</span> self.cache.get(key, -1)</p>
                  </div>

                  <div className="tenebrism-well flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-[#DCA95B]" />
                      <span className="text-[#FFF8EE] font-medium">18 / 18 unit tests passed</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[#9C8E7E] text-[11px]">38ms runtime</span>
                      <button
                        onClick={() => addToast('Executed 18/18 test cases in 38ms.', 'success')}
                        className="btn-3d-gold px-4 py-1.5 text-[11px]"
                      >
                        Re-run Tests
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activePreviewTab === 'readiness' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="tenebrism-well p-4 text-center">
                      <span className="text-[11px] font-mono text-[#9C8E7E] block mb-1">Overall Readiness</span>
                      <span className="font-display text-3xl font-bold text-[#FFF8EE]">88 / 100</span>
                      <span className="text-[11px] text-[#DCA95B] block mt-1">Interview Ready</span>
                    </div>
                    <div className="tenebrism-well p-4 text-center">
                      <span className="text-[11px] font-mono text-[#9C8E7E] block mb-1">DSA Coding</span>
                      <span className="font-display text-3xl font-bold text-[#FFF8EE]">85%</span>
                      <span className="text-[11px] text-[#9C8E7E] block mt-1">16 Solved</span>
                    </div>
                    <div className="tenebrism-well p-4 text-center">
                      <span className="text-[11px] font-mono text-[#9C8E7E] block mb-1">System Design</span>
                      <span className="font-display text-3xl font-bold text-[#FFF8EE]">90%</span>
                      <span className="text-[11px] text-[#9C8E7E] block mt-1">4 Vivas Passed</span>
                    </div>
                    <div className="tenebrism-well p-4 text-center">
                      <span className="text-[11px] font-mono text-[#9C8E7E] block mb-1">Resume Match</span>
                      <span className="font-display text-3xl font-bold text-[#FFF8EE]">94%</span>
                      <span className="text-[11px] text-[#9C8E7E] block mt-1">ATS Verified</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Chassis Footer */}
            <div className="px-6 py-3.5 border-t border-[#E6BE7A]/15 bg-[#090706] flex items-center justify-between text-xs text-[#9C8E7E]">
              <span className="font-mono">Live candidate environment preview</span>
              <button
                onClick={() => handleProtectedNavigation('/dashboard', 'Candidate Workspace')}
                className="btn-3d-obsidian px-4 py-1.5 text-xs flex items-center gap-1.5"
              >
                {!user && <Lock className="w-3 h-3 text-[#DCA95B]" />}
                <span>Open Workspace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        </section>

        {/* DRAMATIC STATS STRIP */}
        <section className="border-y border-[#E6BE7A]/15 bg-[#090706]/85 px-6 py-12 relative z-10">
          <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center sm:text-left">
            <div className="tenebrism-well p-5">
              <span className="text-xs font-mono text-[#9C8E7E] block mb-1">Engineering Scenarios</span>
              <span className="font-display text-4xl font-bold tenebrism-title">15,000+</span>
              <p className="text-xs text-[#8A7E72] mt-1">Algorithm &amp; design drills</p>
            </div>
            <div className="tenebrism-well p-5">
              <span className="text-xs font-mono text-[#9C8E7E] block mb-1">ATS Parsability</span>
              <span className="font-display text-4xl font-bold tenebrism-title">98.4%</span>
              <p className="text-xs text-[#8A7E72] mt-1">Clean single-column exports</p>
            </div>
            <div className="tenebrism-well p-5">
              <span className="text-xs font-mono text-[#9C8E7E] block mb-1">Viva Rounds</span>
              <span className="font-display text-4xl font-bold tenebrism-title">7 Stages</span>
              <p className="text-xs text-[#8A7E72] mt-1">Deep architectural defense</p>
            </div>
            <div className="tenebrism-well p-5">
              <span className="text-xs font-mono text-[#9C8E7E] block mb-1">Privacy Guarantee</span>
              <span className="font-display text-4xl font-bold text-[#DCA95B]">100% Private</span>
              <p className="text-xs text-[#8A7E72] mt-1">Authenticated vault only</p>
            </div>
          </div>
        </section>

        {/* CAPABILITIES BENTO GRID */}
        <section id="features" className="px-6 py-24 max-w-6xl mx-auto relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-mono uppercase tracking-[0.2em] text-[#DCA95B] block">
              The Atelier Suite
            </span>
            <h2 className="font-display text-4xl sm:text-5xl font-bold tenebrism-title">
              Six instruments crafted for technical mastery
            </h2>
            <p className="text-sm text-[#A6998A] leading-relaxed">
              Every module illuminates hidden weaknesses before an interviewer discovers them.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: FileCheck,
                title: 'ATS Resume Audit',
                desc: 'Inspect your resume across 27 structural and keyword checks to guarantee recruiter & ATS clarity.',
                path: '/resume-analyzer',
                cta: 'Audit Resume'
              },
              {
                icon: Terminal,
                title: 'Technical Mock Interviews',
                desc: 'Rehearse intense interview rounds with pushback on scaling, concurrency, and tradeoffs.',
                path: '/mock-interview',
                cta: 'Start Interview'
              },
              {
                icon: Code2,
                title: 'Isolated Coding Sandbox',
                desc: 'Write and execute real algorithmic solutions with immediate runtime and edge-case telemetry.',
                path: '/coding-interview',
                cta: 'Launch Sandbox'
              },
              {
                icon: Shield,
                title: '7-Round Project Viva',
                desc: 'Defend your architecture choices, database schemas, and caching strategies under deep scrutiny.',
                path: '/project-defense',
                cta: 'Enter Defense'
              },
              {
                icon: Target,
                title: 'Company-Targeted Prep',
                desc: 'Calibrate study plans to match specific engineering bars across FAANG and high-growth startups.',
                path: '/company-prep',
                cta: 'Select Target'
              },
              {
                icon: Layout,
                title: 'ATS Resume Studio',
                desc: 'Craft crisp, high-readability resumes tuned for modern applicant tracking parsers.',
                path: '/resume-builder',
                cta: 'Open Studio'
              }
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="tenebrism-card tenebrism-card-hover p-7 flex flex-col justify-between space-y-5 text-left">
                  <div className="space-y-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#1C1510] border border-[#E6BE7A]/30 flex items-center justify-center text-[#DCA95B] shadow-[inset_0_1px_0_rgba(255,240,206,0.2)]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#FFF8EE]">{item.title}</h3>
                    <p className="text-xs text-[#A6998A] leading-relaxed">{item.desc}</p>
                  </div>
                  <div>
                    <button
                      onClick={() => handleProtectedNavigation(item.path, item.title)}
                      className="btn-3d-obsidian px-4 py-2 text-xs inline-flex items-center gap-1.5"
                    >
                      {!user && <Lock className="w-3 h-3 text-[#DCA95B]" />}
                      <span>{item.cta}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* RESUME AUDIT CHAMBER (STRICTLY AUTHENTICATED) */}
        <section id="audit" className="px-6 py-20 max-w-4xl mx-auto relative z-10">
          <div className="tenebrism-card p-8 sm:p-12 space-y-6 border border-[#E6BE7A]/30">
            {user ? (
              <div className="space-y-6">
                <div className="text-center space-y-2 max-w-lg mx-auto">
                  <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1C1510] border border-[#E6BE7A]/30 text-xs font-mono text-[#EBD1A7]">
                    <Check className="w-3.5 h-3.5 text-[#DCA95B]" />
                    <span>Signed in as {user.name || user.email}</span>
                  </span>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold tenebrism-title">
                    Submit your resume into the spotlight
                  </h2>
                  <p className="text-xs sm:text-sm text-[#A6998A]">
                    Upload PDF or DOCX for instant 27-point ATS verification and claim risk evaluation.
                  </p>
                </div>

                <div className="tenebrism-well border-dashed border-[#E6BE7A]/35 hover:border-[#DCA95B] p-9 text-center transition-colors relative cursor-pointer">
                  <input
                    id="resume-file-input"
                    type="file"
                    accept=".pdf,.docx,.txt"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <div className="w-12 h-12 rounded-2xl bg-[#1C1510] border border-[#E6BE7A]/30 mx-auto flex items-center justify-center mb-3 text-[#DCA95B]">
                    <Upload className="w-5 h-5" />
                  </div>
                  {file ? (
                    <div className="space-y-1">
                      <p className="text-sm font-mono font-bold text-[#FFF8EE]">{file.name}</p>
                      <p className="text-xs text-[#9C8E7E]">{(file.size / 1024 / 1024).toFixed(2)} MB • Ready</p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <p className="text-sm text-[#FFF8EE] font-medium">
                        Drop your resume here, or <span className="text-[#DCA95B] underline font-semibold">browse files</span>
                      </p>
                      <p className="text-xs text-[#8A7E72]">PDF or DOCX up to 10MB</p>
                    </div>
                  )}
                </div>

                <button
                  onClick={handleUploadAndAnalyze}
                  disabled={loading}
                  className="btn-3d-gold w-full py-3.5 text-sm flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Evaluating Resume...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Run ATS &amp; Keyword Analysis</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="text-center space-y-6 max-w-lg mx-auto py-2">
                <div className="w-14 h-14 rounded-2xl bg-[#1C1510] border border-[#E6BE7A]/35 text-[#DCA95B] mx-auto flex items-center justify-center shadow-[0_0_25px_rgba(220,169,91,0.18)]">
                  <Lock className="w-6 h-6" />
                </div>

                <div className="space-y-2">
                  <h2 className="font-display text-3xl sm:text-4xl font-bold tenebrism-title">
                    Sign in to audit your resume
                  </h2>
                  <p className="text-xs sm:text-sm text-[#A6998A] leading-relaxed">
                    To protect candidate confidentiality and bind diagnostic reports to your personal profile, authenticate before uploading documents.
                  </p>
                </div>

                <div
                  onClick={() => {
                    addToast('Please sign in or create an account to upload resumes.', 'warning');
                    navigate('/login');
                  }}
                  className="tenebrism-well border-dashed border-[#E6BE7A]/30 hover:border-[#DCA95B] p-8 text-center transition-colors cursor-pointer space-y-1.5"
                >
                  <Lock className="w-5 h-5 text-[#DCA95B] mx-auto mb-1" />
                  <p className="text-sm text-[#FFF8EE] font-medium">Upload locked for unauthenticated visitors</p>
                  <p className="text-xs text-[#8A7E72]">Click to sign in or initialize a candidate account</p>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
                  <Link
                    to="/login"
                    className="btn-3d-gold w-full sm:w-auto px-7 py-3 text-xs flex items-center justify-center gap-2"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Sign In</span>
                  </Link>
                  <Link
                    to="/register"
                    className="btn-3d-obsidian w-full sm:w-auto px-6 py-3 text-xs flex items-center justify-center gap-2"
                  >
                    <span>Create Free Account</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* FAQ SECTION */}
        <section id="faq" className="px-6 py-20 max-w-3xl mx-auto relative z-10">
          <div className="text-center space-y-2 mb-12">
            <span className="text-xs font-mono uppercase tracking-[0.2em] text-[#DCA95B] block">Questions</span>
            <h2 className="font-display text-4xl font-bold tenebrism-title">Frequently asked questions</h2>
          </div>

          <div className="space-y-3 text-left">
            {[
              {
                q: 'Why is authentication required before uploading a resume?',
                a: 'Your uploaded resumes, extracted technical skills, and interview readiness metrics belong strictly to your encrypted candidate vault. Authentication prevents unauthorized access or guest leakage.'
              },
              {
                q: 'How does the 27-point ATS evaluation work?',
                a: 'Our engine evaluates text extractability, single-column structure, standard section headers, quantifiable impact metrics, action verbs, and role-specific keyword coverage.'
              },
              {
                q: 'What is Project Defense Viva?',
                a: 'Project Defense puts your own resume projects under 7 progressive rounds of architectural cross-examination—testing database selection, caching invalidation, and failure recovery.'
              },
              {
                q: 'Can I preview coding challenges right here?',
                a: 'Yes. Inside your authenticated workspace, the Coding Sandbox runs Python code directly and benchmarks algorithmic solutions against test cases.'
              }
            ].map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={idx} className="tenebrism-card p-5 space-y-2">
                  <button
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                    className="w-full flex items-center justify-between text-left text-xs sm:text-sm font-semibold text-[#FFF8EE]"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#DCA95B] shrink-0 ml-2" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#8A7E72] shrink-0 ml-2" />
                    )}
                  </button>
                  {isOpen && (
                    <p className="text-xs sm:text-sm text-[#A6998A] leading-relaxed pt-2.5 border-t border-[#E6BE7A]/15">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="px-6 py-20 max-w-4xl mx-auto text-center relative z-10">
          <div className="tenebrism-card p-10 sm:p-14 space-y-6 border border-[#E6BE7A]/30">
            <h2 className="font-display text-4xl sm:text-5xl font-bold tenebrism-title">
              Step into the interview spotlight
            </h2>
            <p className="text-xs sm:text-sm text-[#A6998A] max-w-xl mx-auto leading-relaxed">
              Eliminate unverified resume claims, strengthen weak algorithms, and face any technical panel with total composure.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              {user ? (
                <Link to="/dashboard" className="btn-3d-gold px-8 py-3.5 text-xs flex items-center gap-2">
                  <span>Open Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <>
                  <Link to="/register" className="btn-3d-gold px-8 py-3.5 text-xs flex items-center gap-2">
                    <span>Create Free Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link to="/login" className="btn-3d-obsidian px-7 py-3.5 text-xs">
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="border-t border-[#E6BE7A]/15 bg-[#050404] py-10 px-6 relative z-10">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-[#8A7E72]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-b from-[#FAE1B4] to-[#B27B2E] flex items-center justify-center text-[#160E06]">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="text-left">
              <p className="font-display text-lg font-bold text-[#FFF8EE]">NexHire Atelier</p>
              <p className="text-[11px] font-mono">Technical Interview &amp; Resume Verification Engine</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-mono">
            <button onClick={() => handleProtectedNavigation('/resume-analyzer', 'Resume Audit')} className="hover:text-[#DCA95B] transition-colors">Resume Audit</button>
            <button onClick={() => handleProtectedNavigation('/mock-interview', 'Mock Interview')} className="hover:text-[#DCA95B] transition-colors">Mock Interview</button>
            <button onClick={() => handleProtectedNavigation('/coding-interview', 'Coding Sandbox')} className="hover:text-[#DCA95B] transition-colors">Coding Sandbox</button>
            <button onClick={() => handleProtectedNavigation('/resume-builder', 'Resume Studio')} className="hover:text-[#DCA95B] transition-colors">Resume Studio</button>
          </div>

          <p className="text-[11px] font-mono">© 2026 NexHire. All rights reserved.</p>
        </div>
      </footer>

    </div>
  );
}
