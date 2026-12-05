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

const CircularReadinessRing = ({ score = 0, size = 150, strokeWidth = 10 }) => {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safeScore / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0 rounded-full bg-[#FDFCF8] shadow-soft"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90 relative z-10">
        <defs>
          <linearGradient id="tailoredRingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3D6B52" />
            <stop offset="100%" stopColor="#C2A47E" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e7e5e4"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#tailoredRingGradient)"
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
        <span className="text-4xl font-medium tracking-tight text-[#292524] leading-none">
          {Math.round(safeScore)}
        </span>
        <span className="text-sm text-[#57534E] mt-1">
          out of 100
        </span>
      </div>
    </div>
  );
};

const SoftlyTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-white border border-stone-300 rounded-2xl px-3.5 py-2.5 shadow-soft">
      <p className="text-sm font-medium text-[#57534E] mb-1">
        {label || payload[0]?.payload?.name}
      </p>
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 text-sm text-[#292524]">
          <span className="text-[#57534E] capitalize">{entry.name || entry.dataKey}:</span>
          <span className="font-semibold text-[#292524]">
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
        addToast(`Created gentle 7-day drill for ${chosenCat.name}.`, 'success');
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
  const verdict = readinessData?.verdict || (latestResume ? 'Gently calibrating' : 'Waiting for resume');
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
        <div className="soft-card p-8 h-40" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 soft-card-sage p-8 h-72" />
          <div className="lg:col-span-7 soft-card-lavender p-8 h-72" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-10">
      {/* ─── LIVING ROOM HEADER ─── */}
      <section className="soft-card p-7 sm:p-9 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E8EFE8] text-sm font-medium text-[#292524]">
            <span className="w-2 h-2 rounded-full bg-[#C9B393]" />
            your quiet preparation room
          </span>
          <h1 className="text-3xl sm:text-5xl font-medium tracking-[-0.025em] text-[#292524] leading-tight">
            Welcome back,{' '}
            <span className="font-handwriting text-[1.15em] font-normal text-[#57534E]">
              {user?.full_name || user?.name || 'friend'}
            </span>
          </h1>
          <p className="text-base text-[#57534E] leading-relaxed">
            Every metric here rests gently on your uploaded resume and live assessment sessions—never synthetic noise.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link to="/resume-analyzer" className="soft-pill-coral inline-flex items-center gap-2 px-6 py-3 text-sm sm:text-base">
            <Upload className="w-4 h-4" />
            <span>{latestResume ? 'Check new resume' : 'Upload resume'}</span>
          </Link>
          <Link to="/mock-interview" className="soft-pill-white inline-flex items-center gap-2 px-5 py-3 text-sm sm:text-base">
            <Flame className="w-4 h-4 text-[#C9B393]" />
            <span>Practice interview</span>
          </Link>
        </div>
      </section>

      {/* ─── READINESS INDEX (SAGE) + ACTIVE UPLOADED RESUME (LAVENDER) ─── */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-5 soft-card-sage p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-6">
              <div>
                <p className="text-sm text-[#57534E]">Overall readiness</p>
                <h2 className="text-2xl font-medium text-[#292524]">Placement index</h2>
              </div>
              <span className="px-3.5 py-1 rounded-full text-sm font-medium bg-white text-[#292524] shadow-soft">
                {evaluatedCount}/{totalDimensions} pillars
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-6">
              <CircularReadinessRing score={placementReadiness} />
              <div className="space-y-2 text-center sm:text-left flex-1">
                <div>
                  <span className="text-sm text-[#57534E]">Current state</span>
                  <p className="text-2xl font-medium text-[#292524] mt-0.5">{verdict}</p>
                </div>
                <p className="text-sm text-[#57534E] leading-relaxed">
                  {readinessData?.is_new_candidate
                    ? 'Submit your resume and run one gentle session to unlock full pillar weighting.'
                    : 'Balanced across Resume ATS, DSA, SQL, Interview, Projects, and Communication.'}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-6 pt-5 border-t border-stone-400/60">
            {breakdownEntries.length > 0 ? (
              breakdownEntries.map(([label, item]) => {
                const isEvaluated = item?.evaluated;
                const val = Math.round(item?.score ?? 0);
                return (
                  <div key={label} className="bg-white/90 rounded-2xl p-3 shadow-soft">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-sm font-medium text-[#292524] truncate">{label}</span>
                      <span className="text-xs text-[#57534E]">{item?.weight || ''}</span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between">
                      <span className={`text-base font-semibold ${isEvaluated ? 'text-[#292524]' : 'text-[#57534E]'}`}>
                        {isEvaluated ? `${val}%` : 'Pending'}
                      </span>
                      <span className={`w-2 h-2 rounded-full ${!isEvaluated ? 'bg-stone-200' : val >= 75 ? 'bg-[#a3c4aa]' : 'bg-[#C9B393]'}`} />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-full bg-white/80 rounded-2xl p-4 text-center text-sm text-[#57534E]">
                No readiness pillar records found yet.
              </div>
            )}
          </div>
        </section>

        {/* Active Uploaded Resume Dossier */}
        <section className="xl:col-span-7 soft-card-lavender p-6 sm:p-8 flex flex-col justify-between">
          {latestResume ? (
            <>
              <div>
                <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-white text-[#292524] flex items-center justify-center shrink-0 shadow-soft">
                      <FileText className="w-5 h-5 text-[#C9B393]" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm text-[#57534E]">Active uploaded resume</span>
                        {latestResume.grade && (
                          <span className="px-2.5 py-0.5 rounded-full text-sm font-medium bg-white text-[#292524] shadow-soft">
                            Grade {latestResume.grade}
                          </span>
                        )}
                      </div>
                      <h2 className="text-xl sm:text-2xl font-medium text-[#292524] truncate mt-0.5">
                        {latestResume.filename}
                      </h2>
                      <p className="text-sm text-[#57534E] mt-0.5">
                        {stats?.total_resumes || 1} revision{stats?.total_resumes === 1 ? '' : 's'} saved
                        {latestResume.percentile_text ? ` · ${latestResume.percentile_text}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="bg-white rounded-3xl px-5 py-3 text-right shrink-0 shadow-soft">
                    <span className="text-sm text-[#57534E] block">ATS score</span>
                    <span className="text-3xl font-medium text-[#292524]">
                      {Math.round(latestResume.ats_score || 0)}%
                    </span>
                  </div>
                </div>

                {/* Progress pill */}
                <div className="bg-white rounded-3xl p-4 mb-5 space-y-2.5 shadow-soft">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#292524]">
                    <span className="font-medium">{latestResume.total_checks_count || 27}-point structural check</span>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#E8EFE8] text-[#292524]">
                        {latestResume.passed_checks_count ?? 0} passed
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F2EAE0] text-[#292524]">
                        {latestResume.warning_checks_count ?? 0} notes
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-stone-100 text-[#57534E]">
                        {latestResume.critical_checks_count ?? 0} focus
                      </span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#EDE8DF] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#C9B393] transition-all duration-700"
                      style={{ width: `${Math.min(100, Math.max(0, latestResume.ats_score || 0))}%` }}
                    />
                  </div>
                </div>

                {resumeSectionMetrics.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-5">
                    {resumeSectionMetrics.map((m) => (
                      <div key={m.label} className="bg-white/90 rounded-2xl px-2.5 py-2 text-center shadow-soft">
                        <div className="text-xs text-[#57534E] truncate">{m.label}</div>
                        <div className="text-base font-medium text-[#292524] mt-0.5">
                          {Math.round(m.value)}%
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {skillGroups.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-sm text-[#57534E] block">Detected capabilities</span>
                    <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto pr-1">
                      {skillGroups.flatMap(([groupName, skills]) =>
                        (Array.isArray(skills) ? skills : []).slice(0, 6).map((skill) => (
                          <span
                            key={`${groupName}-${skill}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm bg-white text-[#292524] shadow-soft"
                            title={groupName}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-[#C9B393]" />
                            {skill}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 mt-6 pt-4 border-t border-stone-400/60">
                <p className="text-sm text-[#57534E]">Detailed audit notes await inside the Resume suite.</p>
                <div className="flex items-center gap-2.5">
                  <Link to="/job-match" className="soft-pill-white inline-flex items-center gap-1.5 px-4 py-2 text-sm">
                    <Target className="w-3.5 h-3.5" />
                    <span>Match roles</span>
                  </Link>
                  <Link to="/resume-analyzer" className="soft-pill-dark inline-flex items-center gap-1.5 px-4 py-2 text-sm">
                    <span>Open audit</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-10 px-4 space-y-4">
              <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center shadow-soft">
                <Upload className="w-7 h-7 text-[#C9B393]" />
              </div>
              <div className="max-w-md space-y-1.5">
                <h2 className="text-2xl font-medium text-[#292524]">No resume uploaded yet</h2>
                <p className="text-sm sm:text-base text-[#57534E]">
                  Upload your PDF or DOCX resume to unlock gentle 27-point ATS verification and real skill detection.
                </p>
              </div>
              <Link to="/resume-analyzer" className="soft-pill-coral inline-flex items-center gap-2 px-6 py-3 text-base">
                <Upload className="w-4 h-4" />
                <span>Upload resume</span>
              </Link>
            </div>
          )}
        </section>
      </div>

      {/* ─── THREE CALM DIAGNOSTIC CARDS ─── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <section className="soft-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#E8EFE8] flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-[#292524]" />
              </div>
              <div>
                <h3 className="text-lg font-medium text-[#292524]">Strong pillars</h3>
                <p className="text-sm text-[#57534E]">Scored 75% or above</p>
              </div>
            </div>
            <span className="text-sm font-medium px-2.5 py-0.5 rounded-full bg-[#E8EFE8] text-[#292524]">
              {verifiedStrengths.length}
            </span>
          </div>

          <div className="space-y-2.5">
            {verifiedStrengths.length > 0 ? (
              verifiedStrengths.map((s, idx) => (
                <div key={idx} className="bg-stone-50 rounded-2xl px-4 py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#292524] truncate">{s.label}</p>
                    <p className="text-sm text-[#57534E] truncate">{s.source}</p>
                  </div>
                  <span className="text-sm font-medium px-2.5 py-1 rounded-full bg-[#E8EFE8] text-[#292524] shrink-0">
                    {Math.round(s.score)}%
                  </span>
                </div>
              ))
            ) : (
              <div className="bg-stone-50 rounded-2xl p-4 text-sm text-[#57534E]">
                Pillars above 75% appear here automatically.
              </div>
            )}
          </div>
        </section>

        <section className="soft-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#F2EAE0] flex items-center justify-center">
                <AlertTriangle className="w-4 h-4 text-[#292524]" />
              </div>
              <div>
                <h3 className="text-lg font-medium text-[#292524]">Gentle focus</h3>
                <p className="text-sm text-[#57534E]">Evaluated below 75%</p>
              </div>
            </div>
            <span className="text-sm font-medium px-2.5 py-0.5 rounded-full bg-[#F2EAE0] text-[#292524]">
              {priorityDeficits.length}
            </span>
          </div>

          <div className="space-y-2.5">
            {priorityDeficits.length > 0 ? (
              priorityDeficits.map((w, idx) => (
                <div key={idx} className="bg-stone-50 rounded-2xl px-4 py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#292524] truncate">{w.label}</p>
                    <p className="text-sm text-[#57534E] truncate">{w.source}</p>
                  </div>
                  <span className="text-sm font-medium px-2.5 py-1 rounded-full bg-[#F2EAE0] text-[#292524] shrink-0">
                    {Math.round(w.score)}%
                  </span>
                </div>
              ))
            ) : (
              <div className="bg-stone-50 rounded-2xl p-4 text-sm text-[#57534E]">
                Nothing below 75% right now.
              </div>
            )}
          </div>
        </section>

        <section className="soft-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#EDE8DF] flex items-center justify-center">
                <Compass className="w-4 h-4 text-[#292524]" />
              </div>
              <div>
                <h3 className="text-lg font-medium text-[#292524]">Suggested next</h3>
                <p className="text-sm text-[#57534E]">One calm step at a time</p>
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
                  className="w-full text-left bg-stone-50 hover:bg-[#EDE8DF] rounded-2xl px-4 py-3 flex items-center justify-between gap-3 transition-colors group"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#292524] truncate">{step.title}</p>
                    <p className="text-sm text-[#57534E] line-clamp-1 mt-0.5">{step.reason}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#57534E] shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </button>
              ))
            ) : (
              <Link to="/coding-interview" className="soft-pill-white w-full px-5 py-3 text-sm flex items-center justify-between">
                <span>Open coding &amp; SQL sandbox</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </section>
      </div>

      {/* ─── 7-AXIS RADAR & INSPECTION ─── */}
      <section className="soft-card p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <p className="text-sm text-[#57534E]">7-dimension spectrum</p>
            <h2 className="text-2xl sm:text-3xl font-medium text-[#292524] mt-0.5">
              Skill &amp; balance radar
            </h2>
          </div>

          <button
            type="button"
            onClick={() => handleGeneratePractice(null)}
            disabled={generatingPlan}
            className="soft-pill-coral inline-flex items-center gap-2 px-5 py-2.5 text-sm disabled:opacity-60"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>{generatingPlan ? 'Forging plan...' : 'Create 7-day plan'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 bg-[#FDFCF8] border border-stone-300 rounded-[2rem] p-4 h-[340px] flex items-center justify-center">
            {radarChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="56%" data={radarChartData}>
                  <PolarGrid stroke="#e7e5e4" />
                  <PolarAngleAxis
                    dataKey="subject"
                    tick={{ fill: '#292524', fontSize: 11, fontFamily: 'Outfit' }}
                  />
                  <PolarRadiusAxis
                    angle={30}
                    domain={[0, 100]}
                    tick={{ fill: '#57534E', fontSize: 9 }}
                    axisLine={false}
                  />
                  <Radar
                    name="Mastery"
                    dataKey="score"
                    stroke="#5A7A63"
                    strokeWidth={2}
                    fill="#C9B393"
                    fillOpacity={0.38}
                  />
                  <Tooltip content={<SoftlyTooltip />} />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-sm text-[#57534E]">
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
                  className="bg-stone-50 hover:bg-[#E8EFE8]/70 rounded-3xl p-4 text-left transition-colors group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-base text-[#292524] truncate">{cat.name}</span>
                    <span
                      className={`text-sm font-medium px-2.5 py-0.5 rounded-full ${
                        !isEvaluated
                          ? 'bg-white text-[#57534E]'
                          : isStrong
                          ? 'bg-[#E8EFE8] text-[#292524]'
                          : 'bg-[#F2EAE0] text-[#292524]'
                      }`}
                    >
                      {isEvaluated ? `${scoreVal}%` : 'Pending'}
                    </span>
                  </div>
                  <p className="text-sm text-[#57534E] line-clamp-2 mt-2 leading-relaxed">
                    {cat.diagnostic || cat.weakest_topic || 'Tap to view subtopics.'}
                  </p>
                  <div className="mt-3 flex items-center gap-1 text-sm font-medium text-[#292524]">
                    <span>Inspect gently</span>
                    <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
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
            <section className={`${activePlan ? 'xl:col-span-6' : 'xl:col-span-12'} soft-card p-6 sm:p-7`}>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="text-sm text-[#57534E]">Calm trajectory</p>
                  <h3 className="text-2xl font-medium text-[#292524] mt-0.5">Readiness progression</h3>
                </div>
                <BarChart3 className="w-5 h-5 text-[#C9B393]" />
              </div>

              <div className="bg-[#FDFCF8] rounded-3xl p-3 h-64 border border-stone-300">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={historyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid stroke="#f0ece4" strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fill: '#57534E', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#57534E', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<SoftlyTooltip />} />
                    <Area type="monotone" dataKey="readiness" name="Readiness" stroke="#5A7A63" strokeWidth={2.5} fill="#C9B393" fillOpacity={0.32} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>
          )}

          {activePlan && (
            <section className={`${historyData.length > 0 ? 'xl:col-span-6' : 'xl:col-span-12'} soft-card-sage p-6 sm:p-7`}>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <p className="text-sm text-[#57534E]">Gentle 7-day plan</p>
                  <h3 className="text-2xl font-medium text-[#292524] mt-0.5">
                    {activePlan.weakness_category}: {activePlan.weakness_topic}
                  </h3>
                </div>
                <span className="px-3.5 py-1 rounded-full text-sm font-medium bg-white text-[#292524] shadow-soft">
                  {(activePlan.completed_days || []).length}/{(activePlan.days_plan || []).length} days
                </span>
              </div>

              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {(activePlan.days_plan || []).map((day) => {
                  const isDone = (activePlan.completed_days || []).includes(day.day);
                  return (
                    <button
                      key={day.day}
                      type="button"
                      disabled={togglingDay === day.day}
                      onClick={() => handleToggleDay(day.day)}
                      className={`w-full text-left rounded-2xl p-3.5 flex items-start gap-3 transition-colors ${
                        isDone ? 'bg-[#FDFCF8]/75' : 'bg-white hover:bg-[#FDFCF8]'
                      }`}
                    >
                      <span
                        className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-sm font-medium ${
                          isDone ? 'bg-[#C9B393] text-[#292524]' : 'bg-[#E8EFE8] text-[#292524]'
                        }`}
                      >
                        {isDone ? <Check className="w-3.5 h-3.5" /> : day.day}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-sm font-medium ${isDone ? 'line-through text-[#57534E]' : 'text-[#292524]'}`}>
                            {day.title}
                          </span>
                          {day.estimated_minutes && (
                            <span className="inline-flex items-center gap-1 text-xs text-[#57534E] shrink-0">
                              <Clock className="w-3 h-3" />
                              {day.estimated_minutes}m
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-[#57534E] mt-1 leading-relaxed">{day.description}</p>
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#292524]/30 backdrop-blur-sm"
          onClick={() => setSelectedCategoryModal(null)}
        >
          <div
            className="soft-card max-w-xl w-full p-7 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-sm text-[#57534E]">Dimension details</span>
                <h3 className="text-2xl sm:text-3xl font-medium text-[#292524] mt-0.5">
                  {selectedCategoryModal.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCategoryModal(null)}
                className="soft-pill-white w-9 h-9 flex items-center justify-center"
                aria-label="Close inspection modal"
              >
                <X className="w-4 h-4 text-[#292524]" />
              </button>
            </div>

            <div className="bg-[#E8EFE8] rounded-3xl p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-[#57534E]">Summary</p>
                <p className="text-base text-[#292524] mt-1 leading-relaxed">
                  {selectedCategoryModal.diagnostic || 'Subtopic scores derived from your active dossier.'}
                </p>
              </div>
              <div className="bg-white rounded-2xl px-4 py-2 text-right shrink-0 shadow-soft">
                <span className="text-xs text-[#57534E] block">Score</span>
                <span className="text-2xl font-medium text-[#292524]">
                  {selectedCategoryModal.evaluated ? `${Math.round(selectedCategoryModal.score || 0)}%` : '—'}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {(selectedCategoryModal.subtopics || []).length > 0 ? (
                selectedCategoryModal.subtopics.map((sub, i) => (
                  <div key={i} className="bg-stone-50 rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#292524]">{sub.topic}</p>
                      {sub.detail && <p className="text-sm text-[#57534E] mt-0.5">{sub.detail}</p>}
                    </div>
                    <span className={`text-sm font-medium px-2.5 py-1 rounded-full shrink-0 ${(sub.score || 0) >= 75 ? 'bg-[#E8EFE8] text-[#292524]' : 'bg-[#F2EAE0] text-[#292524]'}`}>
                      {Math.round(sub.score || 0)}%
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-[#57534E]">No subtopics recorded yet.</p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-stone-300">
              <button
                type="button"
                onClick={() => setSelectedCategoryModal(null)}
                className="soft-pill-white px-5 py-2.5 text-sm"
              >
                Close
              </button>
              <button
                type="button"
                disabled={generatingPlan}
                onClick={() => handleGeneratePractice(selectedCategoryModal)}
                className="soft-pill-coral inline-flex items-center gap-2 px-5 py-2.5 text-sm"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>{generatingPlan ? 'Creating plan...' : `Start ${selectedCategoryModal.name} plan`}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
