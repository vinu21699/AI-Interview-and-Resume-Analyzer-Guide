import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import {
  FileText, TrendingUp, Target, ArrowRight,
  ChevronRight, RefreshCw, BookOpen, Check,
  UploadCloud, X
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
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
  const readinessVerdict = isNewCandidate ? 'BASELINE_PENDING' : (readinessData?.verdict || 'AWAITING_DATA').toUpperCase().replace(/\s+/g, '_');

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
  const detectedSkillsEntries = Object.entries(groupedSkills).filter(([, items]) => items && items.length > 0);
  const totalSkillsCount = detectedSkillsEntries.reduce((acc, [, items]) => acc + items.length, 0);

  const breakdownEntries = readinessData?.breakdown ? Object.entries(readinessData.breakdown) : [];
  const realWeaknesses = readinessData?.weaknesses || [];
  const realStrengths = readinessData?.strengths || [];
  const realNextSteps = readinessData?.next_steps || [];

  const checksPct = latestResume?.total_checks_count
    ? Math.round((latestResume.passed_checks_count / latestResume.total_checks_count) * 100)
    : 0;

  const getStatusTagClass = (score) => {
    if (score >= 75) return 'bg-[#4B5542] text-[#F2F1EC] util-ink-light';
    if (score >= 60) return 'bg-[#B45309] text-[#F2F1EC] util-ink-light';
    return 'bg-[#991B1B] text-[#F2F1EC] util-ink-light';
  };

  const getBarColorClass = (score) => {
    if (score >= 75) return 'bg-[#4B5542]';
    if (score >= 60) return 'bg-[#B45309]';
    return 'bg-[#991B1B]';
  };

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-7xl mx-auto font-sans">
      
      {/* TOP OPERATIONAL COMMAND STRIP */}
      <div className="util-panel px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="font-mono space-y-0.5">
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#4B4F47]">
            <span>SYS_MODULE: DASHBOARD</span>
            <span>|</span>
            <span>OPERATOR: {(user?.name || 'CANDIDATE').toUpperCase()}</span>
            <span>|</span>
            <span>STATUS: [{readinessVerdict}]</span>
          </div>
          <h1 className="text-base sm:text-lg font-bold uppercase tracking-tight text-[#1B1D1A]">
            CANDIDATE DIAGNOSTIC &amp; RESUME SPECIFICATION MATRIX
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={loadDashboardData}
            disabled={loading}
            className="btn-secondary flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>SYNC</span>
          </button>
          <Link
            to="/resume-analyzer"
            className="btn-primary flex items-center gap-1.5"
          >
            <UploadCloud className="w-3.5 h-3.5 util-ink-light" />
            <span className="util-ink-light">{latestResume ? 'UPLOAD RESUME' : 'INIT RESUME'}</span>
          </Link>
        </div>
      </div>

      {/* NEW CANDIDATE ONBOARDING BLOCK */}
      {isNewCandidate && (
        <div className="util-panel overflow-hidden">
          <div className="util-header-strip px-4 py-2 font-mono text-[11px] font-bold uppercase flex items-center justify-between">
            <span>NOTICE // BASELINE INITIALIZATION REQUIRED</span>
            <span>CODE: INIT-00</span>
          </div>
          <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-mono text-sm font-bold uppercase text-[#1B1D1A]">
                NO RESUME OR ASSESSMENT LOGS DETECTED
              </h2>
              <p className="text-xs text-[#4B4F47] max-w-2xl">
                Upload a PDF or DOCX resume to index your technical skill inventory, run the 27-point ATS structural audit, and initialize readiness metrics.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Link to="/resume-analyzer" className="btn-accent flex items-center gap-1.5">
                <UploadCloud className="w-3.5 h-3.5 util-ink-light" />
                <span className="util-ink-light">UPLOAD FIRST RESUME</span>
              </Link>
              <Link to="/project-defense" className="btn-secondary">
                START PROJECT VIVA
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 01 & 02: READINESS SPEC (4 COLS) + ACTIVE RESUME SPEC (8 COLS) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        
        {/* 01 // PLACEMENT READINESS INDEX */}
        <div className="lg:col-span-4 util-panel flex flex-col justify-between">
          <div className="util-header-strip px-4 py-2 font-mono text-[11px] font-bold uppercase flex items-center justify-between">
            <span>01 // READINESS INDEX</span>
            <span className="px-1.5 py-0.5 bg-[#1B1D1A] text-[#F2F1EC] util-ink-light text-[10px]">
              {readinessData?.evaluated_count || 0}/{readinessData?.total_dimensions || 6} ACTIVE
            </span>
          </div>

          <div className="p-5 space-y-5 my-auto">
            <div className="flex items-baseline justify-between border-b border-[#1B1D1A]/25 pb-4">
              <div>
                <span className="text-[10px] font-mono uppercase text-[#4B4F47] block">COMPOSITE SCORE</span>
                <div className="flex items-baseline gap-1 font-mono">
                  <span className="text-5xl font-bold tabular-nums text-[#1B1D1A]">
                    {isNewCandidate ? '--' : readinessScore}
                  </span>
                  <span className="text-sm text-[#4B4F47]">/100</span>
                </div>
              </div>
              <span className={`px-2 py-1 text-[10px] font-mono font-bold uppercase border border-[#1B1D1A] ${
                isNewCandidate ? 'bg-[#E4E3DC] text-[#1B1D1A]' : getStatusTagClass(readinessScore)
              }`}>
                {readinessVerdict}
              </span>
            </div>

            {/* Segmented Linear Gauge */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] font-mono text-[#4B4F47]">
                <span>OVERALL OUTPUT</span>
                <span className="font-bold text-[#1B1D1A]">{isNewCandidate ? '0%' : `${readinessScore}%`}</span>
              </div>
              <div className="w-full h-3 bg-[#E4E3DC] border border-[#1B1D1A]">
                <div
                  className={`h-full transition-all duration-500 ${getBarColorClass(readinessScore)}`}
                  style={{ width: `${isNewCandidate ? 0 : readinessScore}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
              <div className="util-subpanel p-2">
                <span className="text-[10px] text-[#4B4F47] block">TARGET ROLE</span>
                <span className="font-bold text-[#1B1D1A] truncate block">{user?.preferred_job_role || 'Software Engineer'}</span>
              </div>
              <div className="util-subpanel p-2">
                <span className="text-[10px] text-[#4B4F47] block">UPLOADS LOGGED</span>
                <span className="font-bold text-[#1B1D1A]">{stats?.total_resumes ?? 0} FILE(S)</span>
              </div>
            </div>
          </div>

          <div className="px-4 py-2.5 bg-[#E9E8E1] border-t border-[#1B1D1A] flex items-center justify-between font-mono text-[11px]">
            <span className="text-[#4B4F47]">NEXT: VIVA VERIFICATION</span>
            <Link to="/project-defense" className="font-bold text-[#1B1D1A] hover:underline flex items-center gap-1 uppercase">
              <span>LAUNCH</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* 02 // ACTIVE UPLOADED RESUME RECORD */}
        <div className="lg:col-span-8 util-panel flex flex-col justify-between">
          <div className="util-header-strip px-4 py-2 font-mono text-[11px] font-bold uppercase flex flex-wrap items-center justify-between gap-2">
            <span>02 // ACTIVE UPLOADED RESUME RECORD</span>
            {latestResume && (
              <div className="flex items-center gap-2">
                {latestResume.grade && (
                  <span className="px-1.5 py-0.5 bg-[#F2F1EC] border border-[#1B1D1A] text-[10px]">
                    GRADE: {latestResume.grade.toUpperCase()}
                  </span>
                )}
                <span className="px-2 py-0.5 bg-[#4B5542] text-[#F2F1EC] util-ink-light text-[10px]">
                  ATS: {latestResume.ats_score}/100
                </span>
              </div>
            )}
          </div>

          {latestResume ? (
            <>
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                  <div className="sm:col-span-8 util-subpanel p-3 flex items-center gap-3 min-w-0">
                    <FileText className="w-4 h-4 shrink-0 text-[#1B1D1A]" />
                    <div className="min-w-0">
                      <span className="text-[10px] font-mono text-[#4B4F47] block">FILENAME</span>
                      <span className="text-xs sm:text-sm font-mono font-bold text-[#1B1D1A] block truncate" title={latestResume.filename}>
                        {latestResume.filename}
                      </span>
                    </div>
                  </div>
                  <div className="sm:col-span-4 util-subpanel p-3 font-mono">
                    <span className="text-[10px] text-[#4B4F47] block">27-POINT AUDIT</span>
                    <span className="text-sm font-bold text-[#1B1D1A]">
                      {latestResume.passed_checks_count}/{latestResume.total_checks_count} PASS ({checksPct}%)
                    </span>
                  </div>
                </div>

                {/* Flat ATS Verification Bar */}
                {latestResume.total_checks_count > 0 && (
                  <div className="w-full h-2.5 bg-[#E4E3DC] border border-[#1B1D1A]">
                    <div
                      className="h-full bg-[#4B5542] transition-all duration-500"
                      style={{ width: `${checksPct}%` }}
                    />
                  </div>
                )}

                {/* Categorized Technical Skill Matrix */}
                <div className="space-y-2">
                  <span className="text-[11px] font-mono font-bold uppercase text-[#1B1D1A] block">
                    INDEXED SKILL INVENTORY ({totalSkillsCount})
                  </span>
                  {detectedSkillsEntries.length > 0 ? (
                    <div className="border border-[#1B1D1A]/35 divide-y divide-[#1B1D1A]/20 bg-[#F9F8F5] max-h-36 overflow-y-auto">
                      {detectedSkillsEntries.map(([group, items]) => (
                        <div key={group} className="px-3 py-2 flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 text-xs">
                          <span className="font-mono text-[10px] font-bold uppercase text-[#4B4F47] w-28 shrink-0">
                            {group}:
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {items.map((skill, idx) => (
                              <span
                                key={idx}
                                className="px-1.5 py-0.5 bg-[#E4E3DC] border border-[#1B1D1A]/40 font-mono text-[11px] text-[#1B1D1A]"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs font-mono text-[#4B4F47]">No skill tags indexed from uploaded document.</p>
                  )}
                </div>
              </div>

              <div className="px-4 py-2.5 bg-[#E9E8E1] border-t border-[#1B1D1A] flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                <Link to="/resume-claim-verification" className="font-bold text-[#991B1B] hover:underline uppercase">
                  [VERIFY_RESUME_CLAIMS]
                </Link>
                <Link to="/resume-analyzer" className="font-bold text-[#1B1D1A] hover:underline flex items-center gap-1 uppercase">
                  <span>[INSPECT_27_CHECKS]</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </>
          ) : (
            <div className="p-8 text-center font-mono space-y-3 my-auto">
              <p className="text-xs font-bold uppercase text-[#1B1D1A]">[NO ACTIVE RESUME DOCUMENT]</p>
              <Link to="/resume-analyzer" className="btn-primary inline-block">
                UPLOAD RESUME
              </Link>
            </div>
          )}
        </div>

      </div>

      {/* SECTION 03: 6-CELL HORIZONTAL SPEC GRID */}
      <div className="util-panel overflow-hidden">
        <div className="util-header-strip px-4 py-2 font-mono text-[11px] font-bold uppercase">
          03 // EVALUATION PILLAR MATRIX
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x divide-[#1B1D1A]/30">
          {breakdownEntries.map(([label, info], idx) => {
            const isPending = isNewCandidate || !info?.evaluated;
            return (
              <div key={idx} className="p-3.5 flex flex-col justify-between space-y-2.5">
                <div className="flex items-center justify-between font-mono text-[10px] text-[#4B4F47]">
                  <span className="truncate pr-1 uppercase font-semibold" title={label}>{label}</span>
                  <span>{info?.weight}</span>
                </div>
                <div className="font-mono text-xl font-bold tabular-nums text-[#1B1D1A]">
                  {isPending ? 'PENDING' : `${info.score}%`}
                </div>
                <div className="w-full h-1.5 bg-[#E4E3DC] border border-[#1B1D1A]/50">
                  <div
                    className={`h-full ${isPending ? 'bg-transparent' : getBarColorClass(info.score)}`}
                    style={{ width: `${isPending ? 0 : info.score}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 04: 3-COLUMN DIAGNOSTIC REPORT */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Confirmed Strengths */}
        <div className="util-panel overflow-hidden">
          <div className="util-header-strip px-4 py-2 font-mono text-[11px] font-bold uppercase flex items-center justify-between">
            <span>STRENGTHS (&ge;75%)</span>
            <span className="text-[#364B2E]">[PASS]</span>
          </div>
          <div className="p-4 space-y-2">
            {isNewCandidate ? (
              <p className="text-xs font-mono text-[#4B4F47]">Awaiting evaluation.</p>
            ) : realStrengths.length > 0 ? (
              <>
                {realStrengths.map((s, i) => (
                  <div key={i} className="util-subpanel px-3 py-2 flex items-center justify-between font-mono text-xs">
                    <span className="font-semibold text-[#1B1D1A]">{s.label}</span>
                    <span className="px-1.5 py-0.5 text-[11px] font-bold bg-[#4B5542] text-[#F2F1EC] util-ink-light">
                      {s.score}%
                    </span>
                  </div>
                ))}
                {latestResume?.strengths?.[0] && (
                  <p className="text-[11px] text-[#4B4F47] leading-relaxed pt-1">
                    {latestResume.strengths[0].replace(/^\[[^\]]+\]\s*/, '')}
                  </p>
                )}
              </>
            ) : (
              <p className="text-xs font-mono text-[#4B4F47]">No verified strengths above 75% yet.</p>
            )}
          </div>
        </div>

        {/* Deficits & Gaps */}
        <div className="util-panel overflow-hidden">
          <div className="util-header-strip px-4 py-2 font-mono text-[11px] font-bold uppercase flex items-center justify-between">
            <span>DEFICITS &amp; GAPS (&lt;75%)</span>
            <span className="text-[#991B1B]">[WARN]</span>
          </div>
          <div className="p-4 space-y-2">
            {isNewCandidate ? (
              <p className="text-xs font-mono text-[#4B4F47]">Awaiting baseline scan.</p>
            ) : (realWeaknesses.length > 0 || latestResume?.weaknesses?.length > 0) ? (
              <>
                {realWeaknesses.map((w, i) => (
                  <div key={i} className="util-subpanel px-3 py-2 flex items-center justify-between font-mono text-xs">
                    <span className="font-semibold text-[#1B1D1A]">{w.label}</span>
                    <span className={`px-1.5 py-0.5 text-[11px] font-bold ${getStatusTagClass(w.score)}`}>
                      {w.score}%
                    </span>
                  </div>
                ))}
                {latestResume?.missing_keywords?.length > 0 && (
                  <div className="p-2 border border-[#1B1D1A]/40 bg-[#E4E3DC] font-mono text-[11px] text-[#1B1D1A]">
                    MISSING_KW: {latestResume.missing_keywords.join(', ')}
                  </div>
                )}
              </>
            ) : (
              <p className="text-xs font-mono text-[#364B2E] font-semibold">NO DEFICITS DETECTED (&ge;75%).</p>
            )}
          </div>
        </div>

        {/* Action Queue */}
        <div className="util-panel overflow-hidden">
          <div className="util-header-strip px-4 py-2 font-mono text-[11px] font-bold uppercase flex items-center justify-between">
            <span>ACTION QUEUE</span>
            <span>[EXEC]</span>
          </div>
          <div className="p-4 space-y-2">
            {realNextSteps.map((step, i) => (
              <Link
                key={i}
                to={step.route || '/resume-analyzer'}
                className="util-subpanel px-3 py-2 flex items-center justify-between text-xs font-mono hover:bg-[#D7D6CE] transition-colors group"
              >
                <span className="truncate pr-2 font-semibold text-[#1B1D1A]">
                  {`0${i + 1}. ${step.title}`}
                </span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 text-[#1B1D1A]" />
              </Link>
            ))}
          </div>
        </div>

      </div>

      {/* SECTION 05: RADAR & DIMENSION SPECIFICATION TABLE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        
        <div className="lg:col-span-5 util-panel overflow-hidden">
          <div className="util-header-strip px-4 py-2 font-mono text-[11px] font-bold uppercase flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5" /> 04 // TELEMETRY RADAR
            </span>
            <span>7-AXIS</span>
          </div>

          <div className="h-72 p-3 flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="58%" data={radarItems}>
                <PolarGrid stroke="rgba(27,29,26,0.28)" />
                <PolarAngleAxis dataKey="subject" stroke="#1B1D1A" tick={{ fontSize: 10, fill: '#1B1D1A', fontFamily: 'IBM Plex Mono' }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="rgba(27,29,26,0.4)" tick={{ fontSize: 9, fill: '#4B4F47' }} />
                <Radar
                  name="Candidate"
                  dataKey="A"
                  stroke="#1B1D1A"
                  strokeWidth={2}
                  fill="#4B5542"
                  fillOpacity={isNewCandidate ? 0.1 : 0.42}
                />
              </RadarChart>
            </ResponsiveContainer>

            {isNewCandidate && (
              <div className="absolute inset-0 bg-[#F2F1EC]/90 flex flex-col items-center justify-center p-4 text-center space-y-2 font-mono">
                <span className="text-xs font-bold uppercase text-[#1B1D1A]">[RADAR OFFLINE — NO RESUME]</span>
                <Link to="/resume-analyzer" className="btn-primary">UPLOAD RESUME</Link>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 util-panel overflow-hidden">
          <div className="util-header-strip px-4 py-2 font-mono text-[11px] font-bold uppercase flex items-center justify-between">
            <span>05 // DIMENSION SPECIFICATION LOG</span>
            <span className="text-[10px] text-[#4B4F47]">SELECT ROW TO INSPECT</span>
          </div>

          <div className="divide-y divide-[#1B1D1A]/25">
            {weaknessData?.categories?.map((cat, idx) => {
              const isCatPending = isNewCandidate || !cat.evaluated;
              return (
                <div
                  key={idx}
                  onClick={() => !isCatPending && setSelectedCategoryModal(cat)}
                  className={`px-4 py-3 flex items-center justify-between gap-4 font-mono text-xs transition-colors ${
                    isCatPending ? 'opacity-60 cursor-default' : 'cursor-pointer hover:bg-[#E4E3DC]'
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-[#4B4F47]">{`0${idx + 1}`}</span>
                      <span className="font-bold text-[#1B1D1A] uppercase">{cat.name}</span>
                    </div>
                    <span className="text-[11px] text-[#4B4F47] block truncate">
                      {isCatPending ? 'STATUS: PENDING' : `FOCUS: ${cat.weakest_topic || cat.status}`}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="hidden sm:block w-24 h-2 bg-[#E4E3DC] border border-[#1B1D1A]/50">
                      <div
                        className={`h-full ${isCatPending ? 'bg-transparent' : getBarColorClass(cat.score)}`}
                        style={{ width: `${isCatPending ? 0 : cat.score}%` }}
                      />
                    </div>
                    <span className={`px-2 py-0.5 text-[11px] font-bold border border-[#1B1D1A] min-w-[64px] text-center ${
                      isCatPending ? 'bg-[#E4E3DC] text-[#4B4F47]' : getStatusTagClass(cat.score)
                    }`}>
                      {isCatPending ? 'PENDING' : `${cat.score}%`}
                    </span>
                    {!isCatPending && <ChevronRight className="w-4 h-4 text-[#1B1D1A]" />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* SECTION 06: PRACTICE CURRICULUM & TRAJECTORY LOG */}
      {(activePlan || (improvementHistory?.chart_data?.length > 1)) && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {activePlan && (
            <div className={`${improvementHistory?.chart_data?.length > 1 ? 'lg:col-span-7' : 'lg:col-span-12'} util-panel overflow-hidden`}>
              <div className="util-header-strip px-4 py-2 font-mono text-[11px] font-bold uppercase flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" /> 06 // 7-DAY DRILL SCHEDULE ({activePlan.weakness_category})
                </span>
                <span>{activePlan.completed_days?.length || 0}/7 COMPLETE</span>
              </div>

              <div className="divide-y divide-[#1B1D1A]/25">
                {activePlan.days_plan?.map((d) => {
                  const isCompleted = activePlan.completed_days?.includes(d.day);
                  return (
                    <div
                      key={d.day}
                      onClick={() => handleToggleDay(activePlan.id, d.day, isCompleted)}
                      className={`px-4 py-3 cursor-pointer flex items-start justify-between gap-3 transition-colors ${
                        isCompleted ? 'bg-[#E4E3DC] opacity-75' : 'hover:bg-[#E9E8E1]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-4 h-4 border border-[#1B1D1A] mt-0.5 flex items-center justify-center shrink-0 ${
                          isCompleted ? 'bg-[#4B5542] text-[#F2F1EC]' : 'bg-white'
                        }`}>
                          {isCompleted && <Check className="w-3 h-3 stroke-[3] util-ink-light" />}
                        </div>
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2 font-mono text-xs">
                            <span className="text-[#4B4F47] font-bold">[D0{d.day}]</span>
                            <h5 className={`font-bold ${isCompleted ? 'line-through text-[#4B4F47]' : 'text-[#1B1D1A]'}`}>{d.title}</h5>
                          </div>
                          <p className="text-[11px] text-[#4B4F47]">{d.description}</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-[#4B4F47] shrink-0">{d.estimated_minutes}MIN</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {improvementHistory?.chart_data?.length > 1 && (
            <div className={`${activePlan ? 'lg:col-span-5' : 'lg:col-span-12'} util-panel overflow-hidden`}>
              <div className="util-header-strip px-4 py-2 font-mono text-[11px] font-bold uppercase flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5" /> 07 // READINESS TELEMETRY LOG
                </span>
                <span>SNAPSHOTS</span>
              </div>
              <div className="p-4">
                <div className="h-52 p-2 bg-[#E9E8E1] border border-[#1B1D1A]/40">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={improvementHistory.chart_data}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(27,29,26,0.18)" />
                      <XAxis dataKey="name" stroke="#1B1D1A" tick={{ fontSize: 10, fontFamily: 'IBM Plex Mono' }} />
                      <YAxis domain={[0, 100]} stroke="#1B1D1A" tick={{ fontSize: 10, fontFamily: 'IBM Plex Mono' }} />
                      <Tooltip contentStyle={{ backgroundColor: '#F2F1EC', border: '1px solid #1B1D1A', borderRadius: '2px', fontSize: '11px', fontFamily: 'IBM Plex Mono' }} />
                      <Area type="monotone" dataKey="readiness" stroke="#1B1D1A" strokeWidth={2} fill="#4B5542" fillOpacity={0.28} dot={{ fill: '#1B1D1A', r: 3 }} />
                      <Area type="monotone" dataKey="dsa" stroke="#9A4D06" strokeWidth={1.5} fill="#B45309" fillOpacity={0.15} dot={{ fill: '#9A4D06', r: 2.5 }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* DIMENSION SPECIFICATION MODAL */}
      {selectedCategoryModal && (
        <div
          className="fixed inset-0 z-50 bg-[#1B1D1A]/60 flex items-center justify-center p-4"
          onClick={() => setSelectedCategoryModal(null)}
        >
          <div
            className="w-full max-w-lg util-panel overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="util-header-strip px-5 py-3 flex items-center justify-between font-mono">
              <div>
                <span className="text-[10px] text-[#4B4F47] block uppercase">SPEC // DIMENSION AUDIT</span>
                <h3 className="text-sm font-bold uppercase text-[#1B1D1A] flex items-center gap-2">
                  <span>{selectedCategoryModal.name}</span>
                  <span className={`px-1.5 py-0.5 text-[11px] ${getStatusTagClass(selectedCategoryModal.score)}`}>
                    {selectedCategoryModal.score}%
                  </span>
                </h3>
              </div>
              <button
                onClick={() => setSelectedCategoryModal(null)}
                className="p-1 border border-[#1B1D1A] bg-[#F2F1EC] hover:bg-[#D7D6CE]"
              >
                <X className="w-4 h-4 text-[#1B1D1A]" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-xs font-mono text-[#1B1D1A] bg-[#E9E8E1] p-3 border border-[#1B1D1A]/40 leading-relaxed">
                {selectedCategoryModal.diagnostic}
              </p>

              {selectedCategoryModal.subtopics?.length > 0 && (
                <div className="border border-[#1B1D1A]/40 divide-y divide-[#1B1D1A]/20 max-h-60 overflow-y-auto bg-[#F9F8F5]">
                  {selectedCategoryModal.subtopics.map((sub, i) => (
                    <div key={i} className="p-3 space-y-1 font-mono">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#1B1D1A]">{sub.topic}</span>
                        <span className={`px-1.5 py-0.5 text-[10px] font-bold ${getStatusTagClass(sub.score)}`}>
                          {sub.status.toUpperCase()} ({sub.score}%)
                        </span>
                      </div>
                      {sub.detail && <p className="text-[11px] text-[#4B4F47] font-sans">{sub.detail}</p>}
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#1B1D1A]/25">
                <button
                  onClick={() => setSelectedCategoryModal(null)}
                  className="btn-secondary"
                >
                  CLOSE
                </button>
                <button
                  onClick={() => handleGeneratePractice(
                    selectedCategoryModal.name,
                    selectedCategoryModal.weakest_topic || selectedCategoryModal.name,
                    selectedCategoryModal.score
                  )}
                  className="btn-primary"
                >
                  GENERATE 7-DAY PLAN
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
