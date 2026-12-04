import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Plus, ArrowRight, Upload, Sparkles } from 'lucide-react';
import api from '../services/api';

const SCENARIOS = [
  {
    time: '08:30 am',
    text: 'Before your morning espresso — check 27 ATS rules calmly.',
    hoverClass: 'group-hover:text-[#d97770]',
    route: '/resume-analyzer',
  },
  {
    time: '11:15 am',
    text: 'Test your own resume bullet claims without the panic.',
    hoverClass: 'group-hover:text-[#5c7f67]',
    route: '/resume-claim-verification',
  },
  {
    time: '02:40 pm',
    text: 'Warm up with one clean DSA or SQL query in peace.',
    hoverClass: 'group-hover:text-[#7c6da8]',
    route: '/coding-interview',
  },
  {
    time: '05:10 pm',
    text: 'Walk through seven quiet rounds of project defense.',
    hoverClass: 'group-hover:text-[#d97770]',
    route: '/project-defense',
  },
  {
    time: '08:00 pm',
    text: 'Review your 7-day drill and close the laptop on time.',
    hoverClass: 'group-hover:text-[#5c7f67]',
    route: '/dashboard',
  },
];

const DIARY_NOTES = [
  {
    rotate: '-rotate-1',
    note: 'Every other site threw loud red warnings and made-up scores at me. Having all 27 ATS checks tied straight to my uploaded PDF actually let me breathe before applying.',
    author: 'ananya, backend eng',
  },
  {
    rotate: 'rotate-1',
    note: 'I practiced my Redis caching architecture calmly across all seven viva rounds in my living room. By the real final loop, nothing surprised me.',
    author: 'rohan, full stack dev',
  },
  {
    rotate: 'rotate-1',
    note: 'The 7-axis radar showed that my communication and Python were solid, and only my SQL indexing needed work. Five quiet days on the drill closed the gap.',
    author: 'meera, data engineer',
  },
  {
    rotate: '-rotate-1',
    note: 'No noisy gamification, just real numbers from the code I ran and the resume I uploaded. It made interview season feel human again.',
    author: 'karthik, software dev',
  },
];

const FAQS = [
  {
    q: 'Are the dashboard metrics really traced to my own resume?',
    a: 'Yes. New accounts begin without fabricated benchmarks. As soon as you upload a PDF or DOCX, your ATS percentage, 27-point structural tally, extracted skills, and pillar scores compute directly from that file.',
  },
  {
    q: 'How does the seven-round project defense help before interviews?',
    a: 'Instead of asking generic flashcards, the viva reads your actual stack claims and walks you through seven structured deep-dive rounds covering schema trade-offs, bottlenecks, and failure recovery.',
  },
  {
    q: 'What does the Placement Index combine?',
    a: 'Your Placement Index weights Resume ATS (15%), DSA Coding (20%), SQL Queries (15%), Technical Mock Interview (20%), Project Defense (15%), and Communication Clarity (15%).',
  },
  {
    q: 'Can I save a 7-day drill plan for my weakest area?',
    a: 'Yes. Select any dimension in your 7-Axis Radar on the dashboard to inspect subtopics and generate a tailored seven-day practice plan with checkable daily sessions.',
  },
];

