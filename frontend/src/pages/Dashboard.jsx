import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  Target,
  ArrowRight,
  AlertTriangle,
  Upload,
  Flame,
  X,
  ChevronRight,
  Clock,
  BarChart3,
  ShieldCheck,
  Zap,
  Compass,
  Check,
  Terminal,
} from 'lucide-react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const CircularReadinessRing = ({ score = 0, size = 160, strokeWidth = 12 }) => {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safeScore / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0 rounded-2xl bg-[#0E121B] border border-slate-700 p-2"
      style={{ width: size + 16, height: size + 16 }}
    >
      <svg width={size} height={size} className="-rotate-90 relative z-10">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#1E293B"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#3B82F6"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{
            transition: 'stroke-dashoffset 0.8s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
        <span className="font-display text-4xl font-bold tracking-tight text-white leading-none">
          {Math.round(safeScore)}
        </span>
        <span className="text-xs font-mono font-semibold text-slate-400 mt-1.5">
          / 100 INDEX
        </span>
      </div>
    </div>
  );
};

const ExecTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-[#131822] border border-slate-600 rounded-xl px-4 py-3 shadow-xl">
      <p className="text-xs font-mono font-semibold uppercase text-[#60A5FA] mb-1.5">
        {label || payload[0]?.payload?.name}
      </p>
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 text-sm text-white">
          <span className="text-slate-300 capitalize">{entry.name || entry.dataKey}:</span>
          <span className="font-mono font-bold text-[#10B981]">
            {Math.round(Number(entry.value) || 0)}%
          </span>
        </div>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const { user } = useAuth();
  const { addToast } = useNotification();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [readinessData, setReadinessData] = useState(null);
  const [weaknessData, setWeaknessData] = useState(null);
  const [activePlan, setActivePlan] = useState(null);
  const [historyData, setHistoryData] = useState([]);
  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [togglingDay, setTogglingDay] = useState(null);
  const [selectedCategoryModal, setSelectedCategoryModal] = useState(null);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const [statsRes, readinessRes, weaknessRes, plansRes, historyRes] = await Promise.allSettled([
        api.get('/resume/my-stats'),
        api.get('/readiness/score'),
        api.get('/readiness/weakness-radar'),
        api.get('/readiness/practice-plans'),
        api.get('/readiness/improvement-history'),
      ]);

      if (statsRes.status === 'fulfilled') setStats(statsRes.value.data);
      if (readinessRes.status === 'fulfilled') setReadinessData(readinessRes.value.data);
      if (weaknessRes.status === 'fulfilled') setWeaknessData(weaknessRes.value.data);
      if (plansRes.status === 'fulfilled') {
        const plans = plansRes.value.data;
        if (Array.isArray(plans) && plans.length > 0) setActivePlan(plans[0]);
        else if (plans && Array.isArray(plans.plans) && plans.plans.length > 0) setActivePlan(plans.plans[0]);
        else setActivePlan(null);
      }
      if (historyRes.status === 'fulfilled') {
        const chart = historyRes.value.data?.chart_data;
        setHistoryData(Array.isArray(chart) ? chart : []);
      }
    } catch {
      addToast('Failed to load workspace telemetry.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleGeneratePractice = async (categoryObj) => {
    const targetCategory =
      categoryObj?.name ||
      weaknessData?.categories?.find((c) => c.evaluated && c.score < 75)?.name ||
      weaknessData?.categories?.[0]?.name;

    if (!targetCategory) {
      addToast('Upload a resume or complete an evaluation first.', 'error');
      return;
    }

    const chosenCat =
      categoryObj ||
      weaknessData?.categories?.find((c) => c.name === targetCategory) ||
      { name: targetCategory, score: 50, weakest_topic: targetCategory };

    try {
      setGeneratingPlan(true);
      const res = await api.post('/readiness/personalized-practice', {
        weakness_category: chosenCat.name,
        weakness_topic: chosenCat.weakest_topic || chosenCat.name,
        current_score: Math.round(chosenCat.score || 50),
      });
      if (res.data) {
        setActivePlan(res.data);
        addToast(`Generated 7-day drill for ${chosenCat.name}.`, 'success');
      }
      setSelectedCategoryModal(null);
    } catch (err) {
      addToast(err.response?.data?.detail || 'Could not generate practice plan.', 'error');
    } finally {
      setGeneratingPlan(false);
    }
  };

  const handleToggleDay = async (dayNumber) => {
    if (!activePlan?.id) return;
    const completedList = activePlan.completed_days || [];
    const isAlreadyDone = completedList.includes(dayNumber);
    try {
      setTogglingDay(dayNumber);
      const res = await api.post('/readiness/practice-progress', {
        plan_id: activePlan.id,
        day_number: dayNumber,
        completed: !isAlreadyDone,
      });
      if (res.data?.completed_days) {
        setActivePlan((prev) => ({ ...prev, completed_days: res.data.completed_days }));
      } else {
        setActivePlan((prev) => {
          const current = prev.completed_days || [];
          const next = isAlreadyDone ? current.filter((d) => d !== dayNumber) : [...current, dayNumber];
          return { ...prev, completed_days: next };
        });
      }
      addToast(!isAlreadyDone ? `Day ${dayNumber} completed.` : `Day ${dayNumber} reopened.`, 'success');
    } catch {
      addToast('Failed to save drill progress.', 'error');
    } finally {
      setTogglingDay(null);
    }
  };

  const latestResume = stats?.latest_resume || null;
  const placementReadiness = readinessData?.placement_readiness ?? 0;
  const verdict = readinessData?.verdict || (latestResume ? 'Calibrating' : 'New Candidate');
  const evaluatedCount = readinessData?.evaluated_count ?? 0;
  const totalDimensions = readinessData?.total_dimensions ?? 6;
  const breakdownEntries = Object.entries(readinessData?.breakdown || {});
  const verifiedStrengths = readinessData?.strengths || [];
  const priorityDeficits = readinessData?.weaknesses || [];
  const nextSteps = readinessData?.next_steps || [];

  const radarCategories = weaknessData?.categories || [];
  const radarChartData = radarCategories.map((cat) => ({
    subject: cat.name,
    score: cat.evaluated ? Math.round(cat.score || 0) : 0,
    fullMark: 100,
    evaluated: cat.evaluated,
  }));

  const resumeSectionMetrics = latestResume
    ? [
        { label: 'Formatting', value: latestResume.formatting_score },
        { label: 'Keywords', value: latestResume.keywords_score },
        { label: 'Skills', value: latestResume.skills_score },
        { label: 'Experience', value: latestResume.experience_score },
        { label: 'Projects', value: latestResume.projects_score },
        { label: 'Grammar', value: latestResume.grammar_score },
      ].filter((m) => typeof m.value === 'number')
    : [];

  const skillGroups = Object.entries(latestResume?.grouped_skills || {});

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="exec-card p-8 h-40" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 exec-card p-8 h-72" />
          <div className="lg:col-span-7 exec-card p-8 h-72" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-10">
      {/* ─── COMMAND HEADER ─── */}
      <section className="exec-card p-7 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-md bg-[#1A2130] border border-slate-700 text-xs font-mono font-semibold uppercase tracking-wider text-[#60A5FA]">
            <Terminal className="w-4 h-4" />
            <span>Candidate Telemetry Command</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
            Welcome back, {user?.full_name || user?.name || 'Candidate'}
          </h1>
          <p className="text-base text-slate-300 leading-relaxed">
            Every figure below reflects your uploaded resume and live assessment runs—zero synthetic benchmarks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link to="/resume-analyzer" className="exec-btn-primary inline-flex items-center gap-2 px-6 py-3 text-sm sm:text-base">
            <Upload className="w-4 h-4" />
            <span>{latestResume ? 'Re-Audit Resume' : 'Upload Resume'}</span>
          </Link>
          <Link to="/mock-interview" className="exec-btn-steel inline-flex items-center gap-2 px-5 py-3 text-sm sm:text-base">
            <Flame className="w-4 h-4 text-[#3B82F6]" />
            <span>Mock Interview</span>
          </Link>
        </div>
      </section>

      {/* ─── READINESS INDEX + ACTIVE UPLOADED RESUME ─── */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-5 exec-card p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-6">
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-slate-400">Overall Readiness</p>
                <h2 className="font-display text-2xl font-bold text-white mt-0.5">Placement Index</h2>
              </div>
              <span className="px-3.5 py-1.5 rounded-lg text-sm font-mono font-bold bg-[#1A2130] text-[#60A5FA] border border-slate-700">
                {evaluatedCount}/{totalDimensions} Pillars
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-6">
              <CircularReadinessRing score={placementReadiness} />
              <div className="space-y-2 text-center sm:text-left flex-1">
                <div>
                  <span className="text-xs font-mono uppercase tracking-wider text-slate-400">Verdict</span>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5">{verdict}</p>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {readinessData?.is_new_candidate
                    ? 'Upload your resume and run an evaluation session to unlock pillar weighting.'
                    : 'Weighted across Resume ATS, DSA Coding, SQL, Technical Interview, Projects, and Communication.'}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-6 pt-5 border-t border-slate-800">
            {breakdownEntries.length > 0 ? (
              breakdownEntries.map(([label, item]) => {
                const isEvaluated = item?.evaluated;
                const val = Math.round(item?.score ?? 0);
                return (
                  <div key={label} className="exec-panel p-3.5">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold text-slate-200 truncate">{label}</span>
                      <span className="text-xs font-mono text-slate-400">{item?.weight || ''}</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <span className={`text-lg font-mono font-bold ${isEvaluated ? (val >= 75 ? 'text-[#10B981]' : 'text-[#60A5FA]') : 'text-slate-500'}`}>
                        {isEvaluated ? `${val}%` : 'Pending'}
                      </span>
                      <span className={`w-2.5 h-2.5 rounded-full ${!isEvaluated ? 'bg-slate-700' : val >= 75 ? 'bg-[#10B981]' : 'bg-[#3B82F6]'}`} />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-full exec-panel p-4 text-center text-sm text-slate-400">
                No pillar records found yet.
              </div>
            )}
          </div>
        </section>

        {/* Active Uploaded Resume Dossier */}
        <section className="xl:col-span-7 exec-card p-6 sm:p-7 flex flex-col justify-between">
          {latestResume ? (
            <>
              <div>
                <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-[#3B82F6] text-white flex items-center justify-center shrink-0">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="text-xs font-mono uppercase tracking-wider text-[#60A5FA]">
                          Active Uploaded Resume
                        </span>
                        {latestResume.grade && (
                          <span className="px-3 py-0.5 rounded-md text-xs font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            Grade {latestResume.grade}
                          </span>
                        )}
                      </div>
                      <h2 className="font-display text-2xl sm:text-3xl font-bold text-white truncate mt-0.5">
                        {latestResume.filename}
                      </h2>
                      <p className="text-sm text-slate-300 mt-0.5">
                        {stats?.total_resumes || 1} dossier{stats?.total_resumes === 1 ? '' : 's'} saved
                        {latestResume.percentile_text ? ` · ${latestResume.percentile_text}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="exec-panel px-5 py-3 text-right shrink-0">
                    <span className="text-xs font-mono uppercase text-slate-400 block">ATS Score</span>
                    <span className="font-display text-3xl sm:text-4xl font-bold text-[#10B981]">
                      {Math.round(latestResume.ats_score || 0)}%
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="exec-panel p-4 mb-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-200">
                    <span className="font-semibold">{latestResume.total_checks_count || 27}-Point Structural Check</span>
                    <div className="flex items-center gap-3 text-xs font-mono font-bold">
                      <span className="text-[#10B981]">{latestResume.passed_checks_count ?? 0} Passed</span>
                      <span className="text-[#60A5FA]">{latestResume.warning_checks_count ?? 0} Warn</span>
                      <span className="text-rose-400">{latestResume.critical_checks_count ?? 0} Critical</span>
                    </div>
                  </div>
                  <div className="h-3 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#3B82F6] transition-all duration-700"
                      style={{ width: `${Math.min(100, Math.max(0, latestResume.ats_score || 0))}%` }}
                    />
                  </div>
                </div>

                {resumeSectionMetrics.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 mb-5">
                    {resumeSectionMetrics.map((m) => (
                      <div key={m.label} className="exec-panel px-3 py-2.5 text-center">
                        <div className="text-xs font-medium text-slate-400 truncate">{m.label}</div>
                        <div className="font-mono text-base font-bold text-white mt-0.5">
                          {Math.round(m.value)}%
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {skillGroups.length > 0 && (
                  <div className="space-y-2.5">
                    <span className="text-xs font-mono uppercase tracking-wider text-slate-400 block">
                      Extracted Resume Capabilities
                    </span>
                    <div className="flex flex-wrap gap-2 max-h-28 overflow-y-auto pr-1">
                      {skillGroups.flatMap(([groupName, skills]) =>
                        (Array.isArray(skills) ? skills : []).slice(0, 6).map((skill) => (
                          <span
                            key={`${groupName}-${skill}`}
                            className="inline-flex items-center gap-2 px-3 py-1 rounded-lg text-sm font-medium bg-[#1A2130] text-slate-100 border border-slate-700"
                            title={groupName}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-[#3B82F6]" />
                            {skill}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 mt-6 pt-4 border-t border-slate-800">
                <p className="text-sm text-slate-400">Detailed diagnostics inside the Resume Suite.</p>
                <div className="flex items-center gap-3">
                  <Link to="/job-match" className="exec-btn-steel inline-flex items-center gap-2 px-4 py-2.5 text-sm">
                    <Target className="w-4 h-4 text-[#60A5FA]" />
                    <span>Match Roles</span>
                  </Link>
                  <Link to="/resume-analyzer" className="exec-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-sm">
                    <span>Inspect Audit</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-12 px-4 space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-[#1A2130] border border-slate-700 flex items-center justify-center">
                <Upload className="w-7 h-7 text-[#3B82F6]" />
              </div>
              <div className="max-w-md space-y-2">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">No Active Resume Uploaded</h2>
                <p className="text-base text-slate-300 leading-relaxed">
                  Upload your PDF or DOCX resume to unlock 27-point ATS verification, extracted skill telemetry, and personalized interview prep.
                </p>
              </div>
              <Link to="/resume-analyzer" className="exec-btn-primary inline-flex items-center gap-2 px-7 py-3.5 text-base">
                <Upload className="w-5 h-5" />
                <span>Upload Resume</span>
              </Link>
            </div>
          )}
        </section>
      </div>

      {/* ─── THREE DIAGNOSTIC PANELS ─── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <section className="exec-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-[#10B981]" />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-white">Verified Strengths</h3>
                <p className="text-xs text-slate-400">Pillars &ge; 75%</p>
              </div>
            </div>
            <span className="font-mono text-base font-bold text-[#10B981]">{verifiedStrengths.length}</span>
          </div>

          <div className="space-y-2.5">
            {verifiedStrengths.length > 0 ? (
              verifiedStrengths.map((s, idx) => (
                <div key={idx} className="exec-panel px-4 py-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{s.label}</p>
                    <p className="text-xs text-slate-400 truncate">{s.source}</p>
                  </div>
                  <span className="font-mono text-sm font-bold px-2.5 py-1 rounded-md bg-emerald-500/15 text-[#10B981] shrink-0">
                    {Math.round(s.score)}%
                  </span>
                </div>
              ))
            ) : (
              <div className="exec-panel p-4 text-sm text-slate-400">
                Complete evaluations above 75% to populate verified strengths.
              </div>
            )}
          </div>
        </section>

        <section className="exec-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-rose-400" />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-white">Priority Gaps</h3>
                <p className="text-xs text-slate-400">Evaluated &lt; 75%</p>
              </div>
            </div>
            <span className="font-mono text-base font-bold text-rose-400">{priorityDeficits.length}</span>
          </div>

          <div className="space-y-2.5">
            {priorityDeficits.length > 0 ? (
              priorityDeficits.map((w, idx) => (
                <div key={idx} className="exec-panel px-4 py-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{w.label}</p>
                    <p className="text-xs text-slate-400 truncate">{w.source}</p>
                  </div>
                  <span className="font-mono text-sm font-bold px-2.5 py-1 rounded-md bg-rose-500/15 text-rose-400 shrink-0">
                    {Math.round(w.score)}%
                  </span>
                </div>
              ))
            ) : (
              <div className="exec-panel p-4 text-sm text-slate-400">
                No evaluated deficits below 75% detected yet.
              </div>
            )}
          </div>
        </section>

        <section className="exec-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center">
                <Compass className="w-5 h-5 text-[#60A5FA]" />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-white">Next Actions</h3>
                <p className="text-xs text-slate-400">Recommended workflow</p>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            {nextSteps.length > 0 ? (
              nextSteps.slice(0, 3).map((step, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => step.route && navigate(step.route)}
                  className="w-full text-left exec-panel hover:border-[#3B82F6] px-4 py-3 flex items-center justify-between gap-3 transition-colors group"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate group-hover:text-[#60A5FA]">{step.title}</p>
                    <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{step.reason}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#60A5FA] shrink-0" />
                </button>
              ))
            ) : (
              <Link to="/coding-interview" className="exec-btn-steel w-full px-5 py-3 text-sm flex items-center justify-between">
                <span>Open Coding &amp; SQL Sandbox</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </section>
      </div>

      {/* ─── 7-AXIS WEAKNESS RADAR & INSPECTION ─── */}
      <section className="exec-card p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-[#60A5FA]">7-Dimension Competency Spectrum</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5">
              Skill &amp; Weakness Radar
            </h2>
          </div>

          <button
            type="button"
            onClick={() => handleGeneratePractice(null)}
            disabled={generatingPlan}
            className="exec-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm disabled:opacity-60"
          >
            <Zap className="w-4 h-4" />
            <span>{generatingPlan ? 'Forging Drill...' : 'Generate 7-Day Drill'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 exec-panel p-4 h-[350px] flex items-center justify-center">
            {radarChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="56%" data={radarChartData}>
                  <PolarGrid stroke="#334155" />
                  <PolarAngleAxis
                    dataKey="subject"
                    tick={{ fill: '#E2E8F0', fontSize: 12, fontFamily: 'Inter', fontWeight: 600 }}
                  />
                  <PolarRadiusAxis
                    angle={30}
                    domain={[0, 100]}
                    tick={{ fill: '#94A3B8', fontSize: 10 }}
                    axisLine={false}
                  />
                  <Radar
                    name="Mastery"
                    dataKey="score"
                    stroke="#3B82F6"
                    strokeWidth={2.5}
                    fill="#3B82F6"
                    fillOpacity={0.28}
                  />
                  <Tooltip content={<ExecTooltip />} />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-sm text-slate-400">
                Radar populates once dimensions are evaluated.
              </div>
            )}
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {radarCategories.map((cat) => {
              const isEvaluated = cat.evaluated;
              const scoreVal = Math.round(cat.score || 0);
              const isStrong = isEvaluated && scoreVal >= 75;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => setSelectedCategoryModal(cat)}
                  className="exec-panel hover:border-[#3B82F6] p-4 text-left transition-colors group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-base text-white group-hover:text-[#60A5FA] truncate">{cat.name}</span>
                    <span
                      className={`font-mono text-sm font-bold px-2.5 py-0.5 rounded-md ${
                        !isEvaluated
                          ? 'bg-slate-800 text-slate-400'
                          : isStrong
                          ? 'bg-emerald-500/15 text-[#10B981]'
                          : 'bg-blue-500/15 text-[#60A5FA]'
                      }`}
                    >
                      {isEvaluated ? `${scoreVal}%` : 'Pending'}
                    </span>
                  </div>
                  <p className="text-sm text-slate-300 line-clamp-2 mt-2 leading-relaxed">
                    {cat.diagnostic || cat.weakest_topic || 'Click to view subtopics.'}
                  </p>
                  <div className="mt-3 flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#60A5FA]">
                    <span>Inspect Dimension</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── CONDITIONAL TRAJECTORY & 7-DAY DRILL ─── */}
      {(historyData.length > 0 || activePlan) && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {historyData.length > 0 && (
            <section className={`${activePlan ? 'xl:col-span-6' : 'xl:col-span-12'} exec-card p-6 sm:p-7`}>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="text-xs font-mono uppercase tracking-wider text-slate-400">Trajectory</p>
                  <h3 className="font-display text-2xl font-bold text-white mt-0.5">Readiness Progression</h3>
                </div>
                <BarChart3 className="w-5 h-5 text-[#3B82F6]" />
              </div>

              <div className="exec-panel p-3 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={historyData} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                    <CartesianGrid stroke="#1E293B" strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<ExecTooltip />} />
                    <Area type="monotone" dataKey="readiness" name="Readiness" stroke="#3B82F6" strokeWidth={2.5} fill="#3B82F6" fillOpacity={0.25} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>
          )}

          {activePlan && (
            <section className={`${historyData.length > 0 ? 'xl:col-span-6' : 'xl:col-span-12'} exec-card p-6 sm:p-7`}>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <p className="text-xs font-mono uppercase tracking-wider text-[#60A5FA]">7-Day Remediation Plan</p>
                  <h3 className="font-display text-2xl font-bold text-white mt-0.5">
                    {activePlan.weakness_category}: {activePlan.weakness_topic}
                  </h3>
                </div>
                <span className="px-3.5 py-1.5 rounded-lg text-sm font-mono font-bold bg-[#1A2130] text-[#10B981] border border-slate-700">
                  {(activePlan.completed_days || []).length}/{(activePlan.days_plan || []).length} Days
                </span>
              </div>

              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {(activePlan.days_plan || []).map((day) => {
                  const isDone = (activePlan.completed_days || []).includes(day.day);
                  return (
                    <button
                      key={day.day}
                      type="button"
                      disabled={togglingDay === day.day}
                      onClick={() => handleToggleDay(day.day)}
                      className={`w-full text-left exec-panel p-4 flex items-start gap-3 transition-colors ${
                        isDone ? 'border-emerald-500/40 bg-emerald-500/5' : 'hover:border-[#3B82F6]'
                      }`}
                    >
                      <span
                        className={`mt-0.5 w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-mono font-bold ${
                          isDone ? 'bg-[#10B981] text-white' : 'bg-[#1A2130] text-[#60A5FA] border border-slate-700'
                        }`}
                      >
                        {isDone ? <Check className="w-4 h-4" /> : day.day}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-sm font-semibold ${isDone ? 'line-through text-slate-400' : 'text-white'}`}>
                            {day.title}
                          </span>
                          {day.estimated_minutes && (
                            <span className="inline-flex items-center gap-1 text-xs font-mono text-slate-400 shrink-0">
                              <Clock className="w-3.5 h-3.5 text-[#3B82F6]" />
                              {day.estimated_minutes}m
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-slate-300 mt-1 leading-relaxed">{day.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}

      {/* ─── DIMENSION INSPECTION MODAL ─── */}
      {selectedCategoryModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          onClick={() => setSelectedCategoryModal(null)}
        >
          <div
            className="exec-card max-w-xl w-full p-7 space-y-5 border border-slate-600"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-[#60A5FA]">Dimension Inspection</span>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5">
                  {selectedCategoryModal.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCategoryModal(null)}
                className="exec-btn-steel w-10 h-10 flex items-center justify-center"
                aria-label="Close inspection modal"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>

            <div className="exec-panel p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono uppercase text-slate-400">Summary</p>
                <p className="text-base text-slate-200 mt-1 leading-relaxed">
                  {selectedCategoryModal.diagnostic || 'Subtopic scores derived from your active dossier.'}
                </p>
              </div>
              <div className="bg-[#1A2130] border border-slate-700 rounded-xl px-4 py-2 text-right shrink-0">
                <span className="text-xs font-mono text-slate-400 block">Score</span>
                <span className="font-display text-3xl font-bold text-[#10B981]">
                  {selectedCategoryModal.evaluated ? `${Math.round(selectedCategoryModal.score || 0)}%` : '—'}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {(selectedCategoryModal.subtopics || []).length > 0 ? (
                selectedCategoryModal.subtopics.map((sub, i) => (
                  <div key={i} className="exec-panel px-4 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white">{sub.topic}</p>
                      {sub.detail && <p className="text-xs text-slate-400 mt-0.5">{sub.detail}</p>}
                    </div>
                    <span className={`font-mono text-sm font-bold px-2.5 py-1 rounded-md shrink-0 ${(sub.score || 0) >= 75 ? 'bg-emerald-500/15 text-[#10B981]' : 'bg-blue-500/15 text-[#60A5FA]'}`}>
                      {Math.round(sub.score || 0)}%
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-400">No subtopics recorded yet.</p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedCategoryModal(null)}
                className="exec-btn-steel px-5 py-2.5 text-sm"
              >
                Close
              </button>
              <button
                type="button"
                disabled={generatingPlan}
                onClick={() => handleGeneratePractice(selectedCategoryModal)}
                className="exec-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm"
              >
                <Zap className="w-4 h-4" />
                <span>{generatingPlan ? 'Creating plan...' : `Forge ${selectedCategoryModal.name} Plan`}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
