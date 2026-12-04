import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, TrendingUp, Award, Activity, FileCheck, ArrowRight } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  BarChart, Bar
} from 'recharts';
import api from '../services/api';

const SoftlyTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-white border border-stone-100 rounded-2xl px-3.5 py-2.5 shadow-soft">
      <p className="text-xs font-medium text-[#78716C] mb-1">{label}</p>
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 text-xs text-[#292524]">
          <span className="text-[#78716C]">{entry.name || entry.dataKey}:</span>
          <span className="font-semibold text-[#292524]">{Math.round(Number(entry.value) || 0)}%</span>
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
      <div className="soft-card p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFEDF4] text-xs font-medium text-[#292524]">
            <BarChart3 className="w-3.5 h-3.5 text-[#FFB7B2]" />
            <span>Candidate metrics</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-[#292524]">
            Career{' '}
            <span className="font-handwriting text-[1.15em] font-normal text-[#78716C]">analytics</span>
          </h1>
          <p className="text-sm text-[#78716C] max-w-2xl leading-relaxed">
            Historical ATS progressions and component benchmarks derived directly from your uploaded resume audits.
          </p>
        </div>

        <Link
          to="/admin?tab=analytics"
          className="soft-pill-white px-5 py-2.5 text-xs flex items-center gap-2 self-start sm:self-auto shrink-0"
        >
          <Activity className="w-3.5 h-3.5 text-[#FFB7B2]" />
          <span>System analytics</span>
        </Link>
      </div>

      {loading ? (
        <div className="soft-card p-12 text-center text-[#78716C] text-xs flex items-center justify-center gap-2.5">
          <span className="w-4 h-4 rounded-full border-2 border-[#FFB7B2] border-t-transparent animate-spin"></span>
          <span>Loading analytics data...</span>
        </div>
      ) : totalResumes === 0 ? (
        <div className="soft-card p-10 text-center space-y-4 max-w-xl mx-auto">
          <div className="w-12 h-12 rounded-full bg-[#E8EFE8] text-[#292524] mx-auto flex items-center justify-center">
            <FileCheck className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-2xl font-medium text-[#292524]">No evaluation data found</h2>
            <p className="text-xs sm:text-sm text-[#78716C] max-w-md mx-auto leading-relaxed">
              Upload your resume in the Resume Analyzer to generate your initial score trajectory.
            </p>
          </div>
          <Link to="/resume-analyzer" className="soft-pill-coral px-6 py-3 text-xs inline-flex items-center gap-2">
            <span>Analyze first resume</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="soft-card p-6 space-y-1">
              <span className="text-xs text-[#78716C]">Uploaded resumes</span>
              <div className="text-3xl font-medium text-[#292524]">{stats.total_resumes}</div>
              <span className="text-xs text-[#78716C]">Total revisions parsed</span>
            </div>

            <div className="soft-card-sage p-6 space-y-1">
              <span className="text-xs text-[#78716C]">Latest ATS score</span>
              <div className="text-3xl font-medium text-[#292524]">{stats.latest_ats_score}%</div>
              <span className="text-xs text-[#78716C]">Most recent upload</span>
            </div>

            <div className="soft-card-lavender p-6 space-y-1">
              <span className="text-xs text-[#78716C]">Average ATS score</span>
              <div className="text-3xl font-medium text-[#292524]">{stats.avg_ats_score}%</div>
              <span className="text-xs text-[#78716C]">Across all audits</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="soft-card p-6 space-y-4">
              <h3 className="text-sm font-medium text-[#292524] flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#FFB7B2]" />
                <span>Score trajectory</span>
              </h3>
              <div className="bg-[#FDFCF8] border border-stone-100 rounded-3xl p-3 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats.trajectory || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0ece4" />
                    <XAxis dataKey="name" stroke="#78716C" tick={{ fontSize: 10 }} />
                    <YAxis domain={[0, 100]} stroke="#78716C" tick={{ fontSize: 10 }} />
                    <Tooltip content={<SoftlyTooltip />} />
                    <Line type="monotone" dataKey="score" name="ATS Score" stroke="#e0827b" strokeWidth={2.5} dot={{ r: 4, fill: '#FFB7B2' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="soft-card p-6 space-y-4">
              <h3 className="text-sm font-medium text-[#292524] flex items-center gap-2">
                <Award className="w-4 h-4 text-[#78716C]" />
                <span>Component breakdown</span>
              </h3>
              <div className="bg-[#FDFCF8] border border-stone-100 rounded-3xl p-3 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryScoreData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0ece4" />
                    <XAxis dataKey="name" stroke="#78716C" tick={{ fontSize: 10 }} />
                    <YAxis domain={[0, 100]} stroke="#78716C" tick={{ fontSize: 10 }} />
                    <Tooltip content={<SoftlyTooltip />} />
                    <Bar dataKey="score" name="Score" fill="#FFB7B2" radius={[12, 12, 12, 12]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="soft-card p-6 space-y-4">
            <h3 className="text-sm font-medium text-[#292524] flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#FFB7B2]" />
              <span>Latest evaluation summary</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="bg-[#E8EFE8] rounded-2xl p-4 flex justify-between items-center">
                <span className="text-[#292524]">Formatting score</span>
                <span className="font-medium text-[#292524]">{stats.formatting_score} / 100</span>
              </div>
              <div className="bg-[#EFEDF4] rounded-2xl p-4 flex justify-between items-center">
                <span className="text-[#292524]">ATS keyword score</span>
                <span className="font-medium text-[#292524]">{stats.keywords_score} / 100</span>
              </div>
              <div className="bg-stone-50 rounded-2xl p-4 flex justify-between items-center">
                <span className="text-[#292524]">Technical skills score</span>
                <span className="font-medium text-[#292524]">{stats.skills_score} / 100</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
