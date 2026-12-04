import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import api from '../services/api';

const SLEEVE_DECK = [
  {
    code: 'NH-01',
    tag: 'PARSER ENGINE',
    accent: 'amber',
    title: '27-Point ATS Audit',
    date: 'REV 2026.12',
    metric: '27 CHECKS',
    summary: 'Deterministic structural inspection across contact integrity, action-verb density, bullet quantification, and keyword saturation.',
    route: '/resume-analyzer',
  },
  {
    code: 'NH-02',
    tag: 'CLAIM ENGINE',
    accent: 'teal',
    title: 'Claim Verification',
    date: 'REV 2026.12',
    metric: 'RESUME LINKED',
    summary: 'Extracts technical stack assertions directly from your uploaded PDF or DOCX and probes depth before panels do.',
    route: '/resume-claim-verification',
  },
  {
    code: 'NH-03',
    tag: 'ARCHITECTURE VIVA',
    accent: 'amber',
    title: 'Project Defense',
    date: 'REV 2026.12',
    metric: '07 ROUNDS',
    summary: 'Seven-stage interrogation covering schema design, latency bottlenecks, cache invalidation, and failure recovery.',
    route: '/project-defense',
  },
  {
    code: 'NH-04',
    tag: 'EXECUTION STAGE',
    accent: 'teal',
    title: 'Coding & SQL Sandbox',
    date: 'REV 2026.12',
    metric: 'LIVE TESTS',
    summary: 'Algorithmic and SQL problem sets with verified execution output wired directly into Placement Readiness.',
    route: '/coding-interview',
  },
  {
    code: 'NH-05',
    tag: 'INTERVIEW STAGE',
    accent: 'amber',
    title: 'Adaptive Mock Stage',
    date: 'REV 2026.12',
    metric: 'ROLE TUNED',
    summary: 'Technical and pressure simulation calibrated to Software Engineering, Backend, Full Stack, and AI roles.',
    route: '/mock-interview',
  },
  {
    code: 'NH-06',
    tag: 'TELEMETRY MATRIX',
    accent: 'teal',
    title: '7-Axis Weakness Radar',
    date: 'REV 2026.12',
    metric: '07 DIMENSIONS',
    summary: 'Live radial breakdown paired with curated 7-day remedial drill schedules tracking daily completion.',
    route: '/dashboard',
  },
];

const ROSTER_ROWS = [
  { kicker: 'CORE // 01', accent: 'text-[#E8913C]', name: 'ATS Structural Engine', count: '27 CHECKS', route: '/resume-analyzer' },
  { kicker: 'CORE // 02', accent: 'text-[#2E6B72]', name: 'Claim Verification Protocol', count: 'PDF / DOCX', route: '/resume-claim-verification' },
  { kicker: 'CORE // 03', accent: 'text-[#E8913C]', name: 'Project Defense Viva', count: '07 ROUNDS', route: '/project-defense' },
  { kicker: 'CORE // 04', accent: 'text-[#2E6B72]', name: 'DSA & SQL Coding Sandbox', count: '03 STACKS', route: '/coding-interview' },
  { kicker: 'CORE // 05', accent: 'text-[#E8913C]', name: 'Adaptive Mock Interviewer', count: '07 ROLES', route: '/mock-interview' },
  { kicker: 'CORE // 06', accent: 'text-[#2E6B72]', name: 'Placement Readiness Index', count: '06 PILLARS', route: '/dashboard' },
];

const SCHEDULE_DATES = [
  { module: 'Resume Structural Audit', format: 'On-Demand Upload', scope: '15% Readiness Weight', code: 'NH-01 · 27 Checks', route: '/resume-analyzer' },
  { module: 'DSA Coding Trial', format: 'Timed Sandbox', scope: '20% Readiness Weight', code: 'NH-04 · Test Verified', route: '/coding-interview' },
  { module: 'SQL Query Benchmark', format: 'Schema Execution', scope: '15% Readiness Weight', code: 'NH-04 · Live Query', route: '/coding-interview' },
  { module: 'Technical Mock Stage', format: 'Multi-Turn Session', scope: '20% Readiness Weight', code: 'NH-05 · Role Specific', route: '/mock-interview' },
  { module: 'Project Defense Viva', format: '7-Round Drill', scope: '15% Readiness Weight', code: 'NH-03 · Architecture', route: '/project-defense' },
  { module: '7-Day Remediation Sprint', format: 'Daily Checklist', scope: '15% Comms + Radar', code: 'NH-06 · Auto Forged', route: '/dashboard' },
];

