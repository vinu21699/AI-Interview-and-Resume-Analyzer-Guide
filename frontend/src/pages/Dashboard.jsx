import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import {
  FileText, TrendingUp, Target, ArrowRight, ShieldCheck,
  ShieldAlert, ChevronRight, RefreshCw, BookOpen, Check,
  Sparkles, UploadCloud, Compass, X, CheckCircle2, AlertCircle,
  Code2, Mic, MessageSquare, Layers, Award, Zap
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  CartesianGrid
} from 'recharts';
import api from '../services/api';

const SKILL_GROUP_PALETTE = {
  Languages: 'bg-violet-500/15 text-violet-200 border-violet-400/30',
  Frameworks: 'bg-cyan-500/15 text-cyan-200 border-cyan-400/30',
  'Cloud & DevOps': 'bg-amber-500/15 text-amber-200 border-amber-400/30',
  Databases: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/30',
};

const PILLAR_THEMES = {
  'Resume ATS': {
    icon: FileText,
    bar: 'from-cyan-400 to-blue-500',
    badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30',
    glow: 'hover:border-cyan-400/40',
  },
  'Skills & Keywords': {
    icon: Sparkles,
    bar: 'from-violet-400 to-fuchsia-500',
    badge: 'bg-violet-500/15 text-violet-300 border-violet-400/30',
    glow: 'hover:border-violet-400/40',
  },
  'DSA Coding': {
    icon: Code2,
    bar: 'from-emerald-400 to-teal-500',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
    glow: 'hover:border-emerald-400/40',
  },
  'Technical Interview': {
    icon: Mic,
    bar: 'from-rose-400 to-pink-500',
    badge: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
    glow: 'hover:border-rose-400/40',
  },
  Projects: {
    icon: Layers,
    bar: 'from-amber-400 to-orange-500',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
    glow: 'hover:border-amber-400/40',
  },
  Communication: {
    icon: MessageSquare,
    bar: 'from-sky-400 to-indigo-500',
    badge: 'bg-sky-500/15 text-sky-300 border-sky-400/30',
    glow: 'hover:border-sky-400/40',
  },
};

