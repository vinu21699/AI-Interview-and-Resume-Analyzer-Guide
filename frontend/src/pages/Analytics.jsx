import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, TrendingUp, Award, Activity, FileCheck, ArrowRight } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  BarChart, Bar
} from 'recharts';
import api from '../services/api';

const NeoBrutalTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-white border-2 border-black rounded-xl px-3.5 py-2.5 shadow-[4px_4px_0px_0px_#000000]">
      <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-black mb-1">
        {label}
      </p>
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 text-xs font-bold text-black">
          <span className="text-black/70">{entry.name || entry.dataKey}:</span>
          <span className="font-mono bg-[#ffe17c] px-1.5 py-0.5 border border-black rounded">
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
    <div className="space-y-6 pb-8">
      <div className="nb-card-lg bg-white p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#b7c6c2] border-2 border-black text-black text-[10px] font-mono font-bold uppercase tracking-wider">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Candidate Metrics</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tighter text-black">
            Career Analytics
          </h1>
          <p className="text-sm font-medium text-black/75 max-w-2xl leading-relaxed">
            Historical score trajectories, formatting benchmarks, and technical proficiency trends derived directly from your uploaded resume audits.
          </p>
        </div>

        <Link
          to="/admin?tab=analytics"
          className="nb-btn-yellow px-5 py-2.5 text-xs flex items-center gap-2 self-start sm:self-auto shrink-0"
        >
          <Activity className="w-3.5 h-3.5" />
          <span>System analytics</span>
        </Link>
      </div>

      {loading ? (
        <div className="nb-card bg-white p-12 text-center text-black font-bold text-xs flex items-center justify-center gap-2.5">
          <span className="w-4 h-4 rounded-full border-2 border-black border-t-transparent animate-spin"></span>
          <span>Loading analytics data...</span>
        </div>
      ) : totalResumes === 0 ? (
        <div className="nb-card-lg bg-white p-10 text-center space-y-4 max-w-xl mx-auto">
          <div className="w-12 h-12 rounded-xl bg-[#ffe17c] border-2 border-black text-black mx-auto flex items-center justify-center">
            <FileCheck className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-extrabold text-black">
              No evaluation data found
            </h2>
            <p className="text-xs sm:text-sm font-medium text-black/75 max-w-md mx-auto leading-relaxed">
              Upload your resume in the Resume Analyzer to generate your initial ATS score progression and technical skill matrix.
            </p>
          </div>
          <Link
            to="/resume-analyzer"
            className="nb-btn-black-sm px-6 py-3 text-xs inline-flex items-center gap-2"
          >
            <span>Analyze first resume</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="nb-card bg-white p-5 space-y-1">
              <span className="text-[10px] font-mono font-bold text-black/65 uppercase tracking-wider">
                Uploaded resumes
              </span>
              <div className="font-display text-3xl font-extrabold text-black tabular-nums">
                {stats.total_resumes}
              </div>
              <span className="text-[11px] font-medium text-black/65">Total revisions parsed</span>
            </div>

            <div className="nb-card-sage p-5 space-y-1">
              <span className="text-[10px] font-mono font-bold text-black/70 uppercase tracking-wider">
                Latest ATS score
              </span>
              <div className="font-display text-3xl font-extrabold text-black tabular-nums">
                {stats.latest_ats_score}%
              </div>
              <span className="text-[11px] font-medium text-black/70">Most recent upload</span>
            </div>

            <div className="nb-card-charcoal p-5 space-y-1">
              <span className="text-[10px] font-mono font-bold text-[#b7c6c2] uppercase tracking-wider">
                Average ATS score
              </span>
              <div className="font-display text-3xl font-extrabold text-[#ffe17c] tabular-nums">
                {stats.avg_ats_score}%
              </div>
              <span className="text-[11px] font-medium text-[#b7c6c2]">Across all audits</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="nb-card bg-white p-6 space-y-4">
              <h3 className="text-xs font-mono font-bold text-black uppercase tracking-wider flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                <span>Score trajectory</span>
              </h3>
              <div className="bg-[#171e19] border-2 border-black rounded-xl p-3 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats.trajectory || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#272727" />
                    <XAxis dataKey="name" stroke="#b7c6c2" tick={{ fontSize: 10, fontFamily: 'JetBrains Mono' }} />
                    <YAxis domain={[0, 100]} stroke="#b7c6c2" tick={{ fontSize: 10, fontFamily: 'JetBrains Mono' }} />
                    <Tooltip content={<NeoBrutalTooltip />} />
                    <Line type="monotone" dataKey="score" name="ATS Score" stroke="#ffe17c" strokeWidth={3} dot={{ r: 4, fill: '#ffe17c', stroke: '#000000', strokeWidth: 2 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="nb-card bg-white p-6 space-y-4">
              <h3 className="text-xs font-mono font-bold text-black uppercase tracking-wider flex items-center gap-2">
                <Award className="w-4 h-4" />
                <span>Component breakdown</span>
              </h3>
              <div className="bg-[#171e19] border-2 border-black rounded-xl p-3 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryScoreData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#272727" />
                    <XAxis dataKey="name" stroke="#b7c6c2" tick={{ fontSize: 10, fontFamily: 'JetBrains Mono' }} />
                    <YAxis domain={[0, 100]} stroke="#b7c6c2" tick={{ fontSize: 10, fontFamily: 'JetBrains Mono' }} />
                    <Tooltip content={<NeoBrutalTooltip />} />
                    <Bar dataKey="score" name="Score" fill="#ffe17c" stroke="#000000" strokeWidth={2} radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="nb-card bg-white p-6 space-y-4">
            <h3 className="text-xs font-mono font-bold text-black uppercase tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4" />
              <span>Latest evaluation summary</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="bg-[#b7c6c2] border-2 border-black rounded-xl p-4 flex justify-between items-center font-bold">
                <span className="text-black">Formatting score</span>
                <span className="font-mono text-black bg-white px-2.5 py-1 rounded border border-black">{stats.formatting_score} / 100</span>
              </div>
              <div className="bg-[#ffe17c] border-2 border-black rounded-xl p-4 flex justify-between items-center font-bold">
                <span className="text-black">ATS keyword score</span>
                <span className="font-mono text-black bg-white px-2.5 py-1 rounded border border-black">{stats.keywords_score} / 100</span>
              </div>
              <div className="bg-[#f4f4f5] border-2 border-black rounded-xl p-4 flex justify-between items-center font-bold">
                <span className="text-black">Technical skills score</span>
                <span className="font-mono text-black bg-white px-2.5 py-1 rounded border border-black">{stats.skills_score} / 100</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
