import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, TrendingUp, Award, Activity, FileCheck, ArrowRight } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  BarChart, Bar
} from 'recharts';
import api from '../services/api';

const TenebrismTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="tenebrism-card rounded-2xl px-3.5 py-2.5 border border-[rgba(220,169,91,0.3)] shadow-2xl">
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#DCA95B] mb-1">
        {label}
      </p>
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 text-xs text-[#F5EFE6]">
          <span className="text-[#9E8F7B]">{entry.name || entry.dataKey}:</span>
          <span className="font-mono font-semibold text-[#FAE1B4]">
            {Math.round(Number(entry.value) || 0)}%
          </span>
        </div>
      ))}
    </div>
  );
};

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/resume/my-stats')
      .then((res) => {
        setStats(res.data);
      })
      .catch(() => {
        setStats({ total_resumes: 0, trajectory: [] });
      })
      .finally(() => setLoading(false));
  }, []);

  const totalResumes = stats?.total_resumes || 0;

  const categoryScoreData = stats ? [
    { name: 'Keywords', score: stats.keywords_score || 0 },
    { name: 'Formatting', score: stats.formatting_score || 0 },
    { name: 'Skills', score: stats.skills_score || 0 },
    { name: 'Experience', score: stats.experience_score || 0 },
    { name: 'Projects', score: stats.projects_score || 0 },
    { name: 'Education', score: stats.education_score || 0 },
  ] : [];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="tenebrism-card rounded-[28px] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[rgba(220,169,91,0.1)] border border-[rgba(220,169,91,0.28)] text-[#FAE1B4] text-[10px] font-mono uppercase tracking-[0.2em]">
            <BarChart3 className="w-3.5 h-3.5 text-[#DCA95B]" />
            <span>Candidate Metrics</span>
          </div>
          <h1 className="font-display tenebrism-title text-3xl sm:text-4xl font-semibold tracking-tight">
            Career Analytics
          </h1>
          <p className="text-sm text-[#9E8F7B] max-w-2xl leading-relaxed">
            Historical score trajectories, formatting benchmarks, and technical proficiency trends derived directly from your uploaded resume audits.
          </p>
        </div>

        <Link
          to="/admin?tab=analytics"
          className="btn-3d-obsidian px-5 py-2.5 rounded-full text-xs font-medium flex items-center gap-2 self-start sm:self-auto shrink-0"
        >
          <Activity className="w-3.5 h-3.5 text-[#DCA95B]" />
          <span>System analytics</span>
        </Link>
      </div>

      {loading ? (
        <div className="tenebrism-card rounded-[26px] p-12 text-center text-[#9E8F7B] text-xs flex items-center justify-center gap-2.5">
          <span className="w-4 h-4 rounded-full border-2 border-[#DCA95B] border-t-transparent animate-spin"></span>
          <span>Loading analytics data...</span>
        </div>
      ) : totalResumes === 0 ? (
        <div className="tenebrism-card rounded-[28px] p-10 text-center space-y-4 max-w-xl mx-auto">
          <div className="w-12 h-12 rounded-full bg-[rgba(220,169,91,0.12)] border border-[rgba(220,169,91,0.28)] text-[#DCA95B] mx-auto flex items-center justify-center">
            <FileCheck className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-semibold text-[#F5EFE6]">
              No evaluation data found
            </h2>
            <p className="text-xs sm:text-sm text-[#9E8F7B] max-w-md mx-auto leading-relaxed">
              Upload your resume in the Resume Analyzer to generate your initial ATS score progression and technical skill matrix.
            </p>
          </div>
          <Link
            to="/resume-analyzer"
            className="btn-3d-gold px-6 py-3 rounded-full text-xs font-semibold inline-flex items-center gap-2"
          >
            <span>Analyze first resume</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="tenebrism-card rounded-[24px] p-5 space-y-1">
              <span className="text-[10px] font-mono text-[#9E8F7B] uppercase tracking-[0.18em]">
                Uploaded resumes
              </span>
              <div className="font-display text-3xl font-semibold text-[#F5EFE6] tabular-nums">
                {stats.total_resumes}
              </div>
              <span className="text-[11px] text-[#7D6E5D]">Total revisions parsed</span>
            </div>

            <div className="tenebrism-card rounded-[24px] p-5 space-y-1">
              <span className="text-[10px] font-mono text-[#9E8F7B] uppercase tracking-[0.18em]">
                Latest ATS score
              </span>
              <div className="font-display text-3xl font-semibold text-[#8CE0A7] tabular-nums">
                {stats.latest_ats_score}%
              </div>
              <span className="text-[11px] text-[#7D6E5D]">Most recent upload</span>
            </div>

            <div className="tenebrism-card rounded-[24px] p-5 space-y-1">
              <span className="text-[10px] font-mono text-[#9E8F7B] uppercase tracking-[0.18em]">
                Average ATS score
              </span>
              <div className="font-display text-3xl font-semibold text-[#FAE1B4] tabular-nums">
                {stats.avg_ats_score}%
              </div>
              <span className="text-[11px] text-[#7D6E5D]">Across all audits</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Real ATS Line Chart */}
            <div className="tenebrism-card rounded-[26px] p-6 space-y-4">
              <h3 className="text-xs font-mono text-[#DCA95B] uppercase tracking-[0.18em] flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                <span>Score trajectory</span>
              </h3>
              <div className="tenebrism-well rounded-2xl p-3 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats.trajectory || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(220,169,91,0.1)" />
                    <XAxis dataKey="name" stroke="#9E8F7B" tick={{ fontSize: 10, fontFamily: 'JetBrains Mono' }} />
                    <YAxis domain={[0, 100]} stroke="#9E8F7B" tick={{ fontSize: 10, fontFamily: 'JetBrains Mono' }} />
                    <Tooltip content={<TenebrismTooltip />} />
                    <Line type="monotone" dataKey="score" name="ATS Score" stroke="#DCA95B" strokeWidth={2.5} dot={{ r: 4, fill: '#FAE1B4' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Category Performance Bar Chart */}
            <div className="tenebrism-card rounded-[26px] p-6 space-y-4">
              <h3 className="text-xs font-mono text-[#DCA95B] uppercase tracking-[0.18em] flex items-center gap-2">
                <Award className="w-4 h-4" />
                <span>Component breakdown</span>
              </h3>
              <div className="tenebrism-well rounded-2xl p-3 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryScoreData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(220,169,91,0.1)" />
                    <XAxis dataKey="name" stroke="#9E8F7B" tick={{ fontSize: 10, fontFamily: 'JetBrains Mono' }} />
                    <YAxis domain={[0, 100]} stroke="#9E8F7B" tick={{ fontSize: 10, fontFamily: 'JetBrains Mono' }} />
                    <Tooltip content={<TenebrismTooltip />} />
                    <Bar dataKey="score" name="Score" fill="#DCA95B" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Breakdown Cards */}
          <div className="tenebrism-card rounded-[26px] p-6 space-y-4">
            <h3 className="text-xs font-mono text-[#DCA95B] uppercase tracking-[0.18em] flex items-center gap-2">
              <Activity className="w-4 h-4" />
              <span>Latest evaluation summary</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="tenebrism-well rounded-2xl p-4 flex justify-between items-center">
                <span className="text-[#D2C5B4]">Formatting score</span>
                <span className="font-mono text-[#8CE0A7] tabular-nums font-bold">{stats.formatting_score} / 100</span>
              </div>
              <div className="tenebrism-well rounded-2xl p-4 flex justify-between items-center">
                <span className="text-[#D2C5B4]">ATS keyword score</span>
                <span className="font-mono text-[#FAE1B4] tabular-nums font-bold">{stats.keywords_score} / 100</span>
              </div>
              <div className="tenebrism-well rounded-2xl p-4 flex justify-between items-center">
                <span className="text-[#D2C5B4]">Technical skills score</span>
                <span className="font-mono text-[#FAE1B4] tabular-nums font-bold">{stats.skills_score} / 100</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