export default function Dashboard() {
  const { user } = useAuth();
  const { addToast } = useNotification();

  const [stats, setStats] = useState(null);
  const [readinessData, setReadinessData] = useState(null);
  const [weaknessData, setWeaknessData] = useState(null);
  const [activePlan, setActivePlan] = useState(null);
  const [improvementHistory, setImprovementHistory] = useState(null);
  const [selectedCategoryModal, setSelectedCategoryModal] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, readinessRes, weaknessRes, plansRes, historyRes] = await Promise.allSettled([
        api.get('/resume/my-stats'),
        api.get('/readiness/score'),
        api.get('/readiness/weakness-radar'),
        api.get('/readiness/practice-plans'),
        api.get('/readiness/improvement-history')
      ]);

      if (statsRes.status === 'fulfilled') setStats(statsRes.value.data);
      if (readinessRes.status === 'fulfilled') setReadinessData(readinessRes.value.data);
      if (weaknessRes.status === 'fulfilled') setWeaknessData(weaknessRes.value.data);
      if (plansRes.status === 'fulfilled' && plansRes.value.data?.length > 0) {
        setActivePlan(plansRes.value.data[0]);
      }
      if (historyRes.status === 'fulfilled') setImprovementHistory(historyRes.value.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePractice = async (categoryName, topicName, currentScore) => {
    try {
      addToast(`Generating 7-day practice plan for ${topicName}...`, 'info');
      const res = await api.post('/readiness/personalized-practice', {
        weakness_category: categoryName,
        weakness_topic: topicName,
        current_score: currentScore || 50
      });
      setActivePlan(res.data);
      setSelectedCategoryModal(null);
      addToast(`Practice plan ready for ${topicName}.`, 'success');
    } catch (err) {
      addToast('Failed to generate practice plan.', 'error');
    }
  };

  const handleToggleDay = async (planId, dayNum, currentCompleted) => {
    try {
      const res = await api.post('/readiness/practice-progress', {
        plan_id: planId,
        day_number: dayNum,
        completed: !currentCompleted
      });
      setActivePlan(res.data);
      addToast(`Day ${dayNum} progress updated.`, 'success');
    } catch (err) {
      addToast('Failed to update progress.', 'error');
    }
  };

  const latestResume = stats?.latest_resume || null;

  const isNewCandidate = Boolean(
    readinessData?.is_new_candidate &&
    (!stats || stats.total_resumes === 0)
  );

  const readinessScore = isNewCandidate ? 0 : (readinessData?.placement_readiness ?? 0);
  const readinessVerdict = isNewCandidate ? 'New candidate' : (readinessData?.verdict || 'Awaiting evaluation');

  const radarItems = weaknessData?.categories?.map(c => ({
    subject: c.name,
    A: isNewCandidate ? 0 : c.score,
    fullMark: 100
  })) || [
    { subject: 'Resume ATS', A: 0, fullMark: 100 },
    { subject: 'Skills & Keywords', A: 0, fullMark: 100 },
    { subject: 'Experience & Impact', A: 0, fullMark: 100 },
    { subject: 'Projects', A: 0, fullMark: 100 },
    { subject: 'DSA Coding', A: 0, fullMark: 100 },
    { subject: 'Tech Interview', A: 0, fullMark: 100 },
    { subject: 'Communication', A: 0, fullMark: 100 }
  ];

  const groupedSkills = latestResume?.grouped_skills || {};
  const detectedSkillsList = Object.entries(groupedSkills).flatMap(([group, items]) =>
    (items || []).map(skill => ({ group, skill }))
  );

  const breakdownEntries = readinessData?.breakdown ? Object.entries(readinessData.breakdown) : [];
  const realWeaknesses = readinessData?.weaknesses || [];
  const realStrengths = readinessData?.strengths || [];
  const realNextSteps = readinessData?.next_steps || [];

  const getScoreColor = (score) => {
    if (score >= 75) return 'text-emerald-300';
    if (score >= 60) return 'text-amber-300';
    return 'text-rose-300';
  };

  // SVG Ring math
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (readinessScore / 100) * circumference;

  const checksPct = latestResume?.total_checks_count
    ? Math.round((latestResume.passed_checks_count / latestResume.total_checks_count) * 100)
    : 0;

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto font-sans">
      
      {/* Page Intro Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-violet-500/15 via-cyan-500/15 to-emerald-500/15 border border-white/[0.12] text-[11px] font-mono text-cyan-200">
            <Zap className="w-3 h-3 text-amber-300" />
            <span>Resume-Backed Intelligence</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-white via-indigo-100 to-cyan-200 bg-clip-text text-transparent">
            Welcome back, {user?.name || 'Candidate'}
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={loadDashboardData}
            disabled={loading}
            className="btn-secondary text-xs py-2 px-3.5 flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-cyan-300 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <Link
            to="/resume-analyzer"
            className="btn-primary text-xs py-2 px-4 flex items-center gap-1.5"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>{latestResume ? 'Upload New Resume' : 'Upload Resume'}</span>
          </Link>
        </div>
      </div>

      {/* Fresh New Candidate Onboarding Card */}
      {isNewCandidate && (
        <div className="aurora-glass rounded-3xl p-6 sm:p-8 border border-cyan-400/30 bg-gradient-to-r from-violet-600/20 via-cyan-600/10 to-emerald-600/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-400 to-indigo-500 flex items-center justify-center text-white shadow-[0_0_24px_rgba(6,182,212,0.5)] shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <span className="text-xs font-mono text-cyan-300 uppercase tracking-wider font-semibold">Fresh Candidate Workspace</span>
              <h2 className="text-lg font-bold text-white">Start by uploading your resume</h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
                Upload your PDF or DOCX resume to extract your real technical skills, run a 27-point ATS diagnostic, and unlock personalized interview rounds.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link to="/resume-analyzer" className="btn-accent text-xs py-2.5 px-5 flex items-center gap-1.5">
              <UploadCloud className="w-4 h-4" />
              <span>Upload First Resume</span>
            </Link>
            <Link to="/project-defense" className="btn-secondary text-xs py-2.5 px-4 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              <span>Project Defense</span>
            </Link>
          </div>
        </div>
      )}

      {/* BENTO ROW 1: HERO READINESS RING (5 cols) + ACTIVE RESUME STUDIO (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        
        {/* Left Bento Tile: Radial Aurora Readiness Ring */}
        <div className="lg:col-span-5 aurora-glass aurora-glass-hover rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden border border-violet-400/25">
          <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-violet-500/20 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-cyan-500/20 blur-3xl pointer-events-none" />

          <div className="flex items-center justify-between relative z-10">
            <span className="text-xs font-mono uppercase tracking-wider text-violet-200 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-cyan-300" />
              Placement Readiness
            </span>
            <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
              isNewCandidate
                ? 'bg-white/5 text-slate-300 border-white/15'
                : 'bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 text-emerald-200 border-emerald-400/35'
            }`}>
              {readinessVerdict}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6 my-6 relative z-10">
            {/* Glowing SVG Circular Gauge */}
            <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
              <svg className="w-32 h-32 -rotate-90 drop-shadow-[0_0_16px_rgba(56,189,248,0.35)]" viewBox="0 0 120 120">
                <defs>
                  <linearGradient id="readinessRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#a855f7" />
                    <stop offset="50%" stopColor="#38bdf8" />
                    <stop offset="100%" stopColor="#34d399" />
                  </linearGradient>
                </defs>
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="10"
                  fill="none"
                />
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  stroke="url(#readinessRingGrad)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={isNewCandidate ? circumference : strokeDashoffset}
                  className="transition-all duration-700 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-extrabold text-white font-mono tabular-nums">
                  {isNewCandidate ? '--' : readinessScore}
                </span>
                <span className="text-[10px] font-mono text-cyan-300/80">/ 100</span>
              </div>
            </div>

            <div className="space-y-2 text-center sm:text-left">
              <h2 className="text-lg font-bold text-white">
                {isNewCandidate ? 'Baseline Pending' : `${readinessScore}% Overall Readiness`}
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                {isNewCandidate
                  ? 'Complete your resume audit or an interview session to unlock your calibrated readiness index.'
                  : `Calculated from ${readinessData?.evaluated_count || 0} of ${readinessData?.total_dimensions || 6} evaluated assessment pillars.`}
              </p>
              <div className="pt-1 flex flex-wrap justify-center sm:justify-start gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/[0.1] text-[11px] font-mono text-indigo-200">
                  {readinessData?.evaluated_count || 0}/{readinessData?.total_dimensions || 6} Modules Active
                </span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs relative z-10">
            <span className="text-slate-400">Target Role: <strong className="text-white">{user?.preferred_job_role || 'Software Engineer'}</strong></span>
            <Link to="/project-defense" className="text-cyan-300 hover:text-cyan-200 font-semibold inline-flex items-center gap-1">
              <span>Start Viva</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Right Bento Tile: Active Uploaded Resume Card */}
        <div className="lg:col-span-7 aurora-glass aurora-glass-hover rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden border border-cyan-400/25">
          <div className="absolute -top-20 -right-12 w-56 h-56 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none" />

          {latestResume ? (
            <>
              <div className="space-y-4 relative z-10">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-[0_0_20px_rgba(6,182,212,0.4)] shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-300">Active Resume</span>
                        {latestResume.grade && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-[10px] font-semibold">
                            {latestResume.grade}
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-white font-mono truncate" title={latestResume.filename}>
                        {latestResume.filename}
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <span className="text-[10px] font-mono text-slate-400 block">ATS Score</span>
                      <span className="text-2xl font-extrabold bg-gradient-to-r from-cyan-300 to-emerald-300 bg-clip-text text-transparent font-mono">
                        {latestResume.ats_score}/100
                      </span>
                    </div>
                  </div>
                </div>

                {/* ATS Checks Progress Bar */}
                {latestResume.total_checks_count > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-300 font-medium">27-Point ATS Verification</span>
                      <span className="font-mono text-cyan-300 font-semibold">
                        {latestResume.passed_checks_count} / {latestResume.total_checks_count} passed ({checksPct}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-white/[0.08] overflow-hidden p-[2px]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet-500 via-cyan-400 to-emerald-400 transition-all duration-700"
                        style={{ width: `${checksPct}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Color-Coded Skills from Uploaded Resume */}
                <div className="space-y-2">
                  <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">
                    Skills Indexed from Resume ({detectedSkillsList.length})
                  </span>
                  {detectedSkillsList.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
                      {detectedSkillsList.map((item, idx) => (
                        <span
                          key={idx}
                          className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium ${
                            SKILL_GROUP_PALETTE[item.group] || 'bg-indigo-500/15 text-indigo-200 border-indigo-400/30'
                          }`}
                        >
                          {item.skill}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">No technical skill tags detected in this file yet.</p>
                  )}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs relative z-10">
                <span className="text-slate-400 font-mono">
                  {stats?.total_resumes > 1 ? `Latest of ${stats.total_resumes} uploaded resumes` : 'Primary candidate resume'}
                </span>
                <div className="flex items-center gap-3">
                  <Link to="/resume-claim-verification" className="text-violet-300 hover:text-violet-200 font-medium">
                    Verify Claims
                  </Link>
                  <Link to="/resume-analyzer" className="text-cyan-300 hover:text-cyan-200 font-semibold inline-flex items-center gap-1">
                    <span>Full ATS Report</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-6 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
                <UploadCloud className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white">No resume uploaded yet</h3>
                <p className="text-xs text-slate-400 max-w-sm">
                  Upload your resume to inspect your detected skills, ATS score, and improvement gaps right here.
                </p>
              </div>
              <Link to="/resume-analyzer" className="btn-primary text-xs py-2 px-4">
                Upload Resume Now
              </Link>
            </div>
          )}
        </div>

      </div>

      {/* BENTO ROW 2: 6 COLORFUL EVALUATION PILLARS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {breakdownEntries.map(([label, info], idx) => {
          const isPending = isNewCandidate || !info?.evaluated;
          const theme = PILLAR_THEMES[label] || PILLAR_THEMES['Resume ATS'];
          const Icon = theme.icon;
          return (
            <div
              key={idx}
              className={`aurora-glass rounded-2xl p-4 flex flex-col justify-between space-y-3 transition-all ${theme.glow}`}
            >
              <div className="flex items-center justify-between">
                <div className={`w-8 h-8 rounded-xl border flex items-center justify-center ${theme.badge}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-mono text-slate-400">{info?.weight}</span>
              </div>

              <div>
                <span className="text-xs font-medium text-slate-300 block truncate" title={label}>{label}</span>
                <strong className={`text-xl font-extrabold font-mono tabular-nums ${isPending ? 'text-slate-500 text-sm' : 'text-white'}`}>
                  {isPending ? 'Pending' : `${info.score}%`}
                </strong>
              </div>

              <div className="w-full h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${theme.bar} transition-all duration-700`}
                  style={{ width: `${isPending ? 0 : info.score}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* BENTO ROW 3: 3 COLOR-TINTED INSIGHT CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Emerald Card: Verified Strengths */}
        <div className="aurora-glass rounded-2xl p-5 border border-emerald-400/25 bg-gradient-to-br from-emerald-500/10 via-transparent to-transparent space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Verified Strengths (&ge;75%)
            </span>
          </div>
          {isNewCandidate ? (
            <p className="text-xs text-slate-400">Upload a resume or complete an assessment to confirm strengths.</p>
          ) : realStrengths.length > 0 ? (
            <div className="space-y-2">
              {realStrengths.map((s, i) => (
                <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-400/20 text-xs">
                  <span className="text-slate-100 font-medium">{s.label}</span>
                  <span className="font-mono font-bold text-emerald-300">{s.score}%</span>
                </div>
              ))}
              {latestResume?.strengths?.[0] && (
                <p className="text-[11px] text-slate-300 leading-relaxed pt-1">
                  • {latestResume.strengths[0].replace(/^\[[^\]]+\]\s*/, '')}
                </p>
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-400">Complete evaluations to surface confirmed strengths.</p>
          )}
        </div>

        {/* Rose / Amber Card: Areas Below Target & Resume Gaps */}
        <div className="aurora-glass rounded-2xl p-5 border border-amber-400/25 bg-gradient-to-br from-rose-500/10 via-amber-500/5 to-transparent space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              Gaps & Target Areas (&lt;75%)
            </span>
          </div>
          {isNewCandidate ? (
            <p className="text-xs text-slate-400">No gaps scanned yet. Upload your resume to run diagnostics.</p>
          ) : (realWeaknesses.length > 0 || latestResume?.weaknesses?.length > 0) ? (
            <div className="space-y-2">
              {realWeaknesses.map((w, i) => (
                <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/20 text-xs">
                  <span className="text-slate-100 font-medium">{w.label}</span>
                  <span className={`font-mono font-bold ${w.score < 60 ? 'text-rose-300' : 'text-amber-300'}`}>{w.score}%</span>
                </div>
              ))}
              {latestResume?.missing_keywords?.length > 0 && (
                <p className="text-[11px] text-amber-200/90 leading-relaxed pt-1">
                  • Add keywords: {latestResume.missing_keywords.join(', ')}
                </p>
              )}
            </div>
          ) : (
            <p className="text-xs text-emerald-300">All evaluated dimensions are at or above 75%!</p>
          )}
        </div>

        {/* Violet / Cyan Card: Smart Next Actions */}
        <div className="aurora-glass rounded-2xl p-5 border border-violet-400/25 bg-gradient-to-br from-violet-500/10 via-cyan-500/5 to-transparent space-y-3">
          <span className="text-xs font-semibold text-violet-200 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-300" />
            Recommended Next Actions
          </span>
          <div className="space-y-2">
            {realNextSteps.map((step, i) => (
              <Link
                key={i}
                to={step.route || '/resume-analyzer'}
                className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] hover:border-cyan-400/40 text-xs text-slate-200 transition-all group"
              >
                <span className="truncate pr-2 font-medium group-hover:text-white">{step.title}</span>
                <ArrowRight className="w-3.5 h-3.5 text-cyan-300 shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            ))}
          </div>
        </div>

      </div>

      {/* BENTO ROW 4: MULTI-HUE RADAR & INTERACTIVE DIMENSION BREAKDOWN */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        
        <div className="lg:col-span-5 aurora-glass rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Target className="w-4 h-4 text-cyan-300" /> Skill & Resume Radar
              </h3>
              <p className="text-[11px] text-slate-400">
                {isNewCandidate ? 'Awaiting initial upload' : 'Strictly mapped to your resume & test logs'}
              </p>
            </div>
            <span className="text-[10px] px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-200 font-mono">
              7 Axes
            </span>
          </div>

          <div className="h-72 flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="58%" data={radarItems}>
                <defs>
                  <linearGradient id="auroraRadarFill" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#a855f7" stopOpacity={0.55} />
                    <stop offset="50%" stopColor="#06b6d4" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0.45} />
                  </linearGradient>
                </defs>
                <PolarGrid stroke="rgba(255,255,255,0.12)" />
                <PolarAngleAxis dataKey="subject" stroke="#cbd5e1" tick={{ fontSize: 10, fill: '#cbd5e1' }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="rgba(255,255,255,0.1)" tick={{ fontSize: 9, fill: '#64748b' }} />
                <Radar
                  name="Candidate"
                  dataKey="A"
                  stroke="#38bdf8"
                  strokeWidth={2}
                  fill="url(#auroraRadarFill)"
                  fillOpacity={isNewCandidate ? 0.1 : 0.75}
                />
              </RadarChart>
            </ResponsiveContainer>

            {isNewCandidate && (
              <div className="absolute inset-0 bg-[#070913]/75 backdrop-blur-sm flex flex-col items-center justify-center p-4 text-center rounded-2xl space-y-2">
                <Compass className="w-7 h-7 text-cyan-400" />
                <span className="text-xs font-semibold text-white">Radar awaiting baseline resume</span>
                <p className="text-[11px] text-slate-400 max-w-xs">Upload your resume to illuminate your skill footprint.</p>
                <Link to="/resume-analyzer" className="text-xs font-semibold text-cyan-300 hover:underline pt-1 inline-flex items-center gap-1">
                  <span>Upload resume</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 aurora-glass rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <div>
              <h3 className="text-sm font-bold text-white">Dimension Breakdown</h3>
              <p className="text-[11px] text-slate-400">Click any evaluated card to view exact resume checks & generate drills</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {weaknessData?.categories?.map((cat, idx) => {
              const isCatPending = isNewCandidate || !cat.evaluated;
              const barColor = isCatPending
                ? 'from-slate-600 to-slate-600'
                : cat.score >= 80
                  ? 'from-emerald-400 to-cyan-400'
                  : cat.score >= 65
                    ? 'from-amber-400 to-orange-400'
                    : 'from-rose-400 to-fuchsia-500';
              return (
                <div
                  key={idx}
                  onClick={() => !isCatPending && setSelectedCategoryModal(cat)}
                  className={`p-4 rounded-2xl bg-white/[0.04] border border-white/[0.09] transition-all space-y-2.5 ${
                    isCatPending
                      ? 'opacity-65 cursor-default'
                      : 'hover:bg-white/[0.08] hover:border-cyan-400/35 cursor-pointer group'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white group-hover:text-cyan-300 transition-colors">
                      {cat.name}
                    </span>
                    <div className="flex items-center gap-1 font-mono text-xs font-bold">
                      <span className={isCatPending ? 'text-slate-500' : getScoreColor(cat.score)}>
                        {isCatPending ? 'Pending' : `${cat.score}%`}
                      </span>
                      {!isCatPending && <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-300" />}
                    </div>
                  </div>

                  <div className="w-full h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${barColor} transition-all duration-700`}
                      style={{ width: `${isCatPending ? 0 : cat.score}%` }}
                    />
                  </div>

                  <span className="text-[11px] text-slate-400 font-mono block truncate">
                    {isCatPending ? 'Not evaluated yet' : (cat.weakest_topic || cat.status)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* BENTO ROW 5: CONDITIONAL PRACTICE PLAN OR COLORFUL AREA TRAJECTORY */}
      {(activePlan || (improvementHistory?.chart_data?.length > 1)) && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {activePlan && (
            <div className={`${improvementHistory?.chart_data?.length > 1 ? 'lg:col-span-7' : 'lg:col-span-12'} aurora-glass rounded-3xl p-6 space-y-4`}>
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-emerald-400" /> 7-Day Targeted Practice Plan
                  </h3>
                  <p className="text-[11px] text-slate-400 font-mono">
                    Targeting: {activePlan.weakness_topic} ({activePlan.weakness_category})
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-mono">
                  {activePlan.completed_days?.length || 0}/7 Done
                </span>
              </div>

              <div className="space-y-2.5">
                {activePlan.days_plan?.map((d) => {
                  const isCompleted = activePlan.completed_days?.includes(d.day);
                  return (
                    <div
                      key={d.day}
                      onClick={() => handleToggleDay(activePlan.id, d.day, isCompleted)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                        isCompleted
                          ? 'bg-emerald-500/10 border-emerald-400/30 opacity-75'
                          : 'bg-white/[0.04] border-white/[0.08] hover:border-cyan-400/35'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-4 h-4 rounded-md border mt-0.5 flex items-center justify-center shrink-0 transition-colors ${
                          isCompleted ? 'bg-gradient-to-r from-emerald-400 to-cyan-400 border-transparent text-slate-950' : 'border-white/30 bg-white/[0.04]'
                        }`}>
                          {isCompleted && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono text-cyan-300">Day {d.day}</span>
                            <h5 className={`text-xs font-semibold ${isCompleted ? 'line-through text-slate-400' : 'text-white'}`}>{d.title}</h5>
                          </div>
                          <p className="text-[11px] text-slate-300 leading-relaxed">{d.description}</p>
                        </div>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono shrink-0">{d.estimated_minutes}m</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {improvementHistory?.chart_data?.length > 1 && (
            <div className={`${activePlan ? 'lg:col-span-5' : 'lg:col-span-12'} aurora-glass rounded-3xl p-6 space-y-4`}>
              <div className="border-b border-white/[0.08] pb-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-cyan-300" /> Readiness Trajectory
                </h3>
                <p className="text-[11px] text-slate-400">Real snapshot progression across sessions</p>
              </div>
              <div className="h-56 p-3 bg-black/25 rounded-2xl border border-white/[0.08]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={improvementHistory.chart_data}>
                    <defs>
                      <linearGradient id="readinessAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.45} />
                        <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="dsaAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#34d399" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#34d399" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                    <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 10 }} />
                    <YAxis domain={[0, 100]} stroke="#94a3b8" tick={{ fontSize: 10 }} />
                    <Tooltip contentStyle={{ backgroundColor: 'rgba(12, 16, 32, 0.95)', borderColor: 'rgba(56, 189, 248, 0.35)', borderRadius: '12px', fontSize: '11px' }} />
                    <Area type="monotone" dataKey="readiness" stroke="#38bdf8" strokeWidth={2.5} fill="url(#readinessAreaGrad)" dot={{ fill: '#38bdf8', r: 3.5 }} />
                    <Area type="monotone" dataKey="dsa" stroke="#34d399" strokeWidth={2} fill="url(#dsaAreaGrad)" dot={{ fill: '#34d399', r: 3 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}

      {/* DIMENSION INSPECTION MODAL */}
      {selectedCategoryModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setSelectedCategoryModal(null)}
        >
          <div
            className="w-full max-w-lg aurora-glass border border-cyan-400/30 rounded-3xl p-6 space-y-4 shadow-[0_25px_70px_rgba(0,0,0,0.75)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-white/[0.1] pb-3">
              <div>
                <span className="text-[10px] font-mono uppercase text-cyan-300">Dimension Inspection</span>
                <h3 className="text-lg font-bold text-white flex items-center gap-2.5">
                  <span>{selectedCategoryModal.name}</span>
                  <span className={`font-mono text-sm px-2.5 py-0.5 rounded-full bg-white/[0.08] ${getScoreColor(selectedCategoryModal.score)}`}>
                    {selectedCategoryModal.score}%
                  </span>
                </h3>
              </div>
              <button
                onClick={() => setSelectedCategoryModal(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.08]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {selectedCategoryModal.diagnostic}
            </p>

            {selectedCategoryModal.subtopics?.length > 0 && (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {selectedCategoryModal.subtopics.map((sub, i) => (
                  <div key={i} className="p-3 rounded-xl bg-white/[0.05] border border-white/[0.08] space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-white">{sub.topic}</span>
                      <span className={`font-mono font-bold ${getScoreColor(sub.score)}`}>{sub.status} ({sub.score}%)</span>
                    </div>
                    {sub.detail && <p className="text-[11px] text-slate-400">{sub.detail}</p>}
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-white/[0.1]">
              <button
                onClick={() => setSelectedCategoryModal(null)}
                className="btn-secondary text-xs py-2 px-4"
              >
                Close
              </button>
              <button
                onClick={() => handleGeneratePractice(
                  selectedCategoryModal.name,
                  selectedCategoryModal.weakest_topic || selectedCategoryModal.name,
                  selectedCategoryModal.score
                )}
                className="btn-primary text-xs py-2 px-4"
              >
                Generate 7-Day Plan
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
