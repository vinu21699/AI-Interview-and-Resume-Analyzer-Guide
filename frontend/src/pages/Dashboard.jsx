import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  Target,
  Sparkles,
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

const CircularReadinessRing = ({ score = 0, size = 152, strokeWidth = 12 }) => {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safeScore / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0 bg-[#171e19] border-2 border-black rounded-2xl p-2 shadow-[4px_4px_0px_0px_#000000]"
      style={{ width: size + 16, height: size + 16 }}
    >
      <svg width={size} height={size} className="-rotate-90 relative z-10">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#272727"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#ffe17c"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="butt"
          style={{
            transition: 'stroke-dashoffset 0.8s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
        <span className="font-display text-4xl font-extrabold tracking-tighter text-[#ffe17c] leading-none">
          {Math.round(safeScore)}
        </span>
        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#b7c6c2] mt-1">
          / 100 Index
        </span>
      </div>
    </div>
  );
};

const NeoBrutalTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-white border-2 border-black rounded-xl px-3.5 py-2.5 shadow-[4px_4px_0px_0px_#000000]">
      <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-black mb-1">
        {label || payload[0]?.payload?.name}
      </p>
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 text-xs font-bold text-black">
          <span className="text-black/70 capitalize">{entry.name || entry.dataKey}:</span>
          <span className="font-mono bg-[#ffe17c] px-1.5 py-0.5 border border-black rounded">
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
  const verdict = readinessData?.verdict || (latestResume ? 'Calibration Underway' : 'Awaiting Resume');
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
        <div className="nb-card-lg p-8 h-44 bg-white" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 nb-card p-8 h-72 bg-white" />
          <div className="lg:col-span-7 nb-card p-8 h-72 bg-white" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-10">
      {/* ─── HEADER CARD ─── */}
      <section className="nb-card-lg bg-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#b7c6c2] border-2 border-black">
            <Sparkles className="w-3.5 h-3.5 text-black" />
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-black">
              Live Telemetry Workspace
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tighter text-black leading-none">
            Welcome back, {user?.full_name || user?.name || 'Candidate'}
          </h1>
          <p className="text-sm sm:text-[15px] font-medium text-black/75 leading-relaxed">
            Every score displayed here is traced strictly to your active uploaded resume and completed sandbox or interview trials.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/resume-analyzer"
            className="nb-btn-black-sm inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm"
          >
            <Upload className="w-4 h-4" />
            <span>{latestResume ? 'Re-Audit Resume' : 'Upload Resume'}</span>
          </Link>
          <Link
            to="/mock-interview"
            className="nb-btn-sage inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm"
          >
            <Flame className="w-4 h-4 text-black" />
            <span>Mock Interview</span>
          </Link>
        </div>
      </section>

      {/* ─── READINESS INDEX + ACTIVE UPLOADED RESUME ─── */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Placement Index */}
        <section className="xl:col-span-5 nb-card bg-white p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-6">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-black/60">
                  Readiness Calibration
                </p>
                <h2 className="font-display text-2xl font-extrabold text-black mt-0.5">
                  Placement Index
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#ffe17c] text-black border-2 border-black">
                {evaluatedCount}/{totalDimensions} Pillars
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-6">
              <CircularReadinessRing score={placementReadiness} />
              <div className="space-y-2.5 text-center sm:text-left flex-1">
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-black/60">
                    Current Verdict
                  </span>
                  <p className="font-display text-2xl font-extrabold text-black mt-0.5">
                    {verdict}
                  </p>
                </div>
                <p className="text-xs font-medium text-black/75 leading-relaxed">
                  {readinessData?.is_new_candidate
                    ? 'Submit your resume and run a diagnostic assessment to unlock full weighting.'
                    : 'Weighted across Resume ATS, DSA Coding, SQL, Technical Interview, Projects, and Communication.'}
                </p>
              </div>
            </div>
          </div>

          {/* 6 Pillar Tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-6 pt-5 border-t-2 border-black">
            {breakdownEntries.length > 0 ? (
              breakdownEntries.map(([label, item]) => {
                const isEvaluated = item?.evaluated;
                const val = Math.round(item?.score ?? 0);
                const isStrong = isEvaluated && val >= 75;
                return (
                  <div
                    key={label}
                    className={`rounded-xl p-3 border-2 border-black flex flex-col justify-between ${
                      isStrong ? 'bg-[#b7c6c2]' : isEvaluated ? 'bg-[#ffe17c]' : 'bg-[#f4f4f5]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] font-bold text-black truncate">
                        {label}
                      </span>
                      <span className="font-mono text-[9px] font-bold text-black/70">
                        {item?.weight || ''}
                      </span>
                    </div>
                    <div className="mt-2 flex items-baseline justify-between">
                      {isEvaluated ? (
                        <span className="font-mono text-base font-extrabold text-black">
                          {val}%
                        </span>
                      ) : (
                        <span className="font-mono text-xs font-bold text-black/50">Pending</span>
                      )}
                      <span
                        className={`w-2.5 h-2.5 rounded-full border border-black ${
                          !isEvaluated
                            ? 'bg-white'
                            : isStrong
                            ? 'bg-[#171e19]'
                            : 'bg-black'
                        }`}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-full nb-well p-4 text-center text-xs font-bold text-black">
                No readiness pillar records found yet.
              </div>
            )}
          </div>
        </section>

        {/* Active Uploaded Resume Dossier */}
        <section className="xl:col-span-7 nb-card-lg bg-white p-6 sm:p-7 flex flex-col justify-between">
          {latestResume ? (
            <>
              <div>
                <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-[#ffe17c] border-2 border-black text-black flex items-center justify-center shrink-0 shadow-[3px_3px_0px_0px_#000000]">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-black/60">
                          Active Uploaded Resume
                        </span>
                        {latestResume.grade && (
                          <span className="px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold bg-[#b7c6c2] text-black border-2 border-black">
                            Grade {latestResume.grade}
                          </span>
                        )}
                      </div>
                      <h2 className="font-display text-xl sm:text-2xl font-extrabold text-black truncate mt-0.5">
                        {latestResume.filename}
                      </h2>
                      <p className="font-mono text-[11px] font-bold text-black/65 mt-0.5">
                        {stats?.total_resumes || 1} total dossier{stats?.total_resumes === 1 ? '' : 's'} archived
                        {latestResume.percentile_text ? ` · ${latestResume.percentile_text}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="bg-[#171e19] text-[#ffe17c] border-2 border-black rounded-xl px-4 py-2.5 text-right shrink-0 shadow-[4px_4px_0px_0px_#000000]">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#b7c6c2] block">
                      ATS Score
                    </span>
                    <span className="font-display text-3xl font-extrabold text-[#ffe17c]">
                      {Math.round(latestResume.ats_score || 0)}%
                    </span>
                  </div>
                </div>

                {/* ATS Progress Bar & 27-Point Check Breakdown */}
                <div className="bg-[#f4f4f5] border-2 border-black rounded-xl p-4 mb-5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-black">
                    <span>
                      {latestResume.total_checks_count || 27}-Point Structural &amp; ATS Audit
                    </span>
                    <div className="flex items-center gap-2 font-mono text-[11px]">
                      <span className="px-2 py-0.5 rounded bg-[#b7c6c2] border border-black">
                        {latestResume.passed_checks_count ?? 0} Passed
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#ffe17c] border border-black">
                        {latestResume.warning_checks_count ?? 0} Warn
                      </span>
                      <span className="px-2 py-0.5 rounded bg-black text-white border border-black">
                        {latestResume.critical_checks_count ?? 0} Critical
                      </span>
                    </div>
                  </div>
                  <div className="h-3.5 w-full rounded-md bg-white overflow-hidden border-2 border-black">
                    <div
                      className="h-full bg-[#171e19] transition-all duration-700"
                      style={{
                        width: `${Math.min(100, Math.max(0, latestResume.ats_score || 0))}%`,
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
                        className="bg-white border-2 border-black rounded-xl px-2.5 py-2 text-center shadow-[2px_2px_0px_0px_#000000]"
                      >
                        <div className="font-mono text-[10px] font-bold text-black/65 truncate">
                          {m.label}
                        </div>
                        <div className="font-mono text-sm font-extrabold text-black mt-0.5">
                          {Math.round(m.value)}%
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Extracted Grouped Skills */}
                {skillGroups.length > 0 && (
                  <div className="space-y-2">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-black/65 block">
                      Extracted Resume Capabilities
                    </span>
                    <div className="flex flex-wrap gap-2 max-h-28 overflow-y-auto pr-1">
                      {skillGroups.flatMap(([groupName, skills]) =>
                        (Array.isArray(skills) ? skills : []).slice(0, 6).map((skill) => (
                          <span
                            key={`${groupName}-${skill}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#ffe17c] text-black border-2 border-black"
                            title={groupName}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-black" />
                            {skill}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 mt-6 pt-4 border-t-2 border-black">
                <p className="text-xs font-medium text-black/75">
                  Full line-by-line audit checks available in Resume Suite.
                </p>
                <div className="flex items-center gap-2.5">
                  <Link
                    to="/job-match"
                    className="nb-btn-white inline-flex items-center gap-1.5 px-4 py-2 text-xs"
                  >
                    <Target className="w-3.5 h-3.5" />
                    <span>Match Roles</span>
                  </Link>
                  <Link
                    to="/resume-analyzer"
                    className="nb-btn-yellow inline-flex items-center gap-1.5 px-4 py-2 text-xs"
                  >
                    <span>Inspect Audit</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-10 px-4 space-y-4">
              <div className="w-16 h-16 rounded-xl bg-[#ffe17c] border-2 border-black flex items-center justify-center shadow-[4px_4px_0px_0px_#000]">
                <Upload className="w-7 h-7 text-black" />
              </div>
              <div className="max-w-md space-y-1.5">
                <h2 className="font-display text-2xl font-extrabold text-black">
                  No Active Resume Uploaded
                </h2>
                <p className="text-xs sm:text-sm font-medium text-black/75">
                  Upload your PDF or DOCX resume to unlock 27-point ATS verification, extracted skill telemetry, and targeted coaching.
                </p>
              </div>
              <Link
                to="/resume-analyzer"
                className="nb-btn-black-sm inline-flex items-center gap-2 px-6 py-3 text-sm"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Your Resume Now</span>
              </Link>
            </div>
          )}
        </section>
      </div>

      {/* ─── THREE DIAGNOSTIC PANELS (Sage / Yellow / White) ─── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Verified Strengths */}
        <section className="nb-card-sage p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-white border-2 border-black flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-black" />
              </div>
              <div>
                <h3 className="font-display text-lg font-extrabold text-black">
                  Verified Strengths
                </h3>
                <p className="font-mono text-[10px] font-bold uppercase text-black/70">
                  Pillars &ge; 75%
                </p>
              </div>
            </div>
            <span className="font-mono text-xs font-extrabold px-2.5 py-0.5 bg-white border-2 border-black rounded-full">
              {verifiedStrengths.length}
            </span>
          </div>

          <div className="space-y-2.5">
            {verifiedStrengths.length > 0 ? (
              verifiedStrengths.map((s, idx) => (
                <div
                  key={idx}
                  className="bg-white border-2 border-black rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-black truncate">{s.label}</p>
                    <p className="font-mono text-[10px] text-black/65 truncate">{s.source}</p>
                  </div>
                  <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-md bg-[#ffe17c] border-2 border-black text-black shrink-0">
                    {Math.round(s.score)}%
                  </span>
                </div>
              ))
            ) : (
              <div className="bg-white border-2 border-black rounded-xl p-4 text-xs font-medium text-black/75">
                Raise pillars above 75% to record verified strengths.
              </div>
            )}
          </div>
        </section>

        {/* Priority Deficits */}
        <section className="nb-card p-6 bg-white">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#ffe17c] border-2 border-black flex items-center justify-center">
                <AlertTriangle className="w-4 h-4 text-black" />
              </div>
              <div>
                <h3 className="font-display text-lg font-extrabold text-black">
                  Priority Deficits
                </h3>
                <p className="font-mono text-[10px] font-bold uppercase text-black/65">
                  Evaluated &lt; 75%
                </p>
              </div>
            </div>
            <span className="font-mono text-xs font-extrabold px-2.5 py-0.5 bg-[#ffe17c] border-2 border-black rounded-full">
              {priorityDeficits.length}
            </span>
          </div>

          <div className="space-y-2.5">
            {priorityDeficits.length > 0 ? (
              priorityDeficits.map((w, idx) => (
                <div
                  key={idx}
                  className="bg-[#f4f4f5] border-2 border-black rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-black truncate">{w.label}</p>
                    <p className="font-mono text-[10px] text-black/65 truncate">{w.source}</p>
                  </div>
                  <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-md bg-[#171e19] text-[#ffe17c] border-2 border-black shrink-0">
                    {Math.round(w.score)}%
                  </span>
                </div>
              ))
            ) : (
              <div className="bg-[#f4f4f5] border-2 border-black rounded-xl p-4 text-xs font-medium text-black/75">
                No evaluated deficits below 75% detected.
              </div>
            )}
          </div>
        </section>

        {/* Recommended Next Path */}
        <section className="nb-card-charcoal p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#ffe17c] border-2 border-black flex items-center justify-center">
                <Compass className="w-4 h-4 text-black" />
              </div>
              <div>
                <h3 className="font-display text-lg font-extrabold text-white">
                  Recommended Path
                </h3>
                <p className="font-mono text-[10px] font-bold uppercase text-[#b7c6c2]">
                  Next High-Leverage Moves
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
                  className="w-full text-left bg-[#272727] hover:bg-[#ffe17c] text-white hover:text-black border-2 border-black rounded-xl px-4 py-3 flex items-center justify-between gap-3 transition-colors group"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">
                      {step.title}
                    </p>
                    <p className="text-[11px] opacity-75 line-clamp-1 mt-0.5">
                      {step.reason}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </button>
              ))
            ) : (
              <Link
                to="/coding-interview"
                className="nb-btn-yellow w-full px-5 py-3 text-xs flex items-center justify-between"
              >
                <span>Open Coding &amp; SQL Sandbox</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </section>
      </div>

      {/* ─── 7-AXIS WEAKNESS RADAR & COMPETENCY INSPECTION ─── */}
      <section className="nb-card-lg bg-white p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-black/60">
              7-Dimension Competency Spectrum
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-black mt-0.5">
              Skill &amp; Weakness Radar
            </h2>
          </div>

          <button
            type="button"
            onClick={() => handleGeneratePractice(null)}
            disabled={generatingPlan}
            className="nb-btn-black-sm inline-flex items-center gap-2 px-5 py-2.5 text-xs disabled:opacity-60"
          >
            <Zap className="w-3.5 h-3.5 text-[#ffe17c] fill-[#ffe17c]" />
            <span>{generatingPlan ? 'Forging Drill...' : 'Forge Targeted 7-Day Drill'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Radar Chart on Dark Charcoal Card */}
          <div className="lg:col-span-6 bg-[#171e19] border-2 border-black rounded-2xl p-4 h-[340px] flex items-center justify-center shadow-[4px_4px_0px_0px_#000000]">
            {radarChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="56%" data={radarChartData}>
                  <PolarGrid stroke="#353a36" />
                  <PolarAngleAxis
                    dataKey="subject"
                    tick={{ fill: '#ffe17c', fontSize: 11, fontFamily: 'JetBrains Mono', fontWeight: 700 }}
                  />
                  <PolarRadiusAxis
                    angle={30}
                    domain={[0, 100]}
                    tick={{ fill: '#b7c6c2', fontSize: 9 }}
                    axisLine={false}
                  />
                  <Radar
                    name="Mastery"
                    dataKey="score"
                    stroke="#ffe17c"
                    strokeWidth={2.5}
                    fill="#ffe17c"
                    fillOpacity={0.35}
                  />
                  <Tooltip content={<NeoBrutalTooltip />} />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-xs font-mono text-[#b7c6c2]">
                Radar telemetry activates once dimensions are evaluated.
              </div>
            )}
          </div>

          {/* Clickable Dimension Tiles */}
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
                  className="bg-[#f4f4f5] hover:bg-[#ffe17c] border-2 border-black rounded-xl p-4 text-left transition-colors shadow-[3px_3px_0px_0px_#000000] group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-extrabold text-sm text-black truncate">
                      {cat.name}
                    </span>
                    <span
                      className={`font-mono text-xs font-extrabold px-2.5 py-0.5 rounded-full border-2 border-black ${
                        !isEvaluated
                          ? 'bg-white text-black/60'
                          : isStrong
                          ? 'bg-[#b7c6c2] text-black'
                          : 'bg-[#171e19] text-[#ffe17c]'
                      }`}
                    >
                      {isEvaluated ? `${scoreVal}%` : 'Pending'}
                    </span>
                  </div>
                  <p className="text-[11px] font-medium text-black/75 line-clamp-2 mt-2 leading-relaxed">
                    {cat.diagnostic || cat.weakest_topic || 'Click to inspect subtopic breakdown.'}
                  </p>
                  <div className="mt-3 flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-black">
                    <span>Inspect Dimension</span>
                    <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── TRAJECTORY CHART & ACTIVE 7-DAY DRILL ─── */}
      {(historyData.length > 0 || activePlan) && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {historyData.length > 0 && (
            <section
              className={`${
                activePlan ? 'xl:col-span-6' : 'xl:col-span-12'
              } nb-card bg-white p-6 sm:p-7`}
            >
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-black/60">
                    Chronological Trajectory
                  </p>
                  <h3 className="font-display text-2xl font-extrabold text-black mt-0.5">
                    Readiness Progression
                  </h3>
                </div>
                <div className="w-10 h-10 bg-[#ffe17c] border-2 border-black rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-black" />
                </div>
              </div>

              <div className="bg-[#171e19] border-2 border-black rounded-xl p-3 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={historyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid stroke="#272727" strokeDasharray="3 3" />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: '#b7c6c2', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fill: '#b7c6c2', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip content={<NeoBrutalTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="readiness"
                      name="Readiness"
                      stroke="#ffe17c"
                      strokeWidth={3}
                      fill="#ffe17c"
                      fillOpacity={0.25}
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
              } nb-card-sage p-6 sm:p-7`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-black/70">
                    Active Curated Drill
                  </p>
                  <h3 className="font-display text-2xl font-extrabold text-black mt-0.5">
                    {activePlan.weakness_category}: {activePlan.weakness_topic}
                  </h3>
                </div>
                <span className="px-3 py-1 rounded-full font-mono text-xs font-extrabold bg-[#ffe17c] text-black border-2 border-black">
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
                      className={`w-full text-left border-2 border-black rounded-xl p-3.5 flex items-start gap-3 transition-colors ${
                        isDone ? 'bg-[#ffe17c]' : 'bg-white hover:bg-[#f4f4f5]'
                      }`}
                    >
                      <span
                        className={`mt-0.5 w-6 h-6 rounded-md flex items-center justify-center shrink-0 border-2 border-black font-mono text-[10px] font-extrabold ${
                          isDone ? 'bg-black text-[#ffe17c]' : 'bg-[#b7c6c2] text-black'
                        }`}
                      >
                        {isDone ? <Check className="w-3.5 h-3.5" /> : day.day}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-xs font-bold ${
                              isDone ? 'line-through text-black/65' : 'text-black'
                            }`}
                          >
                            {day.title}
                          </span>
                          {day.estimated_minutes && (
                            <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-black/70 shrink-0">
                              <Clock className="w-3 h-3" />
                              {day.estimated_minutes}m
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] font-medium text-black/75 mt-1 leading-relaxed">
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
          onClick={() => setSelectedCategoryModal(null)}
        >
          <div
            className="nb-card-lg bg-white max-w-xl w-full p-6 sm:p-7 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 bg-[#ffe17c] border-2 border-black rounded-full text-black">
                  Dimension Inspection
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-black mt-2">
                  {selectedCategoryModal.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCategoryModal(null)}
                className="nb-btn-white w-9 h-9 flex items-center justify-center"
                aria-label="Close inspection modal"
              >
                <X className="w-4 h-4 text-black" />
              </button>
            </div>

            <div className="bg-[#b7c6c2] border-2 border-black rounded-xl p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono font-bold uppercase text-black/70">Diagnostic Summary</p>
                <p className="text-sm font-medium text-black mt-1 leading-relaxed">
                  {selectedCategoryModal.diagnostic || 'Subtopic scores derived from your active dossier and sessions.'}
                </p>
              </div>
              <div className="text-right shrink-0 bg-[#171e19] text-[#ffe17c] border-2 border-black rounded-xl px-3.5 py-2">
                <span className="font-mono text-[10px] uppercase text-[#b7c6c2] block">
                  Score
                </span>
                <span className="font-display text-3xl font-extrabold">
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
                    className="bg-[#f4f4f5] border-2 border-black rounded-xl px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-black">{sub.topic}</p>
                      {sub.detail && (
                        <p className="text-[11px] font-medium text-black/70 mt-0.5">{sub.detail}</p>
                      )}
                    </div>
                    <span
                      className={`font-mono text-xs font-extrabold px-2.5 py-1 rounded-md border-2 border-black shrink-0 ${
                        (sub.score || 0) >= 75 ? 'bg-[#b7c6c2] text-black' : 'bg-[#ffe17c] text-black'
                      }`}
                    >
                      {Math.round(sub.score || 0)}%
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs font-medium text-black/75">
                  No granular subtopics recorded for this pillar yet.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t-2 border-black">
              <button
                type="button"
                onClick={() => setSelectedCategoryModal(null)}
                className="nb-btn-white px-5 py-2.5 text-xs"
              >
                Close
              </button>
              <button
                type="button"
                disabled={generatingPlan}
                onClick={() => handleGeneratePractice(selectedCategoryModal)}
                className="nb-btn-black-sm inline-flex items-center gap-2 px-5 py-2.5 text-xs"
              >
                <Zap className="w-3.5 h-3.5 text-[#ffe17c] fill-[#ffe17c]" />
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
