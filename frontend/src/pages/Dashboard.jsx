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

const CircularReadinessRing = ({ score = 0, size = 148, strokeWidth = 8 }) => {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safeScore / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90 relative z-10">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(237, 231, 220, 0.13)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E8913C"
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
        <span className="font-display text-4xl font-extrabold tracking-[-0.03em] text-[#EDE7DC] leading-none">
          {Math.round(safeScore)}
        </span>
        <span className="label-kicker text-[#6C7378] mt-1">
          / 100 INDEX
        </span>
      </div>
    </div>
  );
};

const LabelTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-[#0A0C0E] border border-[rgba(237,231,220,.22)] px-3.5 py-2.5">
      <p className="label-kicker text-[#E8913C] mb-1">
        {label || payload[0]?.payload?.name}
      </p>
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 text-xs text-[#EDE7DC]">
          <span className="text-[#9EA5A8] capitalize">{entry.name || entry.dataKey}:</span>
          <span className="font-mono text-[#EDE7DC]">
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
        <div className="label-surface p-8 h-40" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 label-surface p-8 h-72" />
          <div className="lg:col-span-7 label-surface p-8 h-72" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      {/* ─── HEADER ROW ─── */}
      <section className="border-b border-[rgba(237,231,220,.13)] pb-7 pt-2 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E8913C]" />
            <span className="label-kicker text-[#9EA5A8]">
              CANDIDATE TELEMETRY DOSSIER
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] text-[#EDE7DC] leading-none">
            {user?.full_name || user?.name || 'Candidate'}<span className="text-[#E8913C]">.</span>
          </h1>
          <p className="text-sm text-[#9EA5A8] leading-relaxed">
            Every index figure is traced strictly to your uploaded resume and completed sandbox or interview trials.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link to="/resume-analyzer" className="label-btn-bone rounded-full inline-flex items-center gap-2 px-5 py-2.5">
            <Upload className="w-3.5 h-3.5" />
            <span>{latestResume ? 'Re-Audit Resume' : 'Upload Resume'}</span>
          </Link>
          <Link to="/mock-interview" className="label-btn-wire rounded-full inline-flex items-center gap-2 px-5 py-2.5">
            <Flame className="w-3.5 h-3.5 text-[#E8913C]" />
            <span>Mock Stage</span>
          </Link>
        </div>
      </section>

      {/* ─── READINESS INDEX + ACTIVE UPLOADED RESUME ─── */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Placement Index */}
        <section className="xl:col-span-5 label-surface p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-[rgba(237,231,220,.13)] mb-6">
              <div>
                <p className="label-kicker text-[#6C7378]">CALIBRATION</p>
                <h2 className="font-display text-2xl font-bold text-[#EDE7DC] mt-0.5">
                  Placement Index
                </h2>
              </div>
              <span className="label-kicker text-[#E8913C]">
                {evaluatedCount}/{totalDimensions} PILLARS
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-6">
              <CircularReadinessRing score={placementReadiness} />
              <div className="space-y-2.5 text-center sm:text-left flex-1">
                <div>
                  <span className="label-kicker text-[#6C7378]">VERDICT</span>
                  <p className="font-display text-2xl font-bold text-[#EDE7DC] mt-0.5">
                    {verdict}
                  </p>
                </div>
                <p className="text-xs text-[#9EA5A8] leading-relaxed">
                  {readinessData?.is_new_candidate
                    ? 'Submit your resume and run an evaluation round to calculate full pillar weighting.'
                    : 'Weighted across Resume ATS, DSA Coding, SQL, Technical Interview, Projects, and Communication.'}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3 mt-6 pt-5 border-t border-[rgba(237,231,220,.13)]">
            {breakdownEntries.length > 0 ? (
              breakdownEntries.map(([label, item]) => {
                const isEvaluated = item?.evaluated;
                const val = Math.round(item?.score ?? 0);
                const isStrong = isEvaluated && val >= 75;
                return (
                  <div key={label} className="border-t border-[rgba(237,231,220,.13)] pt-2.5">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] text-[#9EA5A8] truncate">{label}</span>
                      <span className="font-mono text-[9px] text-[#6C7378]">{item?.weight || ''}</span>
                    </div>
                    <div className="mt-1 flex items-center justify-between">
                      <span className={`font-mono text-sm font-semibold ${isEvaluated ? (isStrong ? 'text-[#2E6B72]' : 'text-[#E8913C]') : 'text-[#6C7378]'}`}>
                        {isEvaluated ? `${val}%` : 'Pending'}
                      </span>
                      <span className={`w-1.5 h-1.5 rounded-full ${!isEvaluated ? 'bg-[#6C7378]' : isStrong ? 'bg-[#2E6B72]' : 'bg-[#E8913C]'}`} />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-full text-xs text-[#6C7378] py-2">
                No pillar records found yet.
              </div>
            )}
          </div>
        </section>

        {/* Active Uploaded Resume Dossier */}
        <section className="xl:col-span-7 label-surface p-6 sm:p-7 flex flex-col justify-between">
          {latestResume ? (
            <>
              <div>
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[rgba(237,231,220,.13)] mb-5">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-10 h-10 border border-[rgba(237,231,220,.2)] flex items-center justify-center text-[#E8913C] shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="label-kicker text-[#9EA5A8]">ACTIVE SLEEVE</span>
                        {latestResume.grade && (
                          <span className="label-kicker text-[#2E6B72]">
                            GRADE {latestResume.grade}
                          </span>
                        )}
                      </div>
                      <h2 className="font-display text-xl sm:text-2xl font-bold text-[#EDE7DC] truncate mt-0.5">
                        {latestResume.filename}
                      </h2>
                      <p className="font-mono text-[11px] text-[#6C7378] mt-0.5">
                        {stats?.total_resumes || 1} total archived
                        {latestResume.percentile_text ? ` · ${latestResume.percentile_text}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="label-kicker text-[#6C7378] block">ATS SCORE</span>
                    <span className="font-display text-3xl font-extrabold text-[#E8913C]">
                      {Math.round(latestResume.ats_score || 0)}%
                    </span>
                  </div>
                </div>

                {/* Progress Rule */}
                <div className="bg-[#0A0C0E] border border-[rgba(237,231,220,.13)] p-4 mb-5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#EDE7DC]">
                    <span>{latestResume.total_checks_count || 27}-Point Structural &amp; ATS Audit</span>
                    <div className="flex items-center gap-4 font-mono text-[11px]">
                      <span className="text-[#2E6B72]">{latestResume.passed_checks_count ?? 0} PASS</span>
                      <span className="text-[#E8913C]">{latestResume.warning_checks_count ?? 0} WARN</span>
                      <span className="text-[#9EA5A8]">{latestResume.critical_checks_count ?? 0} CRIT</span>
                    </div>
                  </div>
                  <div className="h-[3px] w-full bg-[rgba(237,231,220,.13)]">
                    <div
                      className="h-full bg-[#EDE7DC] transition-all duration-700"
                      style={{ width: `${Math.min(100, Math.max(0, latestResume.ats_score || 0))}%` }}
                    />
                  </div>
                </div>

                {/* Section Strip */}
                {resumeSectionMetrics.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 mb-5">
                    {resumeSectionMetrics.map((m) => (
                      <div key={m.label} className="border-t border-[rgba(237,231,220,.13)] pt-2">
                        <div className="label-kicker text-[#6C7378] truncate">{m.label}</div>
                        <div className="font-mono text-sm font-semibold text-[#EDE7DC] mt-0.5">
                          {Math.round(m.value)}%
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Extracted Grouped Skills (rule/type accent, never filled accent boxes) */}
                {skillGroups.length > 0 && (
                  <div className="space-y-2">
                    <span className="label-kicker text-[#6C7378] block">EXTRACTED STACK</span>
                    <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto pr-1">
                      {skillGroups.flatMap(([groupName, skills]) =>
                        (Array.isArray(skills) ? skills : []).slice(0, 6).map((skill) => (
                          <span
                            key={`${groupName}-${skill}`}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] bg-[#0A0C0E] text-[#EDE7DC] border border-[rgba(237,231,220,.16)]"
                            title={groupName}
                          >
                            <span className="w-1 h-1 rounded-full bg-[#E8913C]" />
                            {skill}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 mt-6 pt-4 border-t border-[rgba(237,231,220,.13)]">
                <p className="text-xs text-[#6C7378]">Line-by-line check logs inside Resume Suite.</p>
                <div className="flex items-center gap-3">
                  <Link to="/job-match" className="label-btn-wire rounded-full inline-flex items-center gap-1.5 px-4 py-2">
                    <Target className="w-3.5 h-3.5" />
                    <span>Match Roles</span>
                  </Link>
                  <Link to="/resume-analyzer" className="label-btn-bone rounded-full inline-flex items-center gap-1.5 px-4 py-2">
                    <span>Inspect Audit</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-10 px-4 space-y-4">
              <Upload className="w-6 h-6 text-[#E8913C]" />
              <div className="max-w-md space-y-1.5">
                <h2 className="font-display text-2xl font-bold text-[#EDE7DC]">No Active Resume Uploaded</h2>
                <p className="text-xs text-[#9EA5A8]">
                  Upload your PDF or DOCX resume to unlock 27-point ATS verification and real stack extraction.
                </p>
              </div>
              <Link to="/resume-analyzer" className="label-btn-bone rounded-full inline-flex items-center gap-2 px-6 py-2.5">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Resume</span>
              </Link>
            </div>
          )}
        </section>
      </div>

      {/* ─── THREE HAIRLINE DIAGNOSTIC PANELS ─── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Verified Strengths */}
        <section className="label-surface p-6">
          <div className="flex items-center justify-between pb-3 border-b border-[rgba(237,231,220,.13)] mb-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#2E6B72]" />
              <span className="label-kicker text-[#EDE7DC]">VERIFIED (&ge; 75%)</span>
            </div>
            <span className="font-mono text-xs text-[#2E6B72]">{verifiedStrengths.length}</span>
          </div>

          <div className="divide-y divide-[rgba(237,231,220,.13)]">
            {verifiedStrengths.length > 0 ? (
              verifiedStrengths.map((s, idx) => (
                <div key={idx} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#EDE7DC] truncate">{s.label}</p>
                    <p className="font-mono text-[10px] text-[#6C7378] truncate">{s.source}</p>
                  </div>
                  <span className="font-mono text-xs text-[#2E6B72] shrink-0">{Math.round(s.score)}%</span>
                </div>
              ))
            ) : (
              <p className="text-xs text-[#6C7378] py-2">No verified strengths above 75% yet.</p>
            )}
          </div>
        </section>

        {/* Priority Deficits */}
        <section className="label-surface p-6">
          <div className="flex items-center justify-between pb-3 border-b border-[rgba(237,231,220,.13)] mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#E8913C]" />
              <span className="label-kicker text-[#EDE7DC]">DEFICITS (&lt; 75%)</span>
            </div>
            <span className="font-mono text-xs text-[#E8913C]">{priorityDeficits.length}</span>
          </div>

          <div className="divide-y divide-[rgba(237,231,220,.13)]">
            {priorityDeficits.length > 0 ? (
              priorityDeficits.map((w, idx) => (
                <div key={idx} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#EDE7DC] truncate">{w.label}</p>
                    <p className="font-mono text-[10px] text-[#6C7378] truncate">{w.source}</p>
                  </div>
                  <span className="font-mono text-xs text-[#E8913C] shrink-0">{Math.round(w.score)}%</span>
                </div>
              ))
            ) : (
              <p className="text-xs text-[#6C7378] py-2">No evaluated deficits below 75% detected.</p>
            )}
          </div>
        </section>

        {/* Next Path */}
        <section className="label-surface p-6">
          <div className="flex items-center justify-between pb-3 border-b border-[rgba(237,231,220,.13)] mb-4">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#E8913C]" />
              <span className="label-kicker text-[#EDE7DC]">NEXT STEPS</span>
            </div>
          </div>

          <div className="divide-y divide-[rgba(237,231,220,.13)]">
            {nextSteps.length > 0 ? (
              nextSteps.slice(0, 3).map((step, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => step.route && navigate(step.route)}
                  className="w-full text-left py-2.5 flex items-center justify-between gap-3 group"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#EDE7DC] group-hover:text-[#E8913C] truncate transition-colors">
                      {step.title}
                    </p>
                    <p className="text-[11px] text-[#6C7378] line-clamp-1 mt-0.5">{step.reason}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#9EA5A8] group-hover:text-[#E8913C] shrink-0" />
                </button>
              ))
            ) : (
              <Link to="/coding-interview" className="py-2.5 flex items-center justify-between text-xs text-[#E8913C]">
                <span>Open Coding &amp; SQL Sandbox</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </section>
      </div>

      {/* ─── 7-AXIS WEAKNESS RADAR & INSPECTION ─── */}
      <section className="label-surface p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-[rgba(237,231,220,.13)] mb-6">
          <div>
            <p className="label-kicker text-[#2E6B72]">7-DIMENSION SPECTRUM</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#EDE7DC] mt-0.5">
              Skill &amp; Weakness Radar
            </h2>
          </div>

          <button
            type="button"
            onClick={() => handleGeneratePractice(null)}
            disabled={generatingPlan}
            className="label-btn-bone rounded-full inline-flex items-center gap-2 px-5 py-2.5 disabled:opacity-60"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>{generatingPlan ? 'Forging Drill...' : 'Forge 7-Day Drill'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 bg-[#0A0C0E] border border-[rgba(237,231,220,.13)] p-4 h-[340px] flex items-center justify-center">
            {radarChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="56%" data={radarChartData}>
                  <PolarGrid stroke="rgba(237, 231, 220, 0.13)" />
                  <PolarAngleAxis
                    dataKey="subject"
                    tick={{ fill: '#EDE7DC', fontSize: 11, fontFamily: 'Sora' }}
                  />
                  <PolarRadiusAxis
                    angle={30}
                    domain={[0, 100]}
                    tick={{ fill: '#6C7378', fontSize: 9 }}
                    axisLine={false}
                  />
                  <Radar
                    name="Mastery"
                    dataKey="score"
                    stroke="#E8913C"
                    strokeWidth={2}
                    fill="#2E6B72"
                    fillOpacity={0.28}
                  />
                  <Tooltip content={<LabelTooltip />} />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-xs text-[#6C7378]">
                Radar populates once dimensions are evaluated.
              </div>
            )}
          </div>

          <div className="lg:col-span-6 divide-y divide-[rgba(237,231,220,.13)] border-y border-[rgba(237,231,220,.13)]">
            {radarCategories.map((cat) => {
              const isEvaluated = cat.evaluated;
              const scoreVal = Math.round(cat.score || 0);
              const isStrong = isEvaluated && scoreVal >= 75;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => setSelectedCategoryModal(cat)}
                  className="w-full py-3.5 px-2 text-left flex items-center justify-between gap-4 group hover:bg-[#0A0C0E] transition-colors"
                >
                  <div className="min-w-0">
                    <span className="font-display font-bold text-base text-[#EDE7DC] group-hover:text-[#E8913C] transition-colors block">
                      {cat.name}
                    </span>
                    <span className="text-[11px] text-[#6C7378] line-clamp-1">
                      {cat.diagnostic || cat.weakest_topic || 'Inspect breakdown'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`font-mono text-xs ${!isEvaluated ? 'text-[#6C7378]' : isStrong ? 'text-[#2E6B72]' : 'text-[#E8913C]'}`}>
                      {isEvaluated ? `${scoreVal}%` : 'Pending'}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#6C7378] group-hover:text-[#E8913C]" />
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
            <section className={`${activePlan ? 'xl:col-span-6' : 'xl:col-span-12'} label-surface p-6 sm:p-7`}>
              <div className="flex items-center justify-between pb-4 border-b border-[rgba(237,231,220,.13)] mb-5">
                <div>
                  <p className="label-kicker text-[#6C7378]">CHRONOLOGICAL</p>
                  <h3 className="font-display text-2xl font-bold text-[#EDE7DC] mt-0.5">
                    Readiness Trajectory
                  </h3>
                </div>
                <BarChart3 className="w-4 h-4 text-[#E8913C]" />
              </div>

              <div className="bg-[#0A0C0E] border border-[rgba(237,231,220,.13)] p-3 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={historyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid stroke="rgba(237,231,220,0.08)" strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fill: '#9EA5A8', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#9EA5A8', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<LabelTooltip />} />
                    <Area type="monotone" dataKey="readiness" name="Readiness" stroke="#E8913C" strokeWidth={2} fill="#2E6B72" fillOpacity={0.22} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>
          )}

          {activePlan && (
            <section className={`${historyData.length > 0 ? 'xl:col-span-6' : 'xl:col-span-12'} label-surface p-6 sm:p-7`}>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[rgba(237,231,220,.13)] mb-5">
                <div>
                  <p className="label-kicker text-[#E8913C]">ACTIVE DRILL</p>
                  <h3 className="font-display text-2xl font-bold text-[#EDE7DC] mt-0.5">
                    {activePlan.weakness_category}: {activePlan.weakness_topic}
                  </h3>
                </div>
                <span className="font-mono text-xs text-[#2E6B72]">
                  {(activePlan.completed_days || []).length}/{(activePlan.days_plan || []).length} DAYS
                </span>
              </div>

              <div className="divide-y divide-[rgba(237,231,220,.13)] max-h-64 overflow-y-auto pr-1">
                {(activePlan.days_plan || []).map((day) => {
                  const isDone = (activePlan.completed_days || []).includes(day.day);
                  return (
                    <button
                      key={day.day}
                      type="button"
                      disabled={togglingDay === day.day}
                      onClick={() => handleToggleDay(day.day)}
                      className="w-full text-left py-3 flex items-start gap-3 group hover:bg-[#0A0C0E] px-2 transition-colors"
                    >
                      <span
                        className={`mt-0.5 w-5 h-5 flex items-center justify-center shrink-0 border font-mono text-[10px] ${
                          isDone ? 'border-[#2E6B72] text-[#2E6B72]' : 'border-[rgba(237,231,220,.2)] text-[#9EA5A8]'
                        }`}
                      >
                        {isDone ? <Check className="w-3 h-3" /> : day.day}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-xs font-medium ${isDone ? 'line-through text-[#6C7378]' : 'text-[#EDE7DC]'}`}>
                            {day.title}
                          </span>
                          {day.estimated_minutes && (
                            <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#6C7378] shrink-0">
                              <Clock className="w-3 h-3" />
                              {day.estimated_minutes}m
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#9EA5A8] mt-1 leading-relaxed">{day.description}</p>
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A0C0E]/85"
          onClick={() => setSelectedCategoryModal(null)}
        >
          <div
            className="label-surface max-w-xl w-full p-6 sm:p-7 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[rgba(237,231,220,.13)]">
              <div>
                <span className="label-kicker text-[#E8913C]">DIMENSION INSPECTION</span>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#EDE7DC] mt-1">
                  {selectedCategoryModal.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCategoryModal(null)}
                className="p-2 border border-[rgba(237,231,220,.2)] text-[#9EA5A8] hover:text-[#E8913C] hover:border-[#E8913C]"
                aria-label="Close inspection modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 bg-[#0A0C0E] border border-[rgba(237,231,220,.13)] p-4">
              <div>
                <p className="label-kicker text-[#6C7378]">DIAGNOSTIC</p>
                <p className="text-sm text-[#EDE7DC] mt-1 leading-relaxed">
                  {selectedCategoryModal.diagnostic || 'Subtopic breakdown from active dossier.'}
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="label-kicker text-[#6C7378] block">SCORE</span>
                <span className="font-display text-3xl font-extrabold text-[#E8913C]">
                  {selectedCategoryModal.evaluated ? `${Math.round(selectedCategoryModal.score || 0)}%` : '—'}
                </span>
              </div>
            </div>

            <div className="divide-y divide-[rgba(237,231,220,.13)] max-h-60 overflow-y-auto pr-1">
              {(selectedCategoryModal.subtopics || []).length > 0 ? (
                selectedCategoryModal.subtopics.map((sub, i) => (
                  <div key={i} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#EDE7DC]">{sub.topic}</p>
                      {sub.detail && <p className="text-[11px] text-[#9EA5A8] mt-0.5">{sub.detail}</p>}
                    </div>
                    <span className={`font-mono text-xs shrink-0 ${(sub.score || 0) >= 75 ? 'text-[#2E6B72]' : 'text-[#E8913C]'}`}>
                      {Math.round(sub.score || 0)}%
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#6C7378] py-3">No granular subtopics recorded yet.</p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-[rgba(237,231,220,.13)]">
              <button
                type="button"
                onClick={() => setSelectedCategoryModal(null)}
                className="label-btn-wire rounded-full px-5 py-2"
              >
                Close
              </button>
              <button
                type="button"
                disabled={generatingPlan}
                onClick={() => handleGeneratePractice(selectedCategoryModal)}
                className="label-btn-bone rounded-full inline-flex items-center gap-2 px-5 py-2"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>{generatingPlan ? 'Forging Drill...' : `Forge ${selectedCategoryModal.name} Plan`}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
