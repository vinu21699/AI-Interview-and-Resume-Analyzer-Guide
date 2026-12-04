import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  Target,
  TrendingUp,
  Award,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Upload,
  Flame,
  Layers,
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

const CircularReadinessRing = ({ score = 0, size = 152, strokeWidth = 10 }) => {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safeScore / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      {/* Subtle chiaroscuro radial glow behind gauge */}
      <div
        className="absolute inset-2 rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(220,169,91,0.18) 0%, rgba(163,56,42,0.06) 55%, transparent 75%)',
          filter: 'blur(8px)',
        }}
      />
      <svg width={size} height={size} className="-rotate-90 relative z-10">
        <defs>
          <linearGradient id="tenebrismGoldRing" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9A6B29" />
            <stop offset="50%" stopColor="#DCA95B" />
            <stop offset="100%" stopColor="#FAE1B4" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(220, 169, 91, 0.12)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#tenebrismGoldRing)"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{
            transition: 'stroke-dashoffset 0.9s cubic-bezier(0.22, 1, 0.36, 1)',
            filter: 'drop-shadow(0 0 8px rgba(220, 169, 91, 0.4))',
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
        <span className="font-display text-4xl font-semibold tracking-tight text-[#FAE1B4] leading-none">
          {Math.round(safeScore)}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#9E8F7B] mt-1">
          / 100 Index
        </span>
      </div>
    </div>
  );
};

const TenebrismTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="tenebrism-card rounded-2xl px-4 py-3 border border-[rgba(220,169,91,0.3)] shadow-2xl">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#DCA95B] mb-1.5">
        {label || payload[0]?.payload?.name}
      </p>
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 text-xs text-[#F5EFE6]">
          <span className="text-[#9E8F7B] capitalize">{entry.name || entry.dataKey}:</span>
          <span className="font-mono font-semibold text-[#FAE1B4]">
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

      if (statsRes.status === 'fulfilled') {
        setStats(statsRes.value.data);
      }
      if (readinessRes.status === 'fulfilled') {
        setReadinessData(readinessRes.value.data);
      }
      if (weaknessRes.status === 'fulfilled') {
        setWeaknessData(weaknessRes.value.data);
      }
      if (plansRes.status === 'fulfilled') {
        const plans = plansRes.value.data;
        if (Array.isArray(plans) && plans.length > 0) {
          setActivePlan(plans[0]);
        } else if (plans && Array.isArray(plans.plans) && plans.plans.length > 0) {
          setActivePlan(plans.plans[0]);
        } else {
          setActivePlan(null);
        }
      }
      if (historyRes.status === 'fulfilled') {
        const chart = historyRes.value.data?.chart_data;
        setHistoryData(Array.isArray(chart) ? chart : []);
      }
    } catch (err) {
      addToast('Failed to illuminate workspace telemetry.', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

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
        addToast(`Curated 7-day drill forged for ${chosenCat.name}.`, 'success');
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
        setActivePlan((prev) => ({
          ...prev,
          completed_days: res.data.completed_days,
        }));
      } else {
        setActivePlan((prev) => {
          const current = prev.completed_days || [];
          const next = isAlreadyDone
            ? current.filter((d) => d !== dayNumber)
            : [...current, dayNumber];
          return { ...prev, completed_days: next };
        });
      }
      addToast(!isAlreadyDone ? `Day ${dayNumber} completed.` : `Day ${dayNumber} reopened.`, 'success');
    } catch (err) {
      addToast('Failed to save drill progress.', 'error');
    } finally {
      setTogglingDay(null);
    }
  };

  const latestResume = stats?.latest_resume || null;
  const placementReadiness = readinessData?.placement_readiness ?? 0;
  const verdict = readinessData?.verdict || (latestResume ? 'Calibration Underway' : 'Awaiting Dossier');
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
        <div className="tenebrism-card rounded-3xl p-8 h-48" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 tenebrism-card rounded-3xl p-8 h-72" />
          <div className="lg:col-span-7 tenebrism-card rounded-3xl p-8 h-72" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="tenebrism-card rounded-3xl p-6 h-48" />
          <div className="tenebrism-card rounded-3xl p-6 h-48" />
          <div className="tenebrism-card rounded-3xl p-6 h-48" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-10">
      {/* ─── GALLERY HEADER & SPOTLIGHTED DOSSIER ACTIONS ─── */}
      <section className="tenebrism-card rounded-[28px] p-6 sm:p-8 relative overflow-hidden">
        <div
          className="absolute -top-24 left-1/3 w-96 h-56 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(220,169,91,0.16) 0%, transparent 72%)',
            filter: 'blur(24px)',
          }}
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[rgba(220,169,91,0.1)] border border-[rgba(220,169,91,0.28)]">
              <Sparkles className="w-3.5 h-3.5 text-[#DCA95B]" />
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#FAE1B4]">
                Chiaroscuro Telemetry Dossier
              </span>
            </div>
            <h1 className="font-display tenebrism-title text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold leading-[1.1] tracking-tight">
              Welcome back, {user?.full_name || user?.name || 'Candidate'}
            </h1>
            <p className="text-sm sm:text-[15px] text-[#9E8F7B] leading-relaxed">
              Every figure illuminated here is traced directly to your uploaded resume and live assessment trials — zero synthetic placeholders.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/resume-analyzer"
              className="btn-3d-gold inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-semibold tracking-wide"
            >
              <Upload className="w-4 h-4" />
              <span>{latestResume ? 'Re-Audit Resume' : 'Upload Resume'}</span>
            </Link>
            <Link
              to="/mock-interview"
              className="btn-3d-obsidian inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs sm:text-sm font-medium"
            >
              <Flame className="w-4 h-4 text-[#DCA95B]" />
              <span>Enter Mock Stage</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── TOP TELEMETRY ROW: READINESS INDEX + ACTIVE RESUME ─── */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Placement Readiness Chamber */}
        <section className="xl:col-span-5 tenebrism-card rounded-[28px] p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-6">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#9E8F7B]">
                  Readiness Calibration
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#F5EFE6] mt-0.5">
                  Placement Index
                </h2>
              </div>
              <span className="px-3.5 py-1.5 rounded-full text-xs font-medium bg-[rgba(220,169,91,0.12)] text-[#FAE1B4] border border-[rgba(220,169,91,0.28)]">
                {evaluatedCount}/{totalDimensions} Pillars
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-6">
              <CircularReadinessRing score={placementReadiness} />
              <div className="space-y-3 text-center sm:text-left flex-1">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9E8F7B]">
                    Current Verdict
                  </span>
                  <p className="font-display text-2xl font-semibold text-[#FAE1B4] mt-0.5">
                    {verdict}
                  </p>
                </div>
                <p className="text-xs text-[#9E8F7B] leading-relaxed">
                  {readinessData?.is_new_candidate
                    ? 'Begin by submitting your resume and completing a diagnostic round to ignite full weighting.'
                    : 'Weighted across Resume ATS integrity, DSA, SQL, Technical Interview, Projects, and Communication.'}
                </p>
              </div>
            </div>
          </div>

          {/* 6 Weighted Pillar Tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-6 pt-5 border-t border-[rgba(220,169,91,0.14)]">
            {breakdownEntries.length > 0 ? (
              breakdownEntries.map(([label, item]) => {
                const isEvaluated = item?.evaluated;
                const val = Math.round(item?.score ?? 0);
                const isStrong = isEvaluated && val >= 75;
                return (
                  <div
                    key={label}
                    className="tenebrism-well rounded-2xl p-3 flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] font-medium text-[#D2C5B4] truncate">
                        {label}
                      </span>
                      <span className="font-mono text-[9px] text-[#7D6E5D]">
                        {item?.weight || ''}
                      </span>
                    </div>
                    <div className="mt-2 flex items-baseline justify-between">
                      {isEvaluated ? (
                        <span
                          className={`font-mono text-base font-bold ${
                            isStrong ? 'text-[#5FA876]' : 'text-[#DCA95B]'
                          }`}
                        >
                          {val}%
                        </span>
                      ) : (
                        <span className="font-mono text-xs text-[#7D6E5D]">Pending</span>
                      )}
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          !isEvaluated
                            ? 'bg-[#4A4036]'
                            : isStrong
                            ? 'bg-[#5FA876] shadow-[0_0_8px_rgba(95,168,118,0.6)]'
                            : 'bg-[#DCA95B] shadow-[0_0_8px_rgba(220,169,91,0.6)]'
                        }`}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-full tenebrism-well rounded-2xl p-4 text-center text-xs text-[#9E8F7B]">
                No readiness pillar records found yet.
              </div>
            )}
          </div>
        </section>

        {/* Active Uploaded Resume Dossier */}
        <section className="xl:col-span-7 tenebrism-card rounded-[28px] p-6 sm:p-7 flex flex-col justify-between">
          {latestResume ? (
            <>
              <div>
                <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#DCA95B] to-[#9A6B29] text-[#050404] flex items-center justify-center shrink-0 shadow-[0_6px_18px_rgba(220,169,91,0.3)]">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#DCA95B]">
                          Active Uploaded Resume
                        </span>
                        {latestResume.grade && (
                          <span className="px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold bg-[rgba(95,168,118,0.16)] text-[#8CE0A7] border border-[rgba(95,168,118,0.32)]">
                            Grade {latestResume.grade}
                          </span>
                        )}
                      </div>
                      <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#F5EFE6] truncate mt-0.5">
                        {latestResume.filename}
                      </h2>
                      <p className="font-mono text-[11px] text-[#9E8F7B] mt-0.5">
                        {stats?.total_resumes || 1} total dossier{stats?.total_resumes === 1 ? '' : 's'} archived
                        {latestResume.percentile_text ? ` • ${latestResume.percentile_text}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="tenebrism-well rounded-2xl px-4 py-2.5 text-right shrink-0">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9E8F7B] block">
                      ATS Score
                    </span>
                    <span className="font-display text-3xl font-bold text-[#FAE1B4]">
                      {Math.round(latestResume.ats_score || 0)}%
                    </span>
                  </div>
                </div>

                {/* ATS Progress Bar & 27-Point Check Breakdown */}
                <div className="tenebrism-well rounded-2xl p-4 mb-5 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#D2C5B4] font-medium">
                      {latestResume.total_checks_count || 27}-Point Structural & ATS Audit
                    </span>
                    <div className="flex items-center gap-3 font-mono text-[11px]">
                      <span className="text-[#8CE0A7]">
                        {latestResume.passed_checks_count ?? 0} Passed
                      </span>
                      <span className="text-[#DCA95B]">
                        {latestResume.warning_checks_count ?? 0} Warn
                      </span>
                      <span className="text-[#E88577]">
                        {latestResume.critical_checks_count ?? 0} Critical
                      </span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#090706] overflow-hidden border border-[rgba(220,169,91,0.14)]">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${Math.min(100, Math.max(0, latestResume.ats_score || 0))}%`,
                        background:
                          'linear-gradient(90deg, #9A6B29 0%, #DCA95B 55%, #FAE1B4 100%)',
                        boxShadow: '0 0 12px rgba(220,169,91,0.45)',
                      }}
                    />
                  </div>
                </div>

                {/* Sub-scores strip */}
                {resumeSectionMetrics.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-5">
                    {resumeSectionMetrics.map((m) => (
                      <div
                        key={m.label}
                        className="tenebrism-well rounded-xl px-2.5 py-2 text-center"
                      >
                        <div className="font-mono text-[10px] text-[#9E8F7B] truncate">
                          {m.label}
                        </div>
                        <div className="font-mono text-sm font-bold text-[#FAE1B4] mt-0.5">
                          {Math.round(m.value)}%
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Extracted Grouped Skills */}
                {skillGroups.length > 0 && (
                  <div className="space-y-2.5">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9E8F7B] block">
                      Extracted Resume Capabilities
                    </span>
                    <div className="flex flex-wrap gap-2 max-h-28 overflow-y-auto pr-1">
                      {skillGroups.flatMap(([groupName, skills]) =>
                        (Array.isArray(skills) ? skills : []).slice(0, 6).map((skill) => (
                          <span
                            key={`${groupName}-${skill}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-[rgba(220,169,91,0.09)] text-[#F5EFE6] border border-[rgba(220,169,91,0.22)]"
                            title={groupName}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-[#DCA95B]" />
                            {skill}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 mt-6 pt-4 border-t border-[rgba(220,169,91,0.14)]">
                <p className="text-xs text-[#9E8F7B]">
                  Deep diagnostic checks and AI rewrite notes available in the Resume Suite.
                </p>
                <div className="flex items-center gap-2.5">
                  <Link
                    to="/job-match"
                    className="btn-3d-obsidian inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium"
                  >
                    <Target className="w-3.5 h-3.5 text-[#DCA95B]" />
                    <span>Match Roles</span>
                  </Link>
                  <Link
                    to="/resume-analyzer"
                    className="btn-3d-gold inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold"
                  >
                    <span>Inspect Audit</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-10 px-4 space-y-4">
              <div className="w-16 h-16 rounded-full bg-[rgba(220,169,91,0.1)] border border-[rgba(220,169,91,0.28)] flex items-center justify-center">
                <Upload className="w-7 h-7 text-[#DCA95B]" />
              </div>
              <div className="max-w-md space-y-1.5">
                <h2 className="font-display text-2xl font-semibold text-[#F5EFE6]">
                  No Active Resume Uploaded
                </h2>
                <p className="text-xs sm:text-sm text-[#9E8F7B]">
                  Upload your PDF or DOCX resume to unlock real 27-point ATS verification, extracted skill telemetry, and personalized interview targeting.
                </p>
              </div>
              <Link
                to="/resume-analyzer"
                className="btn-3d-gold inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Your Resume Now</span>
              </Link>
            </div>
          )}
        </section>
      </div>

      {/* ─── THREE SPOTLIGHT DIAGNOSTIC CARDS ─── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Verified Strengths */}
        <section className="tenebrism-card tenebrism-card-hover rounded-[26px] p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[rgba(95,168,118,0.14)] border border-[rgba(95,168,118,0.3)] flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-[#8CE0A7]" />
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-[#F5EFE6]">
                  Verified Strengths
                </h3>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9E8F7B]">
                  Pillars &ge; 75%
                </p>
              </div>
            </div>
            <span className="font-mono text-xs font-bold text-[#8CE0A7]">
              {verifiedStrengths.length}
            </span>
          </div>

          <div className="space-y-2.5">
            {verifiedStrengths.length > 0 ? (
              verifiedStrengths.map((s, idx) => (
                <div
                  key={idx}
                  className="tenebrism-well rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#F5EFE6] truncate">{s.label}</p>
                    <p className="font-mono text-[10px] text-[#7D6E5D] truncate">{s.source}</p>
                  </div>
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-[rgba(95,168,118,0.16)] text-[#8CE0A7] shrink-0">
                    {Math.round(s.score)}%
                  </span>
                </div>
              ))
            ) : (
              <div className="tenebrism-well rounded-2xl p-4 text-xs text-[#9E8F7B]">
                Complete assessments or raise ATS metrics above 75% to illuminate verified strengths.
              </div>
            )}
          </div>
        </section>

        {/* Priority Deficits */}
        <section className="tenebrism-card tenebrism-card-hover rounded-[26px] p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[rgba(163,56,42,0.18)] border border-[rgba(163,56,42,0.36)] flex items-center justify-center">
                <AlertTriangle className="w-4 h-4 text-[#E88577]" />
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-[#F5EFE6]">
                  Priority Deficits
                </h3>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9E8F7B]">
                  Evaluated &lt; 75%
                </p>
              </div>
            </div>
            <span className="font-mono text-xs font-bold text-[#E88577]">
              {priorityDeficits.length}
            </span>
          </div>

          <div className="space-y-2.5">
            {priorityDeficits.length > 0 ? (
              priorityDeficits.map((w, idx) => (
                <div
                  key={idx}
                  className="tenebrism-well rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#F5EFE6] truncate">{w.label}</p>
                    <p className="font-mono text-[10px] text-[#7D6E5D] truncate">{w.source}</p>
                  </div>
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-[rgba(163,56,42,0.2)] text-[#E88577] shrink-0">
                    {Math.round(w.score)}%
                  </span>
                </div>
              ))
            ) : (
              <div className="tenebrism-well rounded-2xl p-4 text-xs text-[#9E8F7B]">
                No evaluated deficits below 75% detected yet.
              </div>
            )}
          </div>
        </section>

        {/* Dynamic Next Steps */}
        <section className="tenebrism-card tenebrism-card-hover rounded-[26px] p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[rgba(220,169,91,0.14)] border border-[rgba(220,169,91,0.3)] flex items-center justify-center">
                <Compass className="w-4 h-4 text-[#DCA95B]" />
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-[#F5EFE6]">
                  Recommended Path
                </h3>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9E8F7B]">
                  Highest-Leverage Actions
                </p>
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
                  className="w-full text-left tenebrism-well hover:border-[rgba(220,169,91,0.4)] rounded-2xl px-4 py-3 flex items-center justify-between gap-3 transition-all group"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#FAE1B4] truncate group-hover:text-white">
                      {step.title}
                    </p>
                    <p className="text-[11px] text-[#9E8F7B] line-clamp-1 mt-0.5">
                      {step.reason}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#DCA95B] shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </button>
              ))
            ) : (
              <Link
                to="/coding-sandbox"
                className="btn-3d-obsidian w-full rounded-full px-5 py-3 text-xs font-medium flex items-center justify-between"
              >
                <span>Open Coding & SQL Sandbox</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#DCA95B]" />
              </Link>
            )}
          </div>
        </section>
      </div>

      {/* ─── 7-AXIS WEAKNESS RADAR & COMPETENCY INSPECTION ─── */}
      <section className="tenebrism-card rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#DCA95B]">
              7-Dimension Competency Spectrum
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5EFE6] mt-0.5">
              Chiaroscuro Weakness Radar
            </h2>
          </div>

          <button
            type="button"
            onClick={() => handleGeneratePractice(null)}
            disabled={generatingPlan}
            className="btn-3d-gold inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold disabled:opacity-60"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>{generatingPlan ? 'Forging Drill...' : 'Forge Targeted 7-Day Drill'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Radar Chart */}
          <div className="lg:col-span-6 tenebrism-well rounded-3xl p-4 h-[340px] flex items-center justify-center">
            {radarChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="56%" data={radarChartData}>
                  <PolarGrid stroke="rgba(220, 169, 91, 0.16)" />
                  <PolarAngleAxis
                    dataKey="subject"
                    tick={{ fill: '#D2C5B4', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  />
                  <PolarRadiusAxis
                    angle={30}
                    domain={[0, 100]}
                    tick={{ fill: '#7D6E5D', fontSize: 9 }}
                    axisLine={false}
                  />
                  <Radar
                    name="Mastery"
                    dataKey="score"
                    stroke="#DCA95B"
                    strokeWidth={2.2}
                    fill="#DCA95B"
                    fillOpacity={0.28}
                  />
                  <Tooltip content={<TenebrismTooltip />} />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-xs text-[#9E8F7B]">
                Radar telemetry will illuminate once dimensions are evaluated.
              </div>
            )}
          </div>

          {/* Interactive Dimension Selector Pills */}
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
                  className="tenebrism-well hover:border-[rgba(220,169,91,0.45)] rounded-2xl p-4 text-left transition-all group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-[#F5EFE6] group-hover:text-[#FAE1B4] truncate">
                      {cat.name}
                    </span>
                    <span
                      className={`font-mono text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        !isEvaluated
                          ? 'bg-[rgba(125,110,93,0.16)] text-[#9E8F7B]'
                          : isStrong
                          ? 'bg-[rgba(95,168,118,0.16)] text-[#8CE0A7]'
                          : 'bg-[rgba(163,56,42,0.2)] text-[#E88577]'
                      }`}
                    >
                      {isEvaluated ? `${scoreVal}%` : 'Pending'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#9E8F7B] line-clamp-2 mt-2 leading-relaxed">
                    {cat.diagnostic || cat.weakest_topic || 'Click to inspect subtopic breakdown.'}
                  </p>
                  <div className="mt-3 flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#DCA95B]">
                    <span>Inspect Dimension</span>
                    <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── CONDITIONAL TRAJECTORY CHART & ACTIVE 7-DAY DRILL ─── */}
      {(historyData.length > 0 || activePlan) && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {historyData.length > 0 && (
            <section
              className={`${
                activePlan ? 'xl:col-span-6' : 'xl:col-span-12'
              } tenebrism-card rounded-[28px] p-6 sm:p-7`}
            >
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9E8F7B]">
                    Chronological Trajectory
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-[#F5EFE6] mt-0.5">
                    Readiness Progression
                  </h3>
                </div>
                <BarChart3 className="w-5 h-5 text-[#DCA95B]" />
              </div>

              <div className="tenebrism-well rounded-2xl p-3 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={historyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="tenebrismAreaGold" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#DCA95B" stopOpacity={0.42} />
                        <stop offset="95%" stopColor="#DCA95B" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="rgba(220,169,91,0.1)" strokeDasharray="3 3" />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: '#9E8F7B', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fill: '#9E8F7B', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip content={<TenebrismTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="readiness"
                      name="Readiness"
                      stroke="#DCA95B"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#tenebrismAreaGold)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>
          )}

          {activePlan && (
            <section
              className={`${
                historyData.length > 0 ? 'xl:col-span-6' : 'xl:col-span-12'
              } tenebrism-card rounded-[28px] p-6 sm:p-7`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#DCA95B]">
                    Active Curated Drill
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-[#F5EFE6] mt-0.5">
                    {activePlan.weakness_category}: {activePlan.weakness_topic}
                  </h3>
                </div>
                <span className="px-3 py-1 rounded-full font-mono text-xs bg-[rgba(220,169,91,0.12)] text-[#FAE1B4] border border-[rgba(220,169,91,0.28)]">
                  {(activePlan.completed_days || []).length}/{(activePlan.days_plan || []).length} Days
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
                      className={`w-full text-left tenebrism-well rounded-2xl p-3.5 flex items-start gap-3 transition-all ${
                        isDone
                          ? 'border-[rgba(95,168,118,0.4)] bg-[rgba(95,168,118,0.06)]'
                          : 'hover:border-[rgba(220,169,91,0.4)]'
                      }`}
                    >
                      <span
                        className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center shrink-0 border ${
                          isDone
                            ? 'bg-[#5FA876] border-[#8CE0A7] text-[#050404]'
                            : 'bg-[#090706] border-[rgba(220,169,91,0.3)] text-[#DCA95B]'
                        }`}
                      >
                        {isDone ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <span className="font-mono text-[10px] font-bold">{day.day}</span>
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-xs font-semibold ${
                              isDone ? 'line-through text-[#9E8F7B]' : 'text-[#F5EFE6]'
                            }`}
                          >
                            {day.title}
                          </span>
                          {day.estimated_minutes && (
                            <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#9E8F7B] shrink-0">
                              <Clock className="w-3 h-3 text-[#DCA95B]" />
                              {day.estimated_minutes}m
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#9E8F7B] mt-1 leading-relaxed">
                          {day.description}
                        </p>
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          onClick={() => setSelectedCategoryModal(null)}
        >
          <div
            className="tenebrism-card rounded-[28px] max-w-xl w-full p-6 sm:p-7 border border-[rgba(220,169,91,0.32)] shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#DCA95B]">
                  Dimension Inspection
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5EFE6] mt-0.5">
                  {selectedCategoryModal.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCategoryModal(null)}
                className="btn-3d-obsidian w-9 h-9 rounded-full flex items-center justify-center"
                aria-label="Close inspection modal"
              >
                <X className="w-4 h-4 text-[#D2C5B4]" />
              </button>
            </div>

            <div className="tenebrism-well rounded-2xl p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#9E8F7B]">Diagnostic Summary</p>
                <p className="text-sm text-[#F5EFE6] mt-1 leading-relaxed">
                  {selectedCategoryModal.diagnostic || 'Subtopic scores derived from your active dossier and sessions.'}
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9E8F7B] block">
                  Score
                </span>
                <span className="font-display text-3xl font-bold text-[#FAE1B4]">
                  {selectedCategoryModal.evaluated
                    ? `${Math.round(selectedCategoryModal.score || 0)}%`
                    : '—'}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {(selectedCategoryModal.subtopics || []).length > 0 ? (
                selectedCategoryModal.subtopics.map((sub, i) => (
                  <div
                    key={i}
                    className="tenebrism-well rounded-2xl px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#F5EFE6]">{sub.topic}</p>
                      {sub.detail && (
                        <p className="text-[11px] text-[#9E8F7B] mt-0.5">{sub.detail}</p>
                      )}
                    </div>
                    <span
                      className={`font-mono text-xs font-bold px-2.5 py-1 rounded-full shrink-0 ${
                        (sub.score || 0) >= 75
                          ? 'bg-[rgba(95,168,118,0.16)] text-[#8CE0A7]'
                          : 'bg-[rgba(220,169,91,0.16)] text-[#FAE1B4]'
                      }`}
                    >
                      {Math.round(sub.score || 0)}%
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#9E8F7B]">
                  No granular subtopics recorded for this pillar yet.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[rgba(220,169,91,0.14)]">
              <button
                type="button"
                onClick={() => setSelectedCategoryModal(null)}
                className="btn-3d-obsidian px-5 py-2.5 rounded-full text-xs font-medium"
              >
                Close
              </button>
              <button
                type="button"
                disabled={generatingPlan}
                onClick={() => handleGeneratePractice(selectedCategoryModal)}
                className="btn-3d-gold inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>
                  {generatingPlan ? 'Forging Drill...' : `Forge ${selectedCategoryModal.name} Plan`}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