export default function LandingPage() {
  const { user, logout } = useAuth();
  const { addToast } = useNotification();
  const navigate = useNavigate();

  const heroSectionRef = useRef(null);
  const statementSectionRef = useRef(null);
  const deckContainerRef = useRef(null);
  const resumeInputRef = useRef(null);

  const [portalProgress, setPortalProgress] = useState(0);
  const [discProgress, setDiscProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Throwable Deck State
  const [topIndex, setTopIndex] = useState(0);
  const [dragState, setDragState] = useState({ active: false, dx: 0, dy: 0 });
  const [throwingDir, setThrowingDir] = useState(0); // -1 left, 1 right, 0 idle
  const pointerStartRef = useRef({ id: null, x: 0, y: 0 });
  const [uploading, setUploading] = useState(false);

  const handleProtectedNavigation = useCallback(
    (path, featureName = 'this module') => {
      if (!user) {
        addToast(`Sign in to open ${featureName}.`, 'warning');
        navigate('/login', { state: { from: { pathname: path } } });
        return;
      }
      navigate(path);
    },
    [user, addToast, navigate]
  );

  // Respect prefers-reduced-motion; enable once-only entry reveals only if motion is allowed
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const isReduced = mq.matches;
    setReducedMotion(isReduced);

    if (isReduced) {
      setPortalProgress(1);
      return;
    }

    document.documentElement.classList.add('reveal-ready');
    const nodes = document.querySelectorAll('.reveal-item');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    nodes.forEach((n) => observer.observe(n));

    return () => {
      observer.disconnect();
      document.documentElement.classList.remove('reveal-ready');
    };
  }, []);

  // Scroll-bound portal & rotating disc animation (strictly reversible on scroll up)
  useEffect(() => {
    if (reducedMotion) return;

    let rafId = null;
    const updateScroll = () => {
      rafId = null;
      if (heroSectionRef.current) {
        const rect = heroSectionRef.current.getBoundingClientRect();
        const scrollable = Math.max(1, rect.height - window.innerHeight);
        const raw = -rect.top / scrollable;
        setPortalProgress(Math.max(0, Math.min(1, raw)));
      }
      if (statementSectionRef.current) {
        const sRect = statementSectionRef.current.getBoundingClientRect();
        const total = window.innerHeight + sRect.height;
        const passed = window.innerHeight - sRect.top;
        setDiscProgress(Math.max(0, Math.min(1, passed / Math.max(1, total))));
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  // Trigger throw animation (used by drag threshold release AND keyboard arrows)
  const triggerThrow = useCallback(
    (direction) => {
      if (throwingDir !== 0) return;
      setThrowingDir(direction);
      setDragState({ active: false, dx: 0, dy: 0 });
      window.setTimeout(() => {
        setTopIndex((prev) => (prev + 1) % SLEEVE_DECK.length);
        setThrowingDir(0);
      }, 280);
    },
    [throwingDir]
  );

  const stepBackward = useCallback(() => {
    if (throwingDir !== 0) return;
    setTopIndex((prev) => (prev - 1 + SLEEVE_DECK.length) % SLEEVE_DECK.length);
  }, [throwingDir]);

  const handlePointerDown = (e) => {
    if (throwingDir !== 0) return;
    if (e.target.closest('button, a')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointerStartRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
    setDragState({ active: true, dx: 0, dy: 0 });
  };

  const handlePointerMove = (e) => {
    if (!dragState.active || pointerStartRef.current.id !== e.pointerId) return;
    setDragState({
      active: true,
      dx: e.clientX - pointerStartRef.current.x,
      dy: (e.clientY - pointerStartRef.current.y) * 0.25,
    });
  };

  const handlePointerUpOrCancel = (e) => {
    if (!dragState.active || pointerStartRef.current.id !== e.pointerId) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
    const deckWidth = deckContainerRef.current?.offsetWidth || 380;
    const threshold = deckWidth * 0.1;
    if (Math.abs(dragState.dx) >= threshold) {
      triggerThrow(dragState.dx >= 0 ? 1 : -1);
    } else {
      setDragState({ active: false, dx: 0, dy: 0 });
    }
  };

  const handleDeckKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      triggerThrow(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepBackward();
    }
  };

  const handleQuickFileChange = async (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (!user) {
      addToast('Sign in required before uploading resumes.', 'warning');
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
      addToast('Resume analyzed.', 'success');
      navigate(`/dashboard?analysis_id=${res.data.id || ''}`);
    } catch {
      addToast('Resume upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  // Portal continuous interpolation values
  const p = portalProgress;
  const imgScale = 1.18 - p * 0.18; // settles overscaled -> 1.0
  const duotoneOpacity = p * 0.28; // raises 0 -> 0.28
  const doorOffset = p * 104; // % past its own 51% width -> clears frame completely
  const titleScale = 1 + p * 0.18;
  const titleTrackingEm = (0.06 - p * 0.088).toFixed(4); // grows while tightening
  const wordHalfTranslatePct = p * 54; // two halves split outward past >100px total travel
  const dotXvw = p * 44;
  const dotYvh = p * 41;

  // Statement disc gentle drift + rotation on scroll
  const discRotateDeg = -18 + discProgress * 64;
  const discTranslateY = (discProgress - 0.5) * -70;

  return (
    <div className="bg-[#0A0C0E] text-[#EDE7DC] font-sans antialiased overflow-x-clip">
      {/* ─── NAVIGATION (Fixed 58px bar, 14px blur, bottom hairline, wordmark w/ amber period, ONE pill CTA) ─── */}
      <header
        className="fixed top-0 inset-x-0 z-50 h-[58px] border-b border-[rgba(237,231,220,.13)]"
        style={{
          backgroundColor: 'rgba(10, 12, 14, 0.76)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
        }}
      >
        <div className="max-w-7xl mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-4">
          <Link to="/" className="font-display text-[15px] font-extrabold tracking-[-0.02em] text-[#EDE7DC]">
            NEXHIRE<span className="text-[#E8913C]">.</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#9EA5A8]">
            <a href="#statement" className="hover:text-[#E8913C] transition-colors">
              Statement
            </a>
            <a href="#releases" className="hover:text-[#E8913C] transition-colors">
              Catalogue
            </a>
            <a href="#roster" className="hover:text-[#E8913C] transition-colors">
              Roster
            </a>
            <a href="#dates" className="hover:text-[#E8913C] transition-colors">
              Schedule
            </a>
          </nav>

          <div>
            {user ? (
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={logout}
                  className="text-[10.5px] uppercase tracking-[0.14em] text-[#9EA5A8] hover:text-[#E8913C] transition-colors"
                >
                  Sign Out
                </button>
                <button
                  type="button"
                  onClick={() => navigate(user?.is_admin ? '/admin' : '/dashboard')}
                  className="label-btn-bone rounded-full px-4 py-1.5"
                >
                  Workspace
                </button>
              </div>
            ) : (
              <Link to="/login" className="label-btn-bone inline-block rounded-full px-4 py-1.5">
                Enter Stage
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* ─── SECTION 1: PORTAL HERO (~250vh, sticky full-height isolated stage) ─── */}
      <section ref={heroSectionRef} className="relative h-[250vh]">
        <div className="sticky top-0 h-screen w-full overflow-hidden isolate bg-[#0A0C0E]">
          {/* Layer 1: Full-bleed photograph starting overscaled */}
          <img
            src="/portal-hero.jpg"
            alt="Obsidian studio stage lit in amber and deep teal"
            className="absolute inset-0 w-full h-full object-cover will-change-transform"
            style={{
              transform: `scale(${imgScale})`,
              transformOrigin: 'center center',
            }}
          />

          {/* Layer 2: Duotone wash (#E8913C + #2E6B72) at mix-blend-mode: overlay raising opacity on scroll */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'linear-gradient(135deg, #2E6B72 0%, #E8913C 100%)',
              mixBlendMode: 'overlay',
              opacity: duotoneOpacity,
            }}
          />

          {/* Layer 3: Edge darkening radial veil */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at center, rgba(10,12,14,0.12) 25%, rgba(10,12,14,0.88) 100%)',
            }}
          />

          {/* Layer 4: TWO opaque solid panels starting closed in middle, parting outward past own width */}
          <div
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-0 w-[51%] bg-[#0A0C0E] border-r border-[rgba(237,231,220,.13)] will-change-transform"
            style={{
              transform: `translate3d(-${doorOffset}%, 0, 0)`,
            }}
          />
          <div
            aria-hidden="true"
            className="absolute top-0 bottom-0 right-0 w-[51%] bg-[#0A0C0E] border-l border-[rgba(237,231,220,.13)] will-change-transform"
            style={{
              transform: `translate3d(${doorOffset}%, 0, 0)`,
            }}
          />

          {/* Layer 5: Two accent dots at center travelling toward opposite corners (no glow) */}
          <div
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 w-2.5 h-2.5 -mt-1.5 -ml-3 rounded-full bg-[#E8913C] will-change-transform pointer-events-none"
            style={{
              transform: `translate3d(-${dotXvw}vw, -${dotYvh}vh, 0)`,
            }}
          />
          <div
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 w-2.5 h-2.5 -mt-1.5 ml-1 rounded-full bg-[#2E6B72] will-change-transform pointer-events-none"
            style={{
              transform: `translate3d(${dotXvw}vw, ${dotYvh}vh, 0)`,
            }}
          />

          {/* Layer 6: Portal Wordmark (split into two spans: grows UP, tracking tightens, halves split apart) */}
          <div className="relative z-10 h-full flex items-center justify-center px-6 pointer-events-none">
            <h1
              className="font-display font-extrabold uppercase text-[#EDE7DC] flex items-center justify-center whitespace-nowrap select-none will-change-transform"
              style={{
                fontSize: 'clamp(42px, 8.6vw, 132px)',
                lineHeight: 0.9,
                transform: `scale(${titleScale})`,
                letterSpacing: `${titleTrackingEm}em`,
              }}
            >
              <span
                className="inline-block will-change-transform"
                style={{
                  transform: `translate3d(-${wordHalfTranslatePct}%, 0, 0)`,
                }}
              >
                NEX
              </span>
              <span
                className="inline-block will-change-transform text-[#EDE7DC]"
                style={{
                  transform: `translate3d(${wordHalfTranslatePct}%, 0, 0)`,
                }}
              >
                HIRE<span className="text-[#E8913C]">.</span>
              </span>
            </h1>
          </div>

          {/* Corner Metadata pinned to top (under fixed header) & bottom edges */}
          <div className="absolute top-[74px] inset-x-0 px-5 sm:px-8 flex items-center justify-between text-[10.5px] uppercase tracking-[0.14em] text-[#9EA5A8] pointer-events-none">
            <span className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E8913C]" />
              CAT // NH-01 — NH-06
            </span>
            <span className="text-[#6C7378] hidden sm:inline">
              TECHNICAL PLACEMENT ARCHIVE
            </span>
          </div>

          <div className="absolute bottom-7 inset-x-0 px-5 sm:px-8 flex items-center justify-between text-[10.5px] uppercase tracking-[0.14em] text-[#9EA5A8]">
            <span className="flex items-center gap-2 pointer-events-none">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2E6B72]" />
              {p < 0.85 ? 'SCROLL TO PART PORTAL' : 'STAGE OPEN'}
            </span>
            <button
              type="button"
              onClick={() => handleProtectedNavigation('/dashboard', 'Placement Index')}
              className="hover:text-[#E8913C] transition-colors border-b border-[rgba(237,231,220,.25)] hover:border-[#E8913C] pb-0.5"
            >
              OPEN WORKSPACE &rarr;
            </button>
          </div>
        </div>
      </section>

      {/* ─── SECTION 2: STATEMENT FOLD (min-h-screen, ~22ch display, outlined numeral, drifting/rotating disc) ─── */}
      <section
        id="statement"
        ref={statementSectionRef}
        className="relative min-h-screen flex items-center border-t border-[rgba(237,231,220,.13)] bg-[#0A0C0E] overflow-hidden py-24"
      >
        {/* Circular right-edge floating image rotating & drifting on scroll */}
        <img
          src="/statement-disc.jpg"
          alt="Master pressing groove detail"
          aria-hidden="true"
          className="pointer-events-none select-none absolute -right-32 md:-right-24 top-1/2 -mt-[260px] w-[420px] h-[420px] md:w-[520px] md:h-[520px] rounded-full object-cover opacity-30 will-change-transform"
          style={{
            transform: `translate3d(0, ${discTranslateY}px, 0) rotate(${discRotateDeg}deg)`,
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-end">
          <div className="lg:col-span-9 space-y-8 reveal-item">
            <div className="flex items-center gap-3">
              <span className="w-6 h-px bg-[#2E6B72]" />
              <span className="label-kicker text-[#9EA5A8]">
                CALIBRATED PLACEMENT MANIFESTO
              </span>
            </div>

            <h2
              className="font-display font-bold text-[#EDE7DC] tracking-[-0.025em] leading-[1.08]"
              style={{
                fontSize: 'clamp(24px, 3.6vw, 52px)',
                maxWidth: '22ch',
              }}
            >
              Unfiltered technical evaluation calibrated{' '}
              <span className="text-[#E8913C]">against real code</span> and the claims written on your own sleeve.
            </h2>

            <div className="flex flex-wrap items-center gap-5 pt-2">
              <label className="label-btn-bone rounded-full px-6 py-3 cursor-pointer inline-flex items-center gap-2">
                <span>{uploading ? 'Uploading...' : 'Attach PDF / DOCX'}</span>
                <input
                  ref={resumeInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleQuickFileChange}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={() => handleProtectedNavigation('/resume-analyzer', 'Resume ATS Engine')}
                className="label-btn-wire rounded-full px-6 py-3"
              >
                Inspect 27 Checks &rarr;
              </button>
            </div>
          </div>

          <div className="lg:col-span-3 flex lg:justify-end reveal-item">
            <span className="font-display font-extrabold text-[84px] sm:text-[116px] leading-none label-numeral-stroke select-none">
              01
            </span>
          </div>
        </div>
      </section>

      {/* ─── SECTION 3: RELEASES / CATALOGUE (Two columns + Square Throwable Card Deck) ─── */}
      <section
        id="releases"
        className="border-t border-[rgba(237,231,220,.13)] bg-[#101317] py-24 sm:py-32"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-12 items-center">
          {/* Left Column: Headline, Lede, Two Buttons */}
          <div className="lg:col-span-5 space-y-6 reveal-item">
            <div className="flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E8913C]" />
              <span className="label-kicker text-[#9EA5A8]">
                RELEASE CATALOGUE // 01–06
              </span>
            </div>

            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] text-[#EDE7DC] leading-[1.04]">
              Six physical pressings of candidate proof.
            </h2>

            <p className="text-[14px] sm:text-[15px] text-[#9EA5A8] leading-relaxed max-w-md">
              Flip through the six diagnostic engines that feed directly into your Readiness Index. Every score reflects live parsing, execution, and viva telemetry.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() =>
                  handleProtectedNavigation(SLEEVE_DECK[topIndex].route, SLEEVE_DECK[topIndex].title)
                }
                className="label-btn-bone rounded-full px-6 py-3"
              >
                Open {SLEEVE_DECK[topIndex].code}
              </button>
              <button
                type="button"
                onClick={() => handleProtectedNavigation('/dashboard', 'Placement Index')}
                className="label-btn-wire rounded-full px-6 py-3"
              >
                Full Telemetry
              </button>
            </div>
          </div>

          {/* Right Column: Square Throwable Card Stack */}
          <div className="lg:col-span-7 flex flex-col items-center">
            <div
              ref={deckContainerRef}
              tabIndex={0}
              role="region"
              aria-label="Diagnostic module sleeve deck. Use drag or left and right arrow keys to browse."
              onKeyDown={handleDeckKeyDown}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUpOrCancel}
              onPointerCancel={handlePointerUpOrCancel}
              className="relative aspect-square w-full max-w-[420px] select-none outline-none focus-visible:ring-1 focus-visible:ring-[#E8913C]"
              style={{ touchAction: 'pan-y', cursor: dragState.active ? 'grabbing' : 'grab' }}
            >
              {SLEEVE_DECK.map((card, i) => {
                // Compute stack depth relative to topIndex (0 = front card)
                const depth = (i - topIndex + SLEEVE_DECK.length) % SLEEVE_DECK.length;
                if (depth > 4) return null; // keep visual stack tight (front + 4 stacked behind)

                const isTop = depth === 0;
                const stackOffsetX = depth * 12;
                const stackOffsetY = depth * -10;
                const stackScale = 1 - depth * 0.04;
                const stackRotate = depth % 2 === 0 ? depth * 1.6 : depth * -1.8;

                let tx = stackOffsetX;
                let ty = stackOffsetY;
                let rot = stackRotate;
                let scale = stackScale;
                let opacity = 1 - depth * 0.08;

                if (isTop) {
                  if (throwingDir !== 0) {
                    const deckW = deckContainerRef.current?.offsetWidth || 420;
                    tx = throwingDir * deckW * 1.18;
                    ty = -28;
                    rot = throwingDir * 16;
                    scale = 1.02;
                    opacity = 0;
                  } else if (dragState.active) {
                    tx = dragState.dx;
                    ty = dragState.dy;
                    rot = dragState.dx * 0.055;
                    scale = 1.025;
                    opacity = 1;
                  }
                }

                const useTransition = !(isTop && dragState.active);

                return (
                  <article
                    key={card.code}
                    className="deck-sleeve-shadow absolute inset-0 bg-[#0A0C0E] border border-[rgba(237,231,220,.16)] p-7 sm:p-8 flex flex-col justify-between will-change-transform"
                    style={{
                      zIndex: SLEEVE_DECK.length - depth,
                      opacity,
                      transform: `translate3d(${tx}px, ${ty}px, 0) scale(${scale}) rotate(${rot}deg)`,
                      transition: useTransition
                        ? 'transform 0.34s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.28s ease'
                        : 'none',
                    }}
                  >
                    {/* Sleeve Top Hairline Metadata */}
                    <div className="flex items-center justify-between pb-4 border-b border-[rgba(237,231,220,.13)]">
                      <span className="font-mono text-[11px] tracking-[0.14em] text-[#EDE7DC]">
                        {card.code}
                      </span>
                      <span className="flex items-center gap-2 label-kicker text-[#9EA5A8]">
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            card.accent === 'amber' ? 'bg-[#E8913C]' : 'bg-[#2E6B72]'
                          }`}
                        />
                        {card.tag}
                      </span>
                    </div>

                    {/* Sleeve Center Piece */}
                    <div className="space-y-4 my-auto py-4">
                      <div className="flex items-center gap-3">
                        <span
                          className={`h-px w-8 ${
                            card.accent === 'amber' ? 'bg-[#E8913C]' : 'bg-[#2E6B72]'
                          }`}
                        />
                        <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#6C7378]">
                          {card.date}
                        </span>
                      </div>
                      <h3 className="font-display text-3xl sm:text-4xl font-extrabold text-[#EDE7DC] tracking-[-0.03em] leading-[1.05]">
                        {card.title}
                      </h3>
                      <p className="text-[13px] sm:text-sm text-[#9EA5A8] leading-relaxed">
                        {card.summary}
                      </p>
                    </div>

                    {/* Sleeve Bottom Spec & Direct Open */}
                    <div className="pt-4 border-t border-[rgba(237,231,220,.13)] flex items-center justify-between">
                      <span
                        className={`font-mono text-[11px] uppercase tracking-[0.14em] ${
                          card.accent === 'amber' ? 'text-[#E8913C]' : 'text-[#2E6B72]'
                        }`}
                      >
                        {card.metric}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleProtectedNavigation(card.route, card.title)}
                        className="label-kicker text-[#EDE7DC] hover:text-[#E8913C] transition-colors"
                      >
                        LAUNCH &rarr;
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Hint line & progress dots beneath the square deck */}
            <div className="mt-7 w-full max-w-[420px] flex items-center justify-between gap-4">
              <span className="label-kicker text-[#6C7378]">
                DRAG SLEEVE OR USE &larr; / &rarr; ARROWS
              </span>

              <div className="flex items-center gap-2">
                {SLEEVE_DECK.map((c, idx) => (
                  <button
                    key={c.code}
                    type="button"
                    aria-label={`Jump to ${c.title}`}
                    onClick={() => setTopIndex(idx)}
                    className={`h-2 rounded-full transition-all ${
                      idx === topIndex
                        ? 'w-6 bg-[#E8913C]'
                        : 'w-2 bg-[rgba(237,231,220,.2)] hover:bg-[#2E6B72]'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 4: HAIRLINE ROSTER (Accent label, Syne display name, right-aligned count) ─── */}
      <section
        id="roster"
        className="border-t border-[rgba(237,231,220,.13)] bg-[#0A0C0E] py-24 sm:py-28"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 reveal-item">
            <div className="space-y-2">
              <span className="label-kicker text-[#2E6B72]">ENGINE ROSTER</span>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-[#EDE7DC] tracking-[-0.03em]">
                Core assessment architecture.
              </h2>
            </div>
            <span className="label-kicker text-[#6C7378]">06 CALIBRATED MODULES</span>
          </div>

          <div className="border-b border-[rgba(237,231,220,.13)] reveal-item">
            {ROSTER_ROWS.map((row) => (
              <button
                key={row.kicker}
                type="button"
                onClick={() => handleProtectedNavigation(row.route, row.name)}
                className="w-full text-left border-t border-[rgba(237,231,220,.13)] py-5 sm:py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-6 group hover:border-[#E8913C] transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-10">
                  <span className={`label-kicker ${row.accent} w-28 shrink-0`}>
                    {row.kicker}
                  </span>
                  <span className="font-display text-xl sm:text-3xl font-bold text-[#EDE7DC] group-hover:text-[#E8913C] transition-colors">
                    {row.name}
                  </span>
                </div>
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9EA5A8] group-hover:text-[#EDE7DC] sm:text-right shrink-0">
                  {row.count}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION 5: ASSESSMENT SCHEDULE / DATES TABLE (Collapses cleanly to 2-col grid on mobile) ─── */}
      <section
        id="dates"
        className="border-t border-[rgba(237,231,220,.13)] bg-[#101317] py-24 sm:py-28"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 reveal-item">
            <div className="space-y-2">
              <span className="label-kicker text-[#E8913C]">CALIBRATION SCHEDULE</span>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-[#EDE7DC] tracking-[-0.03em]">
                Weighted index sessions.
              </h2>
            </div>
            <span className="label-kicker text-[#6C7378]">REAL-TIME SCORING WEIGHTS</span>
          </div>

          <div className="reveal-item">
            {/* Desktop Header */}
            <div className="hidden md:grid md:grid-cols-12 gap-4 pb-3 border-b border-[rgba(237,231,220,.13)] label-kicker text-[#6C7378]">
              <div className="col-span-4">Engine</div>
              <div className="col-span-3">Session Cadence</div>
              <div className="col-span-3">Index Scope</div>
              <div className="col-span-2 text-right">Catalogue</div>
            </div>

            {/* Rows (collapsing to 2-col grid on mobile) */}
            <div className="divide-y divide-[rgba(237,231,220,.13)] border-b border-[rgba(237,231,220,.13)]">
              {SCHEDULE_DATES.map((item) => (
                <div
                  key={item.module}
                  onClick={() => handleProtectedNavigation(item.route, item.module)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleProtectedNavigation(item.route, item.module);
                    }
                  }}
                  className="py-5 grid grid-cols-2 md:grid-cols-12 gap-y-2 gap-x-4 items-center cursor-pointer group hover:bg-[#0A0C0E]/50 px-1 transition-colors"
                >
                  <div className="col-span-2 md:col-span-4 font-display text-lg font-bold text-[#EDE7DC] group-hover:text-[#E8913C] transition-colors">
                    {item.module}
                  </div>
                  <div className="col-span-1 md:col-span-3 text-xs text-[#9EA5A8]">
                    {item.format}
                  </div>
                  <div className="col-span-1 md:col-span-3 text-xs text-[#9EA5A8]">
                    {item.scope}
                  </div>
                  <div className="col-span-2 md:col-span-2 md:text-right font-mono text-[11px] uppercase tracking-[0.12em] text-[#2E6B72] group-hover:text-[#E8913C]">
                    {item.code}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 6: CLOSE + CROPPED FULL-WIDTH WORDMARK ─── */}
      <footer className="border-t border-[rgba(237,231,220,.13)] bg-[#0A0C0E] pt-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 reveal-item">
            <div className="space-y-3 max-w-xl">
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-[#EDE7DC] tracking-[-0.03em]">
                Step onto the stage.
              </h2>
              <p className="text-xs sm:text-sm text-[#9EA5A8] leading-relaxed">
                Authenticate to upload your resume, unlock all six calibrated diagnostic sleeves, and generate your placement score.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to={user ? '/dashboard' : '/register'}
                className="label-btn-bone rounded-full px-6 py-3"
              >
                {user ? 'Open Workspace' : 'Create Vault'}
              </Link>
              <Link
                to="/login"
                className="label-btn-wire rounded-full px-6 py-3"
              >
                {user ? 'Switch Account' : 'Sign In'}
              </Link>
            </div>
          </div>

          {/* Hairline Footer Strip */}
          <div className="border-t border-[rgba(237,231,220,.13)] pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 label-kicker text-[#6C7378]">
            <span>NEXHIRE TECHNICAL PLACEMENT LABEL</span>
            <div className="flex flex-wrap items-center gap-6 text-[#9EA5A8]">
              <button type="button" onClick={() => handleProtectedNavigation('/resume-analyzer', 'Resume Analyzer')} className="hover:text-[#E8913C] transition-colors">
                Resume Audit
              </button>
              <button type="button" onClick={() => handleProtectedNavigation('/project-defense', 'Project Viva')} className="hover:text-[#E8913C] transition-colors">
                Project Viva
              </button>
              <button type="button" onClick={() => handleProtectedNavigation('/coding-interview', 'Coding Sandbox')} className="hover:text-[#E8913C] transition-colors">
                Coding Sandbox
              </button>
              <button type="button" onClick={() => handleProtectedNavigation('/analytics', 'Career Analytics')} className="hover:text-[#E8913C] transition-colors">
                Analytics
              </button>
            </div>
          </div>
        </div>

        {/* Full-width Wordmark translated down slightly so bottom page edge crops it */}
        <div className="mt-10 sm:mt-14 w-full overflow-hidden select-none pointer-events-none">
          <div
            className="font-display font-extrabold uppercase text-[#EDE7DC] text-center whitespace-nowrap tracking-[-0.04em] leading-[0.8]"
            style={{
              fontSize: 'clamp(64px, 18.5vw, 290px)',
              transform: 'translateY(18%)',
            }}
          >
            NEXHIRE<span className="text-[#E8913C]">.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
