import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, TrendingUp, Award, Activity, FileCheck, ArrowRight } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  BarChart, Bar
} from 'recharts';
import api from '../services/api';

const LabelTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-[#0A0C0E] border border-[rgba(237,231,220,.22)] px-3.5 py-2.5">
      <p className="label-kicker text-[#E8913C] mb-1">{label}</p>
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 text-xs text-[#EDE7DC]">
          <span className="text-[#9EA5A8]">{entry.name || entry.dataKey}:</span>
          <span className="font-mono text-[#EDE7DC]">{Math.round(Number(entry.value) || 0)}%</span>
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
      .then((res) => setStats(res.data))
      .catch(() => setStats({ total_resumes: 0, trajectory: [] }))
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
    <div className="space-y-8 pb-8">
      <div className="border-b border-[rgba(237,231,220,.13)] pb-6 pt-2 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-3.5 h-3.5 text-[#E8913C]" />
            <span className="label-kicker text-[#9EA5A8]">CANDIDATE METRICS</span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] text-[#EDE7DC]">
            Career Analytics<span className="text-[#E8913C]">.</span>
          </h1>
          <p className="text-sm text-[#9EA5A8] max-w-2xl leading-relaxed">
            Historical ATS trajectories and component breakdowns traced directly to your uploaded resumes.
          </p>
        </div>

        <Link
          to="/admin?tab=analytics"
          className="label-btn-wire rounded-full px-5 py-2.5 flex items-center gap-2 self-start sm:self-auto shrink-0"
        >
          <Activity className="w-3.5 h-3.5 text-[#2E6B72]" />
          <span>System Analytics</span>
        </Link>
      </div>

      {loading ? (
        <div className="label-surface p-12 text-center text-[#9EA5A8] text-xs flex items-center justify-center gap-2.5">
          <span className="w-4 h-4 rounded-full border border-[#E8913C] border-t-transparent animate-spin"></span>
          <span>Loading analytics data...</span>
        </div>
      ) : totalResumes === 0 ? (
        <div className="label-surface p-10 text-center space-y-4 max-w-xl mx-auto">
          <FileCheck className="w-6 h-6 text-[#E8913C] mx-auto" />
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-bold text-[#EDE7DC]">No evaluation data found</h2>
            <p className="text-xs text-[#9EA5A8] max-w-md mx-auto leading-relaxed">
              Upload your resume in the Resume Analyzer to generate your initial score trajectory.
            </p>
          </div>
          <Link to="/resume-analyzer" className="label-btn-bone rounded-full px-6 py-2.5 inline-flex items-center gap-2">
            <span>Analyze First Resume</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="label-surface p-5 space-y-1">
              <span className="label-kicker text-[#6C7378]">UPLOADED RESUMES</span>
              <div className="font-display text-3xl font-extrabold text-[#EDE7DC] tabular-nums">{stats.total_resumes}</div>
              <span className="text-[11px] text-[#9EA5A8]">Total revisions parsed</span>
            </div>

            <div className="label-surface p-5 space-y-1">
              <span className="label-kicker text-[#6C7378]">LATEST ATS SCORE</span>
              <div className="font-display text-3xl font-extrabold text-[#2E6B72] tabular-nums">{stats.latest_ats_score}%</div>
              <span className="text-[11px] text-[#9EA5A8]">Most recent upload</span>
            </div>

            <div className="label-surface p-5 space-y-1">
              <span className="label-kicker text-[#6C7378]">AVERAGE ATS SCORE</span>
              <div className="font-display text-3xl font-extrabold text-[#E8913C] tabular-nums">{stats.avg_ats_score}%</div>
              <span className="text-[11px] text-[#9EA5A8]">Across all audits</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="label-surface p-6 space-y-4">
              <h3 className="label-kicker text-[#EDE7DC] flex items-center gap-2">
                <TrendingUp className="w-3.5 h-3.5 text-[#E8913C]" />
                <span>SCORE TRAJECTORY</span>
              </h3>
              <div className="bg-[#0A0C0E] border border-[rgba(237,231,220,.13)] p-3 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats.trajectory || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(237,231,220,0.08)" />
                    <XAxis dataKey="name" stroke="#9EA5A8" tick={{ fontSize: 10 }} />
                    <YAxis domain={[0, 100]} stroke="#9EA5A8" tick={{ fontSize: 10 }} />
                    <Tooltip content={<LabelTooltip />} />
                    <Line type="monotone" dataKey="score" name="ATS Score" stroke="#E8913C" strokeWidth={2} dot={{ r: 3.5, fill: '#E8913C' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="label-surface p-6 space-y-4">
              <h3 className="label-kicker text-[#EDE7DC] flex items-center gap-2">
                <Award className="w-3.5 h-3.5 text-[#2E6B72]" />
                <span>COMPONENT BREAKDOWN</span>
              </h3>
              <div className="bg-[#0A0C0E] border border-[rgba(237,231,220,.13)] p-3 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryScoreData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(237,231,220,0.08)" />
                    <XAxis dataKey="name" stroke="#9EA5A8" tick={{ fontSize: 10 }} />
                    <YAxis domain={[0, 100]} stroke="#9EA5A8" tick={{ fontSize: 10 }} />
                    <Tooltip content={<LabelTooltip />} />
                    <Bar dataKey="score" name="Score" fill="#2E6B72" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="label-surface p-6 space-y-4">
            <h3 className="label-kicker text-[#EDE7DC] flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-[#E8913C]" />
              <span>LATEST EVALUATION SUMMARY</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="border-t border-[rgba(237,231,220,.13)] pt-3 flex justify-between items-center">
                <span className="text-[#9EA5A8]">Formatting score</span>
                <span className="font-mono text-[#2E6B72]">{stats.formatting_score} / 100</span>
              </div>
              <div className="border-t border-[rgba(237,231,220,.13)] pt-3 flex justify-between items-center">
                <span className="text-[#9EA5A8]">ATS keyword score</span>
                <span className="font-mono text-[#E8913C]">{stats.keywords_score} / 100</span>
              </div>
              <div className="border-t border-[rgba(237,231,220,.13)] pt-3 flex justify-between items-center">
                <span className="text-[#9EA5A8]">Technical skills score</span>
                <span className="font-mono text-[#EDE7DC]">{stats.skills_score} / 100</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
