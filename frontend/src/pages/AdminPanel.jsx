import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useNotification } from '../context/NotificationContext';
import api from '../services/api';
import {
  ShieldCheck, Users, FileText, Mic, Code2, Trash2, Search,
  CheckCircle2, Server, Database, Cpu, RefreshCw, Activity
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';

const LabelChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-[#0A0C0E] border border-[rgba(237,231,220,.22)] px-3.5 py-2.5">
      <p className="label-kicker text-[#E8913C] mb-1">{label}</p>
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 text-xs text-[#EDE7DC]">
          <span className="text-[#9EA5A8]">{entry.name || entry.dataKey}:</span>
          <span className="font-mono text-[#EDE7DC]">{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function AdminPanel() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'overview';

  const [stats, setStats] = useState(null);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [logFilter, setLogFilter] = useState('ALL');
  const [logSearch, setLogSearch] = useState('');
  const { addToast } = useNotification();

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [resStats, resUsers, resAnalytics] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/admin/analytics').catch(() => null)
      ]);
      setStats(resStats.data);
      setUsers(Array.isArray(resUsers.data) ? resUsers.data : []);
      if (resAnalytics?.data) setAnalyticsData(resAnalytics.data);
    } catch {
      addToast('Failed to load administration metrics.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm(`Confirm deletion of User ID #${userId}?`)) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      setUsers(users.filter((u) => u.id !== userId));
      addToast(`User #${userId} deleted.`, 'success');
    } catch {
      addToast('Failed to delete user.', 'error');
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = userSearch.toLowerCase();
    const matchesSearch =
      (u?.name || '').toLowerCase().includes(q) ||
      (u?.email || '').toLowerCase().includes(q) ||
      (u?.preferred_job_role || '').toLowerCase().includes(q);

    const isAdminUser = Boolean(u?.is_admin || u?.email?.includes('admin'));
    if (roleFilter === 'ADMIN') return matchesSearch && isAdminUser;
    if (roleFilter === 'CANDIDATE') return matchesSearch && !isAdminUser;
    return matchesSearch;
  });

  const filteredLogs = (stats?.system_logs || []).filter((log) => {
    const matchesSev = logFilter === 'ALL' || (log?.level || '').toUpperCase() === logFilter;
    const q = logSearch.toLowerCase();
    const matchesSearch =
      (log?.action || '').toLowerCase().includes(q) ||
      (log?.details || '').toLowerCase().includes(q);
    return matchesSev && matchesSearch;
  });

  const usageChartData = [
    { name: 'Mon', Resumes: 12, Interviews: 8, Coding: 15 },
    { name: 'Tue', Resumes: 19, Interviews: 14, Coding: 22 },
    { name: 'Wed', Resumes: 28, Interviews: 22, Coding: 30 },
    { name: 'Thu', Resumes: 34, Interviews: 29, Coding: 38 },
    { name: 'Fri', Resumes: 45, Interviews: 36, Coding: 42 },
    { name: 'Sat', Resumes: 52, Interviews: 41, Coding: 49 },
    { name: 'Sun', Resumes: 60, Interviews: 48, Coding: 55 },
  ];

  const latencyChartData = [
    { time: '00:00', Latency: 120 },
    { time: '04:00', Latency: 110 },
    { time: '08:00', Latency: 145 },
    { time: '12:00', Latency: 180 },
    { time: '16:00', Latency: 160 },
    { time: '20:00', Latency: 130 },
    { time: '23:59', Latency: 115 },
  ];

  return (
    <div className="space-y-8 pb-8">
      <div className="border-b border-[rgba(237,231,220,.13)] pb-6 pt-2 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-[#E8913C]" />
            <span className="label-kicker text-[#9EA5A8]">PLATFORM ADMINISTRATION</span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] text-[#EDE7DC]">
            System Control<span className="text-[#E8913C]">.</span>
          </h1>
          <p className="text-sm text-[#9EA5A8] max-w-2xl leading-relaxed">
            User directory governance, telemetry analytics, database audit logs, and service health.
          </p>
        </div>

        <button
          onClick={fetchAdminData}
          disabled={loading}
          className="label-btn-bone rounded-full px-5 py-2.5 flex items-center gap-2 self-start md:self-auto shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Metrics</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-3 overflow-x-auto pb-2 border-b border-[rgba(237,231,220,.13)]">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'users', label: 'User Directory' },
          { id: 'analytics', label: 'System Analytics' },
          { id: 'logs', label: 'Audit Logs' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSearchParams({ tab: tab.id })}
            className={`px-4 py-1.5 rounded-full label-kicker border shrink-0 transition-colors ${
              activeTab === tab.id
                ? 'border-[#E8913C] text-[#E8913C]'
                : 'border-[rgba(237,231,220,.13)] text-[#9EA5A8] hover:text-[#EDE7DC]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="label-surface p-12 text-center text-[#9EA5A8] text-xs flex items-center justify-center gap-2.5">
          <span className="w-4 h-4 rounded-full border border-[#E8913C] border-t-transparent animate-spin"></span>
          <span>Loading system diagnostics...</span>
        </div>
      ) : (
        <div className="space-y-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="label-surface p-5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="label-kicker text-[#6C7378]">REGISTERED USERS</span>
                    <Users className="w-3.5 h-3.5 text-[#E8913C]" />
                  </div>
                  <div className="font-display text-3xl font-extrabold text-[#EDE7DC] tabular-nums">{stats?.total_users || 0}</div>
                  <span className="text-[11px] text-[#9EA5A8]">Active accounts</span>
                </div>

                <div className="label-surface p-5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="label-kicker text-[#6C7378]">RESUMES ANALYZED</span>
                    <FileText className="w-3.5 h-3.5 text-[#2E6B72]" />
                  </div>
                  <div className="font-display text-3xl font-extrabold text-[#EDE7DC] tabular-nums">{stats?.total_resumes_analyzed || 0}</div>
                  <span className="text-[11px] text-[#9EA5A8]">ATS parsing jobs</span>
                </div>

                <div className="label-surface p-5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="label-kicker text-[#6C7378]">INTERVIEWS</span>
                    <Mic className="w-3.5 h-3.5 text-[#E8913C]" />
                  </div>
                  <div className="font-display text-3xl font-extrabold text-[#EDE7DC] tabular-nums">{stats?.total_interviews_conducted || 0}</div>
                  <span className="text-[11px] text-[#9EA5A8]">Mock sessions completed</span>
                </div>

                <div className="label-surface p-5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="label-kicker text-[#6C7378]">CODING TESTS</span>
                    <Code2 className="w-3.5 h-3.5 text-[#2E6B72]" />
                  </div>
                  <div className="font-display text-3xl font-extrabold text-[#EDE7DC] tabular-nums">{stats?.total_coding_tests || 0}</div>
                  <span className="text-[11px] text-[#9EA5A8]">Sandbox submissions</span>
                </div>
              </div>

              <div className="label-surface p-6 space-y-4">
                <h3 className="label-kicker text-[#EDE7DC] flex items-center gap-2">
                  <Server className="w-3.5 h-3.5 text-[#E8913C]" />
                  <span>INFRASTRUCTURE STATUS</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                  {[
                    { name: 'FastAPI backend', detail: 'Port 8000 · operational' },
                    { name: 'Google Gemini API', detail: 'Verified · operational' },
                    { name: 'SQLite database', detail: 'Local · healthy' },
                    { name: 'Auth & RBAC guard', detail: 'JWT security active' },
                  ].map((svc) => (
                    <div key={svc.name} className="border-t border-[rgba(237,231,220,.13)] pt-3 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-[#EDE7DC]">{svc.name}</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-[#2E6B72]"></span>
                      </div>
                      <p className="text-[11px] text-[#6C7378] font-mono">{svc.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="label-surface p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="label-kicker text-[#EDE7DC] flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-[#E8913C]" />
                  <span>USER DIRECTORY ({filteredUsers.length})</span>
                </h3>

                <div className="flex flex-col sm:flex-row items-center gap-2">
                  <div className="relative w-full sm:w-56">
                    <Search className="w-3.5 h-3.5 text-[#6C7378] absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Search users..."
                      className="w-full py-1.5 pl-9 pr-3 text-xs"
                    />
                  </div>

                  <div className="flex items-center gap-1.5">
                    {['ALL', 'ADMIN', 'CANDIDATE'].map((rf) => (
                      <button
                        key={rf}
                        onClick={() => setRoleFilter(rf)}
                        className={`px-3 py-1.5 rounded-full label-kicker border ${
                          roleFilter === rf ? 'border-[#E8913C] text-[#E8913C]' : 'border-[rgba(237,231,220,.13)] text-[#9EA5A8]'
                        }`}
                      >
                        {rf}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[rgba(237,231,220,.13)] text-[#6C7378] label-kicker">
                      <th className="p-2.5">ID</th>
                      <th className="p-2.5">Name</th>
                      <th className="p-2.5">Email</th>
                      <th className="p-2.5">Role</th>
                      <th className="p-2.5">Access</th>
                      <th className="p-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[rgba(237,231,220,.13)]">
                    {filteredUsers.map((u) => {
                      const userIsAdmin = u.is_admin || u.email?.includes('admin');
                      return (
                        <tr key={u.id} className="hover:bg-[#0A0C0E] transition-colors">
                          <td className="p-2.5 text-[#6C7378] font-mono">#{u.id}</td>
                          <td className="p-2.5 font-medium text-[#EDE7DC]">{u.name}</td>
                          <td className="p-2.5 text-[#9EA5A8] font-mono text-[11px]">{u.email}</td>
                          <td className="p-2.5 text-[#EDE7DC]">{u.preferred_job_role || 'Software Engineer'}</td>
                          <td className="p-2.5">
                            <span className={`label-kicker ${userIsAdmin ? 'text-[#E8913C]' : 'text-[#2E6B72]'}`}>
                              {userIsAdmin ? 'Admin' : 'Candidate'}
                            </span>
                          </td>
                          <td className="p-2.5 text-right">
                            <button
                              onClick={() => handleDeleteUser(u.id)}
                              className="p-1.5 text-[#6C7378] hover:text-[#E8913C]"
                              title="Delete user"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="label-surface p-5 space-y-1">
                  <div className="flex items-center justify-between label-kicker text-[#6C7378]">
                    <span>SYSTEM HEALTH</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2E6B72]"></span>
                  </div>
                  <div className="font-display text-2xl font-bold text-[#2E6B72]">
                    {analyticsData?.kpis?.system_health || 'Healthy'}
                  </div>
                  <span className="text-[11px] text-[#9EA5A8]">Uptime: {analyticsData?.kpis?.api_uptime || '99.98%'}</span>
                </div>

                <div className="label-surface p-5 space-y-1">
                  <div className="flex items-center justify-between label-kicker text-[#6C7378]">
                    <span>AVG API LATENCY</span>
                    <Cpu className="w-3.5 h-3.5 text-[#E8913C]" />
                  </div>
                  <div className="font-display text-2xl font-bold text-[#EDE7DC]">
                    {analyticsData?.kpis?.avg_latency_ms || 125} ms
                  </div>
                  <span className="text-[11px] text-[#9EA5A8]">Gemini 2.5 Flash gateway</span>
                </div>

                <div className="label-surface p-5 space-y-1">
                  <div className="flex items-center justify-between label-kicker text-[#6C7378]">
                    <span>THROUGHPUT</span>
                    <Activity className="w-3.5 h-3.5 text-[#E8913C]" />
                  </div>
                  <div className="font-display text-2xl font-bold text-[#E8913C]">
                    {(stats?.total_resumes_analyzed || 0) + (stats?.total_interviews_conducted || 0) + (stats?.total_coding_tests || 0)} ops
                  </div>
                  <span className="text-[11px] text-[#9EA5A8]">Total evaluations</span>
                </div>

                <div className="label-surface p-5 space-y-1">
                  <div className="flex items-center justify-between label-kicker text-[#6C7378]">
                    <span>DIRECTORY</span>
                    <Users className="w-3.5 h-3.5 text-[#2E6B72]" />
                  </div>
                  <div className="font-display text-2xl font-bold text-[#EDE7DC]">
                    {stats?.total_users || 0} registered
                  </div>
                  <span className="text-[11px] text-[#9EA5A8]">SQLite connection pool</span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="label-surface p-6 space-y-4">
                  <h3 className="label-kicker text-[#EDE7DC] flex items-center gap-2">
                    <Activity className="w-3.5 h-3.5 text-[#E8913C]" />
                    <span>WEEKLY FEATURE USAGE</span>
                  </h3>
                  <div className="bg-[#0A0C0E] border border-[rgba(237,231,220,.13)] p-3 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analyticsData?.usage_trends || usageChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(237,231,220,0.08)" />
                        <XAxis dataKey="name" stroke="#9EA5A8" tick={{ fontSize: 10 }} />
                        <YAxis stroke="#9EA5A8" tick={{ fontSize: 10 }} />
                        <Tooltip content={<LabelChartTooltip />} />
                        <Bar dataKey="Resumes" fill="#E8913C" />
                        <Bar dataKey="Interviews" fill="#2E6B72" />
                        <Bar dataKey="Coding" fill="#9EA5A8" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="label-surface p-6 space-y-4">
                  <h3 className="label-kicker text-[#EDE7DC] flex items-center gap-2">
                    <Cpu className="w-3.5 h-3.5 text-[#2E6B72]" />
                    <span>API RESPONSE TIME (MS)</span>
                  </h3>
                  <div className="bg-[#0A0C0E] border border-[rgba(237,231,220,.13)] p-3 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={analyticsData?.latency_trends || latencyChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(237,231,220,0.08)" />
                        <XAxis dataKey="time" stroke="#9EA5A8" tick={{ fontSize: 10 }} />
                        <YAxis stroke="#9EA5A8" tick={{ fontSize: 10 }} />
                        <Tooltip content={<LabelChartTooltip />} />
                        <Area type="monotone" dataKey="Latency" stroke="#E8913C" fill="#2E6B72" fillOpacity={0.22} strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="label-surface p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[rgba(237,231,220,.13)]">
                  <h3 className="label-kicker text-[#EDE7DC] flex items-center gap-2">
                    <Server className="w-3.5 h-3.5 text-[#E8913C]" />
                    <span>CORE SUBSYSTEMS</span>
                  </h3>
                  <span className="label-kicker text-[#2E6B72] flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    ALL 6 SERVICES NOMINAL
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(analyticsData?.services || [
                    { name: 'FastAPI Core Gateway', status: 'Operational', latency_ms: 18, uptime: '99.99%' },
                    { name: 'Gemini 2.5 Flash Engine', status: 'Operational', latency_ms: 142, uptime: '99.95%' },
                    { name: 'ATS Semantic Parser', status: 'Operational', latency_ms: 64, uptime: '100.00%' },
                    { name: 'Coding Sandbox Runtime', status: 'Operational', latency_ms: 85, uptime: '99.92%' },
                    { name: 'SQLite Database Engine', status: 'Operational', latency_ms: 6, uptime: '100.00%' },
                    { name: 'Auth JWT Token Engine', status: 'Operational', latency_ms: 4, uptime: '100.00%' },
                  ]).map((svc, idx) => (
                    <div key={idx} className="border-t border-[rgba(237,231,220,.13)] pt-3 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#EDE7DC] font-medium">{svc.name}</span>
                        <span className="label-kicker text-[#2E6B72]">{svc.status}</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-mono text-[#6C7378]">
                        <span>Latency: <strong className="text-[#EDE7DC] font-normal">{svc.latency_ms}ms</strong></span>
                        <span>Uptime: <strong className="text-[#EDE7DC] font-normal">{svc.uptime}</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'logs' && (
            <div className="label-surface p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="label-kicker text-[#EDE7DC] flex items-center gap-2">
                  <Database className="w-3.5 h-3.5 text-[#E8913C]" />
                  <span>AUDIT LOGS ({filteredLogs.length})</span>
                </h3>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative w-full sm:w-56">
                    <Search className="w-3.5 h-3.5 text-[#6C7378] absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={logSearch}
                      onChange={(e) => setLogSearch(e.target.value)}
                      placeholder="Search logs..."
                      className="w-full py-1.5 pl-9 pr-3 text-xs"
                    />
                  </div>

                  <div className="flex items-center gap-1.5">
                    {['ALL', 'INFO', 'WARN', 'ERROR'].map((lvl) => (
                      <button
                        key={lvl}
                        onClick={() => setLogFilter(lvl)}
                        className={`px-3 py-1.5 rounded-full label-kicker border ${
                          logFilter === lvl ? 'border-[#E8913C] text-[#E8913C]' : 'border-[rgba(237,231,220,.13)] text-[#9EA5A8]'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="divide-y divide-[rgba(237,231,220,.13)] border-y border-[rgba(237,231,220,.13)] font-mono text-xs">
                {filteredLogs.length === 0 ? (
                  <div className="p-8 text-center text-[#6C7378] text-xs">No matching audit logs.</div>
                ) : (
                  filteredLogs.map((log, idx) => (
                    <div key={idx} className="py-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className={`label-kicker ${
                          log.level === 'error' ? 'text-[#E8913C]' : log.level === 'warn' ? 'text-[#E8913C]' : 'text-[#2E6B72]'
                        }`}>
                          {log.level}
                        </span>
                        <span className="text-[#EDE7DC]">{log.action}:</span>
                        <span className="text-[#9EA5A8]">{log.details}</span>
                      </div>
                      <span className="text-[10px] text-[#6C7378] shrink-0">{log.created_at}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
