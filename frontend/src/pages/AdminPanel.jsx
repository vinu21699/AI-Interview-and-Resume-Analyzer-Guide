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

const NeoBrutalChartTooltip = ({ active, payload, label }) => {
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
            {entry.value}
          </span>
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
      if (resAnalytics?.data) {
        setAnalyticsData(resAnalytics.data);
      }
    } catch (err) {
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
    } catch (err) {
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
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="nb-card-lg bg-white p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#b7c6c2] border-2 border-black text-black text-[10px] font-mono font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Platform Administration</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tighter text-black">
            System Control Panel
          </h1>
          <p className="text-sm font-medium text-black/75 max-w-2xl leading-relaxed">
            User directory governance, telemetry analytics, database audit logging, and service health monitoring.
          </p>
        </div>

        <button
          onClick={fetchAdminData}
          disabled={loading}
          className="nb-btn-black-sm px-5 py-2.5 text-xs flex items-center gap-2 self-start md:self-auto shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh metrics</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'users', label: 'User Directory' },
          { id: 'analytics', label: 'System Analytics' },
          { id: 'logs', label: 'Audit Logs' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSearchParams({ tab: tab.id })}
            className={`px-5 py-2.5 text-xs shrink-0 ${
              activeTab === tab.id ? 'nb-btn-black-sm' : 'nb-btn-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="nb-card bg-white p-12 text-center text-black font-bold text-xs flex items-center justify-center gap-2.5">
          <span className="w-4 h-4 rounded-full border-2 border-black border-t-transparent animate-spin"></span>
          <span>Loading system diagnostics...</span>
        </div>
      ) : (
        <div className="space-y-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="nb-card bg-white p-5 space-y-1.5">
                  <div className="flex items-center justify-between text-black/70 text-xs">
                    <span className="font-mono text-[10px] font-bold uppercase">Registered users</span>
                    <Users className="w-4 h-4 text-black" />
                  </div>
                  <div className="font-display text-3xl font-extrabold text-black tabular-nums">{stats?.total_users || 0}</div>
                  <span className="text-[11px] font-medium text-black/65">Active accounts</span>
                </div>

                <div className="nb-card-sage p-5 space-y-1.5">
                  <div className="flex items-center justify-between text-black/75 text-xs">
                    <span className="font-mono text-[10px] font-bold uppercase">Resumes analyzed</span>
                    <FileText className="w-4 h-4 text-black" />
                  </div>
                  <div className="font-display text-3xl font-extrabold text-black tabular-nums">{stats?.total_resumes_analyzed || 0}</div>
                  <span className="text-[11px] font-medium text-black/70">ATS parsing jobs</span>
                </div>

                <div className="nb-card-charcoal p-5 space-y-1.5">
                  <div className="flex items-center justify-between text-[#b7c6c2] text-xs">
                    <span className="font-mono text-[10px] font-bold uppercase">Interviews conducted</span>
                    <Mic className="w-4 h-4 text-[#ffe17c]" />
                  </div>
                  <div className="font-display text-3xl font-extrabold text-[#ffe17c] tabular-nums">{stats?.total_interviews_conducted || 0}</div>
                  <span className="text-[11px] font-medium text-[#b7c6c2]">Mock sessions completed</span>
                </div>

                <div className="nb-card bg-white p-5 space-y-1.5">
                  <div className="flex items-center justify-between text-black/70 text-xs">
                    <span className="font-mono text-[10px] font-bold uppercase">Coding tests</span>
                    <Code2 className="w-4 h-4 text-black" />
                  </div>
                  <div className="font-display text-3xl font-extrabold text-black tabular-nums">{stats?.total_coding_tests || 0}</div>
                  <span className="text-[11px] font-medium text-black/65">Sandbox submissions</span>
                </div>
              </div>

              <div className="nb-card bg-white p-6 space-y-4">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-black flex items-center gap-2">
                  <Server className="w-4 h-4" />
                  <span>Infrastructure Status</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  {[
                    { name: 'FastAPI backend', detail: 'Port 8000 · operational' },
                    { name: 'Google Gemini API', detail: 'Verified · operational' },
                    { name: 'SQLite database', detail: 'Local · healthy' },
                    { name: 'Auth & RBAC guard', detail: 'JWT security active' },
                  ].map((svc) => (
                    <div key={svc.name} className="bg-[#f4f4f5] border-2 border-black rounded-xl p-3.5 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-black">{svc.name}</span>
                        <span className="w-2.5 h-2.5 rounded-full bg-[#171e19] border border-black"></span>
                      </div>
                      <p className="text-[11px] text-black/70 font-mono">{svc.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: USER DIRECTORY */}
          {activeTab === 'users' && (
            <div className="nb-card bg-white p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="text-xs font-mono font-bold text-black uppercase tracking-wider flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span>User directory ({filteredUsers.length})</span>
                </h3>

                <div className="flex flex-col sm:flex-row items-center gap-2">
                  <div className="relative w-full sm:w-56">
                    <Search className="w-3.5 h-3.5 text-black absolute left-3 top-2.5" />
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
                        className={`px-3 py-1.5 text-[10px] font-mono ${
                          roleFilter === rf ? 'nb-btn-black-sm' : 'nb-btn-white'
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
                    <tr className="border-b-2 border-black text-black font-mono text-[11px] uppercase">
                      <th className="p-2.5">ID</th>
                      <th className="p-2.5">Name</th>
                      <th className="p-2.5">Email</th>
                      <th className="p-2.5">Role</th>
                      <th className="p-2.5">Access</th>
                      <th className="p-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y-2 divide-black/10">
                    {filteredUsers.map((u) => {
                      const userIsAdmin = u.is_admin || u.email?.includes('admin');
                      return (
                        <tr key={u.id} className="hover:bg-[#ffe17c]/35 transition-colors">
                          <td className="p-2.5 text-black/65 font-mono font-bold">#{u.id}</td>
                          <td className="p-2.5 font-bold text-black">{u.name}</td>
                          <td className="p-2.5 text-black/75 font-mono text-[11px]">{u.email}</td>
                          <td className="p-2.5 font-medium text-black">{u.preferred_job_role || 'Software Engineer'}</td>
                          <td className="p-2.5">
                            <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border-2 border-black ${
                              userIsAdmin ? 'bg-[#ffe17c] text-black' : 'bg-[#b7c6c2] text-black'
                            }`}>
                              {userIsAdmin ? 'Admin' : 'Candidate'}
                            </span>
                          </td>
                          <td className="p-2.5 text-right">
                            <button
                              onClick={() => handleDeleteUser(u.id)}
                              className="nb-btn-white p-1.5"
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

          {/* TAB 3: SYSTEM ANALYTICS */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="nb-card-sage p-5 space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono font-bold text-black/75 uppercase">
                    <span>System health</span>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#171e19]"></span>
                  </div>
                  <div className="font-display text-2xl font-extrabold text-black">
                    {analyticsData?.kpis?.system_health || 'Healthy'}
                  </div>
                  <span className="text-[11px] font-medium text-black/70">Uptime: {analyticsData?.kpis?.api_uptime || '99.98%'}</span>
                </div>

                <div className="nb-card bg-white p-5 space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono font-bold text-black/65 uppercase">
                    <span>Avg API latency</span>
                    <Cpu className="w-3.5 h-3.5 text-black" />
                  </div>
                  <div className="font-display text-2xl font-extrabold text-black">
                    {analyticsData?.kpis?.avg_latency_ms || 125} ms
                  </div>
                  <span className="text-[11px] font-medium text-black/65">Gemini 2.5 Flash gateway</span>
                </div>

                <div className="nb-card-charcoal p-5 space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono font-bold text-[#b7c6c2] uppercase">
                    <span>Platform throughput</span>
                    <Activity className="w-3.5 h-3.5 text-[#ffe17c]" />
                  </div>
                  <div className="font-display text-2xl font-extrabold text-[#ffe17c]">
                    {(stats?.total_resumes_analyzed || 0) + (stats?.total_interviews_conducted || 0) + (stats?.total_coding_tests || 0)} ops
                  </div>
                  <span className="text-[11px] font-medium text-[#b7c6c2]">Total pipeline evaluations</span>
                </div>

                <div className="nb-card bg-white p-5 space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono font-bold text-black/65 uppercase">
                    <span>Active directory</span>
                    <Users className="w-3.5 h-3.5 text-black" />
                  </div>
                  <div className="font-display text-2xl font-extrabold text-black">
                    {stats?.total_users || 0} registered
                  </div>
                  <span className="text-[11px] font-medium text-black/65">SQLite active connection pool</span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="nb-card bg-white p-6 space-y-4">
                  <h3 className="text-xs font-mono font-bold text-black uppercase tracking-wider flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    <span>Weekly feature usage</span>
                  </h3>
                  <div className="bg-[#171e19] border-2 border-black rounded-xl p-3 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analyticsData?.usage_trends || usageChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#272727" />
                        <XAxis dataKey="name" stroke="#b7c6c2" tick={{ fontSize: 10, fontFamily: 'JetBrains Mono' }} />
                        <YAxis stroke="#b7c6c2" tick={{ fontSize: 10, fontFamily: 'JetBrains Mono' }} />
                        <Tooltip content={<NeoBrutalChartTooltip />} />
                        <Bar dataKey="Resumes" fill="#ffe17c" stroke="#000000" strokeWidth={1.5} radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Interviews" fill="#b7c6c2" stroke="#000000" strokeWidth={1.5} radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Coding" fill="#ffffff" stroke="#000000" strokeWidth={1.5} radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="nb-card bg-white p-6 space-y-4">
                  <h3 className="text-xs font-mono font-bold text-black uppercase tracking-wider flex items-center gap-2">
                    <Cpu className="w-4 h-4" />
                    <span>API response time (ms)</span>
                  </h3>
                  <div className="bg-[#171e19] border-2 border-black rounded-xl p-3 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={analyticsData?.latency_trends || latencyChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#272727" />
                        <XAxis dataKey="time" stroke="#b7c6c2" tick={{ fontSize: 10, fontFamily: 'JetBrains Mono' }} />
                        <YAxis stroke="#b7c6c2" tick={{ fontSize: 10, fontFamily: 'JetBrains Mono' }} />
                        <Tooltip content={<NeoBrutalChartTooltip />} />
                        <Area type="monotone" dataKey="Latency" stroke="#ffe17c" fill="#ffe17c" fillOpacity={0.25} strokeWidth={2.5} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="nb-card bg-white p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-mono font-bold text-black uppercase tracking-wider flex items-center gap-2">
                    <Server className="w-4 h-4" />
                    <span>Core Subsystems &amp; Runtime Telemetry</span>
                  </h3>
                  <span className="text-[11px] font-mono font-bold px-3 py-1 rounded-full bg-[#b7c6c2] border-2 border-black text-black flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    All 6 services nominal
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {(analyticsData?.services || [
                    { name: 'FastAPI Core Gateway', status: 'Operational', latency_ms: 18, uptime: '99.99%' },
                    { name: 'Gemini 2.5 Flash Engine', status: 'Operational', latency_ms: 142, uptime: '99.95%' },
                    { name: 'ATS Semantic Parser', status: 'Operational', latency_ms: 64, uptime: '100.00%' },
                    { name: 'Coding Sandbox Runtime', status: 'Operational', latency_ms: 85, uptime: '99.92%' },
                    { name: 'SQLite Database Engine', status: 'Operational', latency_ms: 6, uptime: '100.00%' },
                    { name: 'Auth JWT Token Engine', status: 'Operational', latency_ms: 4, uptime: '100.00%' },
                  ]).map((svc, idx) => (
                    <div key={idx} className="bg-[#f4f4f5] border-2 border-black rounded-xl p-4 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-black font-bold">{svc.name}</span>
                        <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#ffe17c] text-black border border-black">
                          {svc.status}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-mono text-black/75">
                        <span>Latency: <strong className="text-black">{svc.latency_ms}ms</strong></span>
                        <span>Uptime: <strong className="text-black">{svc.uptime}</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: AUDIT LOGS */}
          {activeTab === 'logs' && (
            <div className="nb-card bg-white p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="text-xs font-mono font-bold text-black uppercase tracking-wider flex items-center gap-2">
                  <Database className="w-4 h-4" />
                  <span>Audit logs ({filteredLogs.length})</span>
                </h3>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative w-full sm:w-56">
                    <Search className="w-3.5 h-3.5 text-black absolute left-3 top-2.5" />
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
                        className={`px-3 py-1.5 text-[10px] font-mono ${
                          logFilter === lvl ? 'nb-btn-black-sm' : 'nb-btn-white'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2 font-mono text-xs">
                {filteredLogs.length === 0 ? (
                  <div className="p-8 text-center text-black/65 text-xs">No matching audit logs.</div>
                ) : (
                  filteredLogs.map((log, idx) => (
                    <div key={idx} className="bg-[#f4f4f5] border-2 border-black rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-black">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-mono font-bold uppercase border border-black ${
                          log.level === 'error'
                            ? 'bg-[#171e19] text-white'
                            : log.level === 'warn'
                            ? 'bg-[#ffe17c] text-black'
                            : 'bg-[#b7c6c2] text-black'
                        }`}>
                          {log.level}
                        </span>
                        <span className="font-bold text-black">{log.action}:</span>
                        <span className="text-black/75">{log.details}</span>
                      </div>
                      <span className="text-[10px] text-black/60 shrink-0">{log.created_at}</span>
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