export default function LandingPage() {
  const { user, logout } = useAuth();
  const { addToast } = useNotification();
  const navigate = useNavigate();

  const [openFaq, setOpenFaq] = useState(0);
  const [waitlistEmail, setWaitlistEmail] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleProtectedNavigation = (path, featureName = 'this studio') => {
    if (!user) {
      addToast(`Sign in softly to open ${featureName}.`, 'warning');
      navigate('/login', { state: { from: { pathname: path } } });
      return;
    }
    navigate(path);
  };

  // Slow 0.8s reveal-on-scroll scoped respectfully
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    document.documentElement.classList.add('soft-reveal-ready');
    const items = document.querySelectorAll('.soft-reveal');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    items.forEach((el) => io.observe(el));

    return () => {
      io.disconnect();
      document.documentElement.classList.remove('soft-reveal-ready');
    };
  }, []);

  const handleQuickFileChange = async (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (!user) {
      addToast('Sign in first before analyzing a resume.', 'warning');
      navigate('/login');
      return;
    }
    setUploading(true);
    const formData = new FormData();
    formData.append('file', selected);
    try {
      const res = await api.post('/resume/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      addToast('Resume analyzed gently.', 'success');
      navigate(`/dashboard?analysis_id=${res.data.id || ''}`);
    } catch {
      addToast('Resume upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleWaitlistSubmit = (e) => {
    e.preventDefault();
    if (user) {
      navigate('/dashboard');
      return;
    }
    if (!waitlistEmail.trim()) {
      navigate('/register');
      return;
    }
    navigate(`/register?email=${encodeURIComponent(waitlistEmail.trim())}`);
  };

  return (
    <div className="min-h-screen bg-[#FDFCF8] text-[#292524] font-sans antialiased overflow-x-clip relative">
      {/* Global Analog Grain Overlay */}
      <div className="softly-grain-overlay" aria-hidden="true" />

      {/* ─── FLOATING PILL NAVIGATION (70% white, 20px backdrop-blur, coral logo w/ white dot, stone pill CTA) ─── */}
      <div className="fixed top-4 inset-x-0 z-40 px-4">
        <header
          className="w-[calc(100%-32px)] sm:w-full max-w-5xl mx-auto h-14 px-4 sm:px-6 rounded-full border border-stone-200/70 shadow-soft flex items-center justify-between gap-4"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.70)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
          }}
        >
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <span className="w-7 h-7 rounded-full bg-[#FFB7B2] flex items-center justify-center">
              <span className="w-2 h-2 rounded-full bg-white" />
            </span>
            <span className="font-sans text-[15px] font-medium tracking-tight text-[#292524]">
              nexhire
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-[14px] font-medium text-[#78716C]">
            <a href="#moments" className="hover:text-[#292524] transition-colors">
              Moments
            </a>
            <a href="#preview" className="hover:text-[#292524] transition-colors">
              Preview
            </a>
            <a href="#notes" className="hover:text-[#292524] transition-colors">
              Notes
            </a>
            <a href="#faq" className="hover:text-[#292524] transition-colors">
              Questions
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={logout}
                  className="text-[13px] font-medium text-[#78716C] hover:text-[#292524] px-2 transition-colors"
                >
                  Sign out
                </button>
                <button
                  type="button"
                  onClick={() => navigate(user?.is_admin ? '/admin' : '/dashboard')}
                  className="soft-pill-dark px-4 py-2 text-[13px]"
                >
                  Open studio
                </button>
              </>
            ) : (
              <Link to="/login" className="soft-pill-dark px-5 py-2 text-[13px]">
                Enter studio
              </Link>
            )}
          </div>
        </header>
      </div>

      {/* ─── 1. HERO SECTION (Center-aligned, floating blurred blobs, 72px Outfit + Reenie Beanie word) ─── */}
      <section className="relative pt-36 pb-20 sm:pt-44 sm:pb-28 px-5 overflow-hidden">
        {/* Two Large Blurred Background Blobs at 60% opacity floating calmly */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 left-1/4 -translate-x-1/2 w-[380px] sm:w-[540px] h-[380px] sm:h-[540px] rounded-full bg-[#FFE4E1] opacity-60 blur-[90px] animate-floatBlob"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-24 right-1/4 translate-x-1/3 w-[340px] sm:w-[480px] h-[340px] sm:h-[480px] rounded-full bg-[#E6E6FA] opacity-60 blur-[90px] animate-floatBlobAlt"
        />

        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-7">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-stone-200 shadow-soft text-xs font-medium text-[#78716C]">
            <Sparkles className="w-3.5 h-3.5 text-[#FFB7B2]" />
            <span>A quieter space for technical interview prep</span>
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-[72px] font-medium tracking-[-0.025em] text-[#292524] leading-[1.04]">
            Prepare{' '}
            <span className="font-handwriting text-[1.22em] font-normal text-[#e0827b] tracking-normal inline-block -rotate-2 px-1">
              softly
            </span>
            , walk into your loop grounded.
          </h1>

          <p className="text-base sm:text-lg text-[#78716C] max-w-[500px] mx-auto leading-relaxed">
            Audit your resume across 27 gentle checks, rehearse live coding at your own pace, and practice calm project defenses.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <button
              type="button"
              onClick={() =>
                user
                  ? navigate(user?.is_admin ? '/admin' : '/dashboard')
                  : navigate('/register')
              }
              className="soft-pill-coral px-7 py-3.5 text-sm inline-flex items-center gap-2"
            >
              <span>{user ? 'Open living room' : 'Begin calmly'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <label className="soft-pill-white px-7 py-3.5 text-sm inline-flex items-center gap-2 cursor-pointer">
              <Upload className="w-4 h-4 text-[#78716C]" />
              <span>{uploading ? 'Checking resume...' : 'Check my resume'}</span>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleQuickFileChange}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </section>

      {/* ─── 2. HORIZONTAL SCENARIO SCROLL (288x160 rounded-3xl white cards) ─── */}
      <section id="moments" className="py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-5 mb-6 flex items-baseline justify-between gap-4 soft-reveal">
          <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.025em] text-[#292524]">
            Little rhythms throughout your day
          </h2>
          <span className="text-xs font-medium text-[#78716C] hidden sm:inline">
            Scroll sideways &rarr;
          </span>
        </div>

        <div className="flex gap-5 overflow-x-auto px-5 sm:px-[max(1.25rem,calc((100vw-64rem)/2+1.25rem))] pb-6 soft-reveal">
          {SCENARIOS.map((item) => (
            <button
              key={item.time}
              type="button"
              onClick={() => handleProtectedNavigation(item.route, item.text)}
              className="group w-[288px] h-[160px] shrink-0 bg-white rounded-3xl p-6 shadow-soft border border-stone-100 flex flex-col justify-between text-left transition-transform duration-300 hover:-translate-y-1"
            >
              <span className="text-[14px] text-stone-400">{item.time}</span>
              <p className={`text-[20px] leading-snug font-medium text-stone-800 transition-colors duration-300 ${item.hoverClass}`}>
                {item.text}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* ─── 3. APP EXPERIENCE PREVIEW (Three-Mockup Cascading Phone Stack) ─── */}
      <section id="preview" className="py-20 sm:py-28 px-5 overflow-hidden">
        <div className="max-w-5xl mx-auto text-center space-y-4 mb-16 soft-reveal">
          <h2 className="text-4xl sm:text-5xl font-medium tracking-[-0.025em] text-[#292524]">
            Everything your loop asks for, without the noise
          </h2>
          <p className="text-sm sm:text-base text-[#78716C] max-w-md mx-auto">
            Three quiet spaces anchored to your real resume uploads and live sandbox scores.
          </p>
        </div>

        <div className="max-w-5xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-6 lg:pb-24 soft-reveal">
          {/* Left Phone: 280x580, 80% opacity, +48px vertical cascade, Lavender #EFEDF4 */}
          <div className="w-[280px] h-[580px] opacity-80 lg:translate-y-12 rounded-[3rem] bg-[#EFEDF4] border-[6px] border-white shadow-softLg p-6 flex flex-col justify-between shrink-0">
            <div className="space-y-4">
              <div className="w-16 h-1.5 rounded-full bg-stone-300/70 mx-auto" />
              <div className="pt-2">
                <span className="text-xs text-[#78716C]">Resume Suite</span>
                <h3 className="text-2xl font-medium text-[#292524] mt-1">
                  27-point ATS check
                </h3>
              </div>
              <div className="bg-white/90 rounded-[2rem] p-5 shadow-soft space-y-2">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-[#78716C]">Latest score</span>
                  <span className="text-2xl font-semibold text-[#292524]">91%</span>
                </div>
                <div className="h-2 rounded-full bg-[#EFEDF4] overflow-hidden">
                  <div className="h-full w-[91%] bg-[#FFB7B2] rounded-full" />
                </div>
                <p className="text-[11px] text-[#78716C]">25 passed · 1 gentle note</p>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                {['Python', 'FastAPI', 'SQL', 'React'].map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1 rounded-full bg-white text-xs text-[#292524] shadow-soft"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleProtectedNavigation('/resume-analyzer', 'Resume Analyzer')}
              className="soft-pill-white w-full py-3 text-xs text-center"
            >
              Inspect resume
            </button>
          </div>

          {/* Center Phone: 300x620, 100% opaque, Pulsing Coral 'Breathe' button, Sage + Cream */}
          <div className="w-[300px] h-[620px] opacity-100 z-10 rounded-[3.2rem] bg-[#E8EFE8] border-[6px] border-white shadow-softLg p-7 flex flex-col justify-between shrink-0">
            <div className="space-y-5 text-center">
              <div className="w-16 h-1.5 rounded-full bg-stone-400/40 mx-auto" />
              <div className="pt-2 space-y-1">
                <span className="text-xs text-[#78716C]">Placement index</span>
                <h3 className="text-3xl font-medium text-[#292524]">
                  Feeling{' '}
                  <span className="font-handwriting text-4xl text-[#78716C] font-normal">
                    ready
                  </span>
                </h3>
              </div>

              <div className="w-40 h-40 mx-auto rounded-full bg-[#FDFCF8] shadow-soft flex flex-col items-center justify-center">
                <span className="text-4xl font-medium text-[#292524]">86</span>
                <span className="text-xs text-[#78716C]">out of 100</span>
              </div>

              <div className="bg-[#FDFCF8] rounded-[2rem] p-4 shadow-soft text-left space-y-1.5">
                <span className="text-xs text-[#78716C]">Today&rsquo;s gentle focus</span>
                <p className="text-sm font-medium text-[#292524]">
                  SQL indexing &amp; 7-round viva review
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleProtectedNavigation('/dashboard', 'Candidate Living Room')}
              className="w-full py-4 rounded-full bg-[#FFB7B2] text-[#292524] font-medium text-sm shadow-soft animate-pulse hover:animate-none transition-transform hover:scale-[1.02]"
            >
              Breathe &amp; enter studio
            </button>
          </div>

          {/* Right Phone: 280x580, 80% opacity, +96px vertical cascade, Sage #E8EFE8 */}
          <div className="w-[280px] h-[580px] opacity-80 lg:translate-y-24 rounded-[3rem] bg-[#E8EFE8] border-[6px] border-white shadow-softLg p-6 flex flex-col justify-between shrink-0">
            <div className="space-y-4">
              <div className="w-16 h-1.5 rounded-full bg-stone-400/40 mx-auto" />
              <div className="pt-2">
                <span className="text-xs text-[#78716C]">Weakness radar</span>
                <h3 className="text-2xl font-medium text-[#292524] mt-1">
                  7 quiet axes
                </h3>
              </div>
              <div className="space-y-2.5">
                {[
                  { name: 'DSA Coding', score: '100%' },
                  { name: 'Skills & Keywords', score: '100%' },
                  { name: 'Communication', score: '77%' },
                  { name: 'Experience', score: '64%' },
                ].map((row) => (
                  <div
                    key={row.name}
                    className="bg-white/90 rounded-2xl px-4 py-2.5 flex items-center justify-between text-xs shadow-soft"
                  >
                    <span className="text-[#292524] font-medium">{row.name}</span>
                    <span className="text-[#78716C]">{row.score}</span>
                  </div>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleProtectedNavigation('/project-defense', 'Project Viva')}
              className="soft-pill-white w-full py-3 text-xs text-center"
            >
              Practice project viva
            </button>
          </div>
        </div>
      </section>

      {/* ─── 4. DIARY ENTRY TESTIMONIALS (2-col grid, slight +/- 1deg rotation, Reenie Beanie signature) ─── */}
      <section id="notes" className="py-20 sm:py-24 px-5">
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="text-center space-y-3 soft-reveal">
            <h2 className="text-4xl sm:text-5xl font-medium tracking-[-0.025em] text-[#292524]">
              Notes left on the table
            </h2>
            <p className="text-sm sm:text-base text-[#78716C]">
              Real reflections from engineers moving through technical loops.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7 soft-reveal">
            {DIARY_NOTES.map((entry, idx) => (
              <article
                key={idx}
                className={`bg-white rounded-[2rem] p-8 shadow-soft border border-stone-100 flex flex-col justify-between gap-6 ${entry.rotate}`}
              >
                <p className="text-base text-[#292524] leading-relaxed">
                  &ldquo;{entry.note}&rdquo;
                </p>
                <div className="flex items-center gap-3">
                  <span className="w-8 h-px bg-stone-300 inline-block" />
                  <span className="font-handwriting text-[24px] text-stone-500 leading-none">
                    {entry.author}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 5. INTERACTIVE FAQ ACCORDION (rounded-2xl white cards, 24px padding, rotating Plus icon, 500ms smooth expand) ─── */}
      <section id="faq" className="py-20 sm:py-24 px-5">
        <div className="max-w-3xl mx-auto space-y-10">
          <div className="text-center space-y-3 soft-reveal">
            <h2 className="text-4xl sm:text-5xl font-medium tracking-[-0.025em] text-[#292524]">
              Gentle answers
            </h2>
            <p className="text-sm sm:text-base text-[#78716C]">
              How your uploaded work feeds every readiness metric.
            </p>
          </div>

          <div className="space-y-4 soft-reveal">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="bg-white rounded-2xl border border-stone-100 shadow-soft overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full p-6 flex items-center justify-between gap-4 text-left"
                  >
                    <span className="text-base font-medium text-[#292524]">{item.q}</span>
                    <Plus
                      className={`w-5 h-5 text-[#78716C] shrink-0 transition-transform duration-500 ease-in-out ${
                        isOpen ? 'rotate-45 text-[#292524]' : 'rotate-0'
                      }`}
                    />
                  </button>

                  <div
                    className={`grid transition-[grid-template-rows] duration-500 ease-in-out ${
                      isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="px-6 pb-6 text-sm text-[#78716C] leading-relaxed">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── 6. WAITLIST / STUDIO CONVERSION + CALM FOOTER ─── */}
      <section className="relative py-24 sm:py-32 px-5 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-10 mx-auto w-[520px] h-[340px] rounded-full bg-gradient-to-r from-[#FFE4E1] via-[#E6E6FA] to-[#E8EFE8] opacity-70 blur-[95px]"
        />

        <div className="relative z-10 max-w-xl mx-auto text-center space-y-6 soft-reveal">
          {/* Dark Stone rounded-square icon at top with coral dot */}
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#292524] flex items-center justify-center shadow-soft">
            <span className="w-3.5 h-3.5 rounded-full bg-[#FFB7B2]" />
          </div>

          <h2 className="text-4xl sm:text-5xl font-medium tracking-[-0.025em] text-[#292524]">
            Settle into your{' '}
            <span className="font-handwriting text-[1.15em] font-normal text-[#78716C]">
              next role
            </span>
          </h2>

          <p className="text-sm sm:text-base text-[#78716C]">
            Save your progress privately, upload a PDF whenever you refine it, and prepare at a human pace.
          </p>

          <form
            onSubmit={handleWaitlistSubmit}
            className="flex flex-col sm:flex-row items-center gap-3 pt-2 max-w-md mx-auto"
          >
            <input
              type="email"
              value={waitlistEmail}
              onChange={(e) => setWaitlistEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full flex-1 px-5 py-3.5 rounded-full bg-stone-50 border border-stone-200 text-sm text-[#292524] placeholder:text-[#78716C] focus:outline-none focus:border-[#FFB7B2]"
            />
            <button
              type="submit"
              className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-[#292524] text-[#FDFCF8] text-sm font-medium transition-transform duration-200 hover:scale-105 shrink-0 shadow-soft"
            >
              {user ? 'Open studio' : 'Create space'}
            </button>
          </form>
        </div>

        <footer className="relative z-10 max-w-5xl mx-auto mt-24 pt-8 border-t border-stone-200/70 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#78716C]">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#FFB7B2]" />
            <span>softly × nexhire studio</span>
          </div>
          <div className="flex items-center gap-6">
            <button type="button" onClick={() => handleProtectedNavigation('/resume-analyzer', 'Resume Analyzer')} className="hover:text-[#292524]">
              Resume audit
            </button>
            <button type="button" onClick={() => handleProtectedNavigation('/project-defense', 'Project Viva')} className="hover:text-[#292524]">
              Project viva
            </button>
            <button type="button" onClick={() => handleProtectedNavigation('/coding-interview', 'Coding Sandbox')} className="hover:text-[#292524]">
              Coding sandbox
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}
