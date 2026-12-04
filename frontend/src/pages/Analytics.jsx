import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, TrendingUp, Award, Activity, FileCheck, ArrowRight } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  BarChart, Bar
} from 'recharts';
import api from '../services/api';

const ExecTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-[#131822] border border-slate-600 rounded-xl px-4 py-3 shadow-xl">
      <p className="text-xs font-mono font-semibold uppercase text-[#60A5FA] mb-1">{label}</p>
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 text-sm text-white">
          <span className="text-slate-300">{entry.name || entry.dataKey}:</span>
          <span className="font-mono font-bold text-[#10B981]">{Math.round(Number(entry.value) || 0)}%</span>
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
    <div className="space-y-6 pb-8">
      <div className="exec-card p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-md bg-[#1A2130] border border-slate-700 text-xs font-mono font-semibold uppercase tracking-wider text-[#60A5FA]">
            <BarChart3 className="w-4 h-4" />
            <span>Candidate Metrics</span>
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Career Analytics
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            Historical ATS progressions and component benchmarks derived directly from your uploaded resume audits.
          </p>
        </div>

        <Link
          to="/admin?tab=analytics"
          className="exec-btn-steel px-5 py-2.5 text-sm flex items-center gap-2 self-start sm:self-auto shrink-0"
        >
          <Activity className="w-4 h-4 text-[#3B82F6]" />
          <span>System Analytics</span>
        </Link>
      </div>

      {loading ? (
        <div className="exec-card p-12 text-center text-slate-300 text-sm flex items-center justify-center gap-2.5">
          <span className="w-5 h-5 rounded-full border-2 border-[#3B82F6] border-t-transparent animate-spin"></span>
          <span>Loading analytics data...</span>
        </div>
      ) : totalResumes === 0 ? (
        <div className="exec-card p-10 text-center space-y-5 max-w-xl mx-auto">
          <div className="w-12 h-12 rounded-xl bg-[#1A2130] border border-slate-700 text-[#3B82F6] mx-auto flex items-center justify-center">
            <FileCheck className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h2 className="font-display text-2xl font-bold text-white">No Evaluation Data Found</h2>
            <p className="text-base text-slate-300 max-w-md mx-auto leading-relaxed">
              Upload your resume in the Resume Analyzer to generate your initial score trajectory.
            </p>
          </div>
          <Link to="/resume-analyzer" className="exec-btn-primary px-6 py-3 text-sm inline-flex items-center gap-2">
            <span>Analyze First Resume</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="exec-card p-6 space-y-1">
              <span className="text-sm text-slate-400">Uploaded Resumes</span>
              <div className="font-display text-3xl sm:text-4xl font-bold text-white">{stats.total_resumes}</div>
              <span className="text-xs text-slate-400">Total revisions parsed</span>
            </div>

            <div className="exec-card p-6 space-y-1">
              <span className="text-sm text-slate-400">Latest ATS Score</span>
              <div className="font-display text-3xl sm:text-4xl font-bold text-[#10B981]">{stats.latest_ats_score}%</div>
              <span className="text-xs text-slate-400">Most recent upload</span>
            </div>

            <div className="exec-card p-6 space-y-1">
              <span className="text-sm text-slate-400">Average ATS Score</span>
              <div className="font-display text-3xl sm:text-4xl font-bold text-[#60A5FA]">{stats.avg_ats_score}%</div>
              <span className="text-xs text-slate-400">Across all audits</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="exec-card p-6 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[#3B82F6]" />
                <span>Score Trajectory</span>
              </h3>
              <div className="exec-panel p-3 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats.trajectory || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                    <XAxis dataKey="name" stroke="#94A3B8" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} stroke="#94A3B8" tick={{ fontSize: 11 }} />
                    <Tooltip content={<ExecTooltip />} />
                    <Line type="monotone" dataKey="score" name="ATS Score" stroke="#3B82F6" strokeWidth={3} dot={{ r: 4, fill: '#3B82F6' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="exec-card p-6 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-[#10B981]" />
                <span>Component Breakdown</span>
              </h3>
              <div className="exec-panel p-3 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryScoreData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                    <XAxis dataKey="name" stroke="#94A3B8" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} stroke="#94A3B8" tick={{ fontSize: 11 }} />
                    <Tooltip content={<ExecTooltip />} />
                    <Bar dataKey="score" name="Score" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="exec-card p-6 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#3B82F6]" />
              <span>Latest Evaluation Summary</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="exec-panel p-4 flex justify-between items-center">
                <span className="text-slate-300">Formatting score</span>
                <span className="font-mono font-bold text-[#10B981]">{stats.formatting_score} / 100</span>
              </div>
              <div className="exec-panel p-4 flex justify-between items-center">
                <span className="text-slate-300">ATS keyword score</span>
                <span className="font-mono font-bold text-[#60A5FA]">{stats.keywords_score} / 100</span>
              </div>
              <div className="exec-panel p-4 flex justify-between items-center">
                <span className="text-slate-300">Technical skills score</span>
                <span className="font-mono font-bold text-white">{stats.skills_score} / 100</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
