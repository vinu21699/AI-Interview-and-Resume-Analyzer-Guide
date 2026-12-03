import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import {
  FileText, TrendingUp, Target, ArrowRight, ShieldCheck,
  ShieldAlert, ChevronRight, RefreshCw, BookOpen, Check,
  Sparkles, UploadCloud, Compass, X, CheckCircle2, AlertCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  CartesianGrid
} from 'recharts';
import api from '../services/api';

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
    if (score >= 75) return 'text-emerald-400';
    if (score >= 60) return 'text-amber-400';
    return 'text-rose-400';
  };

  return (
    <div className="p-6 sm:p-8 space-y-6 max-w-6xl mx-auto font-sans">
      
      {/* Clean Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono text-[#85858b]">
            <span>Candidate workspace</span>
            <span>•</span>
            <span className="text-emerald-400">Target: {user?.preferred_job_role || 'Software Engineer'}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-medium tracking-tight text-[#ededed]">
            Resume & readiness overview
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={loadDashboardData}
            disabled={loading}
            className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <Link
            to="/resume-analyzer"
            className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#0f0f10] text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>{latestResume ? 'Upload new resume' : 'Upload resume'}</span>
          </Link>
        </div>
      </div>

      {/* Fresh New Customer Welcome Banner */}
      {isNewCandidate && (
        <div className="p-6 rounded-xl bg-gradient-to-r from-emerald-500/10 via-[#19191b] to-[#19191b] border border-emerald-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <span className="text-xs font-mono text-emerald-400 uppercase font-semibold">New Candidate Onboarding</span>
              <h2 className="text-base font-semibold text-white">Welcome, {user?.name || user?.email?.split('@')[0]}!</h2>
              <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
                Upload your resume first so we can extract your real skills, audit ATS parsability, and tailor your interview readiness dashboard.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/resume-analyzer"
              className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              <span>Upload first resume</span>
            </Link>
            <Link
              to="/project-defense"
              className="px-4 py-2 rounded-lg bg-[#272727] hover:bg-[#313131] text-white text-xs font-semibold border border-white/[0.08] transition-colors flex items-center gap-1.5"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-purple-400" />
              <span>Project defense</span>
            </Link>
          </div>
        </div>
      )}

      {/* SECTION 1: ACTIVE UPLOADED RESUME SUMMARY (Directly from uploaded resume) */}
      {latestResume && (
        <div className="bg-[#19191b] border border-white/[0.08] rounded-xl p-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-[#232325] border border-white/[0.08] flex items-center justify-center text-emerald-400 shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#85858b]">Active uploaded resume</span>
                  {latestResume.grade && (
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 text-[10px] font-mono">
                      {latestResume.grade}
                    </span>
                  )}
                </div>
                <h2 className="text-base font-semibold text-white font-mono break-all">
                  {latestResume.filename}
                </h2>
                <p className="text-xs text-[#85858b]">
                  ATS Score: <span className="text-white font-mono">{latestResume.ats_score}/100</span>
                  {latestResume.total_checks_count > 0 && (
                    <> • Checks passed: <span className="text-white font-mono">{latestResume.passed_checks_count}/{latestResume.total_checks_count}</span></>
                  )}
                  {stats?.total_resumes > 1 && (
                    <> • Showing latest of {stats.total_resumes} uploads</>
                  )}
                </p>
              </div>
            </div>

            <Link
              to="/resume-analyzer"
              className="btn-secondary text-xs py-1.5 px-3 inline-flex items-center gap-1.5 shrink-0"
            >
              <span>Inspect full ATS report</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Detected Skills from Uploaded Resume */}
          <div className="space-y-2">
            <span className="text-[11px] font-mono text-[#85858b] uppercase tracking-wider block">
              Skills detected in your uploaded resume ({detectedSkillsList.length})
            </span>
            {detectedSkillsList.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {detectedSkillsList.map((item, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-md bg-[#232325] border border-white/[0.08] text-xs text-slate-200 font-mono"
                  >
                    {item.skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#85858b]">
                No technical skills keywords were indexed from this file. Consider listing a dedicated Technical Skills section.
              </p>
            )}
          </div>

          {/* Real Resume Strengths vs Resume Gaps */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div className="p-4 rounded-lg bg-[#232325] border border-white/[0.08] space-y-2">
              <span className="text-xs font-mono text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Verified in resume
              </span>
              {latestResume.strengths?.length > 0 ? (
                <ul className="space-y-1.5 text-xs text-[#a1a1a6]">
                  {latestResume.strengths.slice(0, 3).map((item, i) => (
                    <li key={i} className="leading-relaxed">• {item.replace(/^\[[^\]]+\]\s*/, '')}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#85858b]">No strengths recorded yet.</p>
              )}
            </div>

            <div className="p-4 rounded-lg bg-[#232325] border border-white/[0.08] space-y-2">
              <span className="text-xs font-mono text-amber-400 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" />
                Resume improvement gaps
              </span>
              {(latestResume.weaknesses?.length > 0 || latestResume.missing_keywords?.length > 0) ? (
                <ul className="space-y-1.5 text-xs text-[#a1a1a6]">
                  {latestResume.weaknesses?.slice(0, 2).map((item, i) => (
                    <li key={i} className="leading-relaxed">• {item.replace(/^\[[^\]]+\]\s*/, '')}</li>
                  ))}
                  {latestResume.missing_keywords?.length > 0 && (
                    <li className="leading-relaxed text-amber-300/90">
                      • Missing keywords: {latestResume.missing_keywords.join(', ')}
                    </li>
                  )}
                </ul>
              ) : (
                <p className="text-xs text-emerald-400/90">No major gaps flagged in your latest upload.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: PLACEMENT READINESS SCORECARD */}
      <div className="bg-[#19191b] border border-white/[0.08] rounded-xl p-6 space-y-6">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 border-b border-white/[0.08] pb-6">
          <div className="flex items-center gap-5">
            <div className="w-24 h-24 rounded-lg bg-[#232325] border border-white/[0.08] flex flex-col items-center justify-center shrink-0">
              <span className="text-3xl font-medium text-[#ededed] font-mono tabular-nums leading-none">
                {isNewCandidate ? '--' : readinessScore}
              </span>
              <span className="text-[10px] text-[#85858b] font-mono mt-1">/ 100</span>
              <span className={`mt-1 px-1.5 py-0.5 rounded text-[9px] font-mono ${
                isNewCandidate ? 'bg-[#272727] text-slate-400' : 'bg-emerald-500/15 text-emerald-400'
              }`}>
                {readinessVerdict}
              </span>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-mono text-[#85858b] uppercase tracking-wider">Placement readiness index</span>
              <h2 className="text-lg font-medium text-[#ededed]">
                {isNewCandidate ? 'Preparation readiness: Baseline pending' : `Readiness: ${readinessScore}/100`}
              </h2>
              <p className="text-xs text-[#a1a1a6] max-w-lg leading-relaxed">
                {isNewCandidate
                  ? 'No assessments recorded yet. Upload a resume or take an interview to calculate readiness.'
                  : `Computed across ${readinessData?.evaluated_count || 0} of ${readinessData?.total_dimensions || 6} evaluated modules. Unattempted modules remain Pending until tested.`}
              </p>
            </div>
          </div>

          {/* 6 Real Pillars */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 w-full lg:w-auto shrink-0">
            {breakdownEntries.map(([label, info], idx) => {
              const isPending = isNewCandidate || !info?.evaluated;
              return (
                <div key={idx} className="bg-[#232325] border border-white/[0.08] px-3 py-2.5 rounded-lg text-center min-w-[116px]">
                  <span className="text-[11px] text-[#85858b] block font-mono whitespace-nowrap" title={label}>{label}</span>
                  <strong className={`text-sm font-mono tabular-nums ${isPending ? 'text-slate-500' : getScoreColor(info.score)}`}>
                    {isPending ? 'Pending' : `${info.score}%`}
                  </strong>
                  <span className="text-[9px] text-[#6e6e73] font-mono block">{info?.weight}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dynamic Highlights Row (No hardcoded fake metrics) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          
          {/* Weak Areas (< 75% ONLY) */}
          <div className="p-3.5 rounded-lg bg-[#232325] border border-white/[0.08] space-y-2">
            <span className="text-[11px] font-mono text-rose-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
              Areas below target (&lt;75%)
            </span>
            {isNewCandidate ? (
              <p className="text-[11px] text-[#85858b] font-mono">Upload a resume or complete a test first.</p>
            ) : realWeaknesses.length > 0 ? (
              <div className="space-y-1.5 font-mono text-[11px]">
                {realWeaknesses.map((w, i) => (
                  <div key={i} className="flex justify-between items-center text-[#a1a1a6]">
                    <span>{w.label}</span>
                    <span className={w.score < 60 ? 'text-rose-400' : 'text-amber-400'}>{w.score}%</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-emerald-400/90 font-mono">
                All evaluated areas are 75% or above.
              </p>
            )}
          </div>

          {/* Confirmed Strengths (>= 75% ONLY) */}
          <div className="p-3.5 rounded-lg bg-[#232325] border border-white/[0.08] space-y-2">
            <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              Verified strengths (&ge;75%)
            </span>
            {isNewCandidate ? (
              <p className="text-[11px] text-[#85858b] font-mono">Awaiting baseline assessment.</p>
            ) : realStrengths.length > 0 ? (
              <div className="space-y-1.5 font-mono text-[11px]">
                {realStrengths.map((s, i) => (
                  <div key={i} className="flex justify-between items-center text-[#a1a1a6]">
                    <span>{s.label}</span>
                    <span className="text-emerald-400">{s.score}%</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-[#85858b] font-mono">Complete evaluations to confirm strengths.</p>
            )}
          </div>

          {/* Dynamic Recommended Next Steps */}
          <div className="p-3.5 rounded-lg bg-[#232325] border border-white/[0.08] space-y-2">
            <span className="text-[11px] font-mono text-[#ededed] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              Recommended next steps
            </span>
            <div className="space-y-1.5 text-[#a1a1a6] text-[11px]">
              {realNextSteps.map((step, i) => (
                <Link key={i} to={step.route || '/resume-analyzer'} className="flex items-center gap-1.5 hover:text-white transition-colors">
                  <ArrowRight className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span className="truncate">{step.title}</span>
                </Link>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* SECTION 3: SKILL & ASSESSMENT RADAR */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-[#19191b] border border-white/[0.08] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <div>
              <h3 className="text-sm font-medium text-[#ededed] flex items-center gap-2">
                <Target className="w-4 h-4 text-purple-400" /> Skill & resume radar
              </h3>
              <p className="text-[11px] text-[#85858b]">
                {isNewCandidate ? 'Awaiting initial assessment data' : 'Derived strictly from uploaded resume & tests'}
              </p>
            </div>
            <span className="text-[11px] px-2 py-0.5 rounded bg-[#232325] border border-white/[0.08] text-[#85858b] font-mono">
              7 axes
            </span>
          </div>

          <div className="h-64 flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="58%" data={radarItems}>
                <PolarGrid stroke="#2c2c30" />
                <PolarAngleAxis dataKey="subject" stroke="#85858b" tick={{ fontSize: 10 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#2c2c30" />
                <Radar name="Candidate" dataKey="A" stroke="#10b981" fill="#10b981" fillOpacity={isNewCandidate ? 0.05 : 0.22} />
              </RadarChart>
            </ResponsiveContainer>
            
            {isNewCandidate && (
              <div className="absolute inset-0 bg-[#19191b]/80 backdrop-blur-[2px] flex flex-col items-center justify-center p-4 text-center rounded-lg space-y-2">
                <Compass className="w-6 h-6 text-slate-500" />
                <span className="text-xs font-medium text-slate-200">Radar awaiting baseline data</span>
                <p className="text-[11px] text-slate-400 max-w-xs">Upload your resume to populate ATS, skills, experience, and project dimensions.</p>
                <Link to="/resume-analyzer" className="text-xs font-mono text-emerald-400 hover:underline pt-1 flex items-center gap-1">
                  <span>Upload resume</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 bg-[#19191b] border border-white/[0.08] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <h3 className="text-sm font-medium text-[#ededed]">Dimension breakdown</h3>
            <span className="text-[11px] text-[#85858b] font-mono">
              {isNewCandidate ? 'Pending assessment' : 'Click evaluated card to inspect'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {weaknessData?.categories?.map((cat, idx) => {
              const isCatPending = isNewCandidate || !cat.evaluated;
              return (
                <div
                  key={idx}
                  onClick={() => !isCatPending && setSelectedCategoryModal(cat)}
                  className={`p-3 rounded-lg bg-[#232325] border border-white/[0.08] transition-colors flex items-center justify-between group ${
                    isCatPending ? 'opacity-70 cursor-default' : 'hover:border-white/[0.16] cursor-pointer'
                  }`}
                >
                  <div className="space-y-0.5 min-w-0 pr-2">
                    <div className="flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        isCatPending ? 'bg-slate-500' : (cat.score >= 75 ? 'bg-emerald-400' : cat.score >= 60 ? 'bg-amber-400' : 'bg-rose-500')
                      }`} />
                      <span className="text-xs font-medium text-[#ededed] group-hover:text-emerald-400 transition-colors truncate">
                        {cat.name}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#85858b] font-mono block truncate">
                      {isCatPending ? 'Status: Pending' : (cat.weakest_topic || cat.status)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 font-mono text-xs shrink-0">
                    <span className={isCatPending ? 'text-slate-500' : getScoreColor(cat.score)}>
                      {isCatPending ? 'Pending' : `${cat.score}%`}
                    </span>
                    {!isCatPending && <ChevronRight className="w-3.5 h-3.5 text-[#85858b]" />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* SECTION 4: ACTIVE PRACTICE PLAN OR REAL TRAJECTORY (Only when present, no fake deltas) */}
      {(activePlan || (improvementHistory?.chart_data?.length > 1)) && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {activePlan && (
            <div className={`${improvementHistory?.chart_data?.length > 1 ? 'lg:col-span-7' : 'lg:col-span-12'} bg-[#19191b] border border-white/[0.08] rounded-xl p-5 space-y-3`}>
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                <div>
                  <h3 className="text-sm font-medium text-[#ededed] flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-emerald-400" /> 7-day personalized practice plan
                  </h3>
                  <p className="text-[11px] text-[#85858b] font-mono">
                    Targeting: {activePlan.weakness_topic} ({activePlan.weakness_category})
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded bg-[#232325] border border-white/[0.08] text-emerald-400 text-[11px] font-mono">
                  {activePlan.completed_days?.length || 0}/7 completed
                </span>
              </div>

              <div className="space-y-2">
                {activePlan.days_plan?.map((d) => {
                  const isCompleted = activePlan.completed_days?.includes(d.day);
                  return (
                    <div
                      key={d.day}
                      onClick={() => handleToggleDay(activePlan.id, d.day, isCompleted)}
                      className={`p-3 rounded-lg border transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                        isCompleted
                          ? 'bg-[#19191b] border-emerald-500/30 opacity-70'
                          : 'bg-[#232325] border-white/[0.08] hover:border-white/[0.16]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <div className={`w-4 h-4 rounded border mt-0.5 flex items-center justify-center shrink-0 transition-colors ${
                          isCompleted ? 'bg-emerald-500 border-emerald-500 text-[#0f0f10]' : 'border-white/[0.2] bg-[#19191b]'
                        }`}>
                          {isCompleted && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono text-[#85858b]">Day {d.day}</span>
                            <h5 className={`text-xs font-medium ${isCompleted ? 'line-through text-[#85858b]' : 'text-[#ededed]'}`}>{d.title}</h5>
                          </div>
                          <p className="text-[11px] text-[#a1a1a6] leading-relaxed">{d.description}</p>
                        </div>
                      </div>
                      <span className="text-[10px] text-[#85858b] font-mono shrink-0">{d.estimated_minutes}m</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {improvementHistory?.chart_data?.length > 1 && (
            <div className={`${activePlan ? 'lg:col-span-5' : 'lg:col-span-12'} bg-[#19191b] border border-white/[0.08] rounded-xl p-5 space-y-3`}>
              <div className="border-b border-white/[0.08] pb-3">
                <h3 className="text-sm font-medium text-[#ededed] flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-400" /> Readiness history
                </h3>
                <p className="text-[11px] text-[#85858b]">Recorded snapshot progression across assessments</p>
              </div>
              <div className="h-52 p-2 bg-[#232325] rounded-lg border border-white/[0.08]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={improvementHistory.chart_data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2c2c30" />
                    <XAxis dataKey="name" stroke="#85858b" tick={{ fontSize: 10 }} />
                    <YAxis domain={[0, 100]} stroke="#85858b" tick={{ fontSize: 10 }} />
                    <Tooltip contentStyle={{ backgroundColor: '#19191b', borderColor: 'rgba(237,237,237,0.08)', borderRadius: '8px', fontSize: '11px' }} />
                    <Line type="monotone" dataKey="readiness" stroke="#ededed" strokeWidth={1.5} dot={{ fill: '#ededed', r: 3 }} />
                    <Line type="monotone" dataKey="dsa" stroke="#10b981" strokeWidth={1.5} dot={{ fill: '#10b981', r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}

      {/* CATEGORY INSPECTION MODAL */}
      {selectedCategoryModal && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedCategoryModal(null)}
        >
          <div
            className="w-full max-w-lg bg-[#19191b] border border-white/[0.12] rounded-xl p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-white/[0.08] pb-3">
              <div>
                <span className="text-[10px] font-mono uppercase text-[#85858b]">Dimension inspection</span>
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <span>{selectedCategoryModal.name}</span>
                  <span className={`font-mono text-sm ${getScoreColor(selectedCategoryModal.score)}`}>
                    {selectedCategoryModal.score}%
                  </span>
                </h3>
              </div>
              <button
                onClick={() => setSelectedCategoryModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#a1a1a6] leading-relaxed">
              {selectedCategoryModal.diagnostic}
            </p>

            {selectedCategoryModal.subtopics?.length > 0 && (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {selectedCategoryModal.subtopics.map((sub, i) => (
                  <div key={i} className="p-3 rounded-lg bg-[#232325] border border-white/[0.08] space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-white">{sub.topic}</span>
                      <span className={`font-mono ${getScoreColor(sub.score)}`}>{sub.status} ({sub.score}%)</span>
                    </div>
                    {sub.detail && <p className="text-[11px] text-[#85858b]">{sub.detail}</p>}
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-white/[0.08]">
              <button
                onClick={() => setSelectedCategoryModal(null)}
                className="btn-secondary text-xs py-1.5 px-3"
              >
                Close
              </button>
              <button
                onClick={() => handleGeneratePractice(
                  selectedCategoryModal.name,
                  selectedCategoryModal.weakest_topic || selectedCategoryModal.name,
                  selectedCategoryModal.score
                )}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#0f0f10] text-xs font-semibold transition-colors"
              >
                Generate 7-day plan
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
