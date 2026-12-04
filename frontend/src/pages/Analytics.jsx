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
    <div className="bg-white border border-stone-300 rounded-2xl px-3.5 py-2.5 shadow-soft">
      <p className="text-sm font-medium text-[#57534E] mb-1">{label}</p>
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 text-sm text-[#292524]">
          <span className="text-[#57534E]">{entry.name || entry.dataKey}:</span>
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
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EDE8DF] text-sm font-medium text-[#292524]">
            <BarChart3 className="w-3.5 h-3.5 text-[#C9B393]" />
            <span>Candidate metrics</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-[#292524]">
            Career{' '}
            <span className="font-handwriting text-[1.15em] font-normal text-[#57534E]">analytics</span>
          </h1>
          <p className="text-base text-[#57534E] max-w-2xl leading-relaxed">
            Historical ATS progressions and component benchmarks derived directly from your uploaded resume audits.
          </p>
        </div>

        <Link
          to="/admin?tab=analytics"
          className="soft-pill-white px-5 py-2.5 text-sm flex items-center gap-2 self-start sm:self-auto shrink-0"
        >
          <Activity className="w-3.5 h-3.5 text-[#C9B393]" />
          <span>System analytics</span>
        </Link>
      </div>

      {loading ? (
        <div className="soft-card p-12 text-center text-[#57534E] text-sm flex items-center justify-center gap-2.5">
          <span className="w-4 h-4 rounded-full border-2 border-[#C9B393] border-t-transparent animate-spin"></span>
          <span>Loading analytics data...</span>
        </div>
      ) : totalResumes === 0 ? (
        <div className="soft-card p-10 text-center space-y-4 max-w-xl mx-auto">
          <div className="w-12 h-12 rounded-full bg-[#E8EFE8] text-[#292524] mx-auto flex items-center justify-center">
            <FileCheck className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-2xl font-medium text-[#292524]">No evaluation data found</h2>
            <p className="text-sm sm:text-base text-[#57534E] max-w-md mx-auto leading-relaxed">
              Upload your resume in the Resume Analyzer to generate your initial score trajectory.
            </p>
          </div>
          <Link to="/resume-analyzer" className="soft-pill-coral px-6 py-3 text-sm inline-flex items-center gap-2">
            <span>Analyze first resume</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="soft-card p-6 space-y-1">
              <span className="text-sm text-[#57534E]">Uploaded resumes</span>
              <div className="text-3xl font-medium text-[#292524]">{stats.total_resumes}</div>
              <span className="text-sm text-[#57534E]">Total revisions parsed</span>
            </div>

            <div className="soft-card-sage p-6 space-y-1">
              <span className="text-sm text-[#57534E]">Latest ATS score</span>
              <div className="text-3xl font-medium text-[#292524]">{stats.latest_ats_score}%</div>
              <span className="text-sm text-[#57534E]">Most recent upload</span>
            </div>

            <div className="soft-card-lavender p-6 space-y-1">
              <span className="text-sm text-[#57534E]">Average ATS score</span>
              <div className="text-3xl font-medium text-[#292524]">{stats.avg_ats_score}%</div>
              <span className="text-sm text-[#57534E]">Across all audits</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="soft-card p-6 space-y-4">
              <h3 className="text-base font-medium text-[#292524] flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#C9B393]" />
                <span>Score trajectory</span>
              </h3>
              <div className="bg-[#FDFCF8] border border-stone-300 rounded-3xl p-3 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats.trajectory || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0ece4" />
                    <XAxis dataKey="name" stroke="#57534E" tick={{ fontSize: 10 }} />
                    <YAxis domain={[0, 100]} stroke="#57534E" tick={{ fontSize: 10 }} />
                    <Tooltip content={<SoftlyTooltip />} />
                    <Line type="monotone" dataKey="score" name="ATS Score" stroke="#5A7A63" strokeWidth={2.5} dot={{ r: 4, fill: '#C9B393' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="soft-card p-6 space-y-4">
              <h3 className="text-base font-medium text-[#292524] flex items-center gap-2">
                <Award className="w-4 h-4 text-[#57534E]" />
                <span>Component breakdown</span>
              </h3>
              <div className="bg-[#FDFCF8] border border-stone-300 rounded-3xl p-3 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryScoreData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0ece4" />
                    <XAxis dataKey="name" stroke="#57534E" tick={{ fontSize: 10 }} />
                    <YAxis domain={[0, 100]} stroke="#57534E" tick={{ fontSize: 10 }} />
                    <Tooltip content={<SoftlyTooltip />} />
                    <Bar dataKey="score" name="Score" fill="#C9B393" radius={[12, 12, 12, 12]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="soft-card p-6 space-y-4">
            <h3 className="text-base font-medium text-[#292524] flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#C9B393]" />
              <span>Latest evaluation summary</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
              <div className="bg-[#E8EFE8] rounded-2xl p-4 flex justify-between items-center">
                <span className="text-[#292524]">Formatting score</span>
                <span className="font-medium text-[#292524]">{stats.formatting_score} / 100</span>
              </div>
              <div className="bg-[#EDE8DF] rounded-2xl p-4 flex justify-between items-center">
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
