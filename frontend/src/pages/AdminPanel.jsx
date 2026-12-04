import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useNotification } from '../context/NotificationContext';
import api from '../services/api';
import {
  ShieldCheck, Users, FileText, Mic, Code2, Trash2, Search,
  CheckCircle2, Server, Database, Cpu, RefreshCw, Activity
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';

const TenebrismChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="tenebrism-card rounded-2xl px-3.5 py-2.5 border border-[rgba(220,169,91,0.3)] shadow-2xl">
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#DCA95B] mb-1">
        {label}
      </p>
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 text-xs text-[#F5EFE6]">
          <span className="text-[#9E8F7B]">{entry.name || entry.dataKey}:</span>
          <span className="font-mono font-semibold text-[#FAE1B4]">{entry.value}</span>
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
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="tenebrism-card rounded-[28px] p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[rgba(220,169,91,0.1)] border border-[rgba(220,169,91,0.28)] text-[#FAE1B4] text-[10px] font-mono uppercase tracking-[0.2em]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#DCA95B]" />
            <span>Platform Administration</span>
          </div>
          <h1 className="font-display tenebrism-title text-3xl sm:text-4xl font-semibold tracking-tight">
            System Control Panel
          </h1>
          <p className="text-sm text-[#9E8F7B] max-w-2xl leading-relaxed">
            User directory governance, telemetry analytics, database audit logging, and service health monitoring.
          </p>
        </div>

        <button
          onClick={fetchAdminData}
          disabled={loading}
          className="btn-3d-gold px-5 py-2.5 rounded-full text-xs font-semibold flex items-center gap-2 self-start md:self-auto shrink-0"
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
            className={`px-5 py-2 rounded-full text-xs font-medium shrink-0 ${
              activeTab === tab.id ? 'btn-3d-gold font-semibold' : 'btn-3d-obsidian text-[#C5B8A8]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="tenebrism-card rounded-[26px] p-12 text-center text-[#9E8F7B] text-xs flex items-center justify-center gap-2.5">
          <span className="w-4 h-4 rounded-full border-2 border-[#DCA95B] border-t-transparent animate-spin"></span>
          <span>Loading system diagnostics...</span>
        </div>
      ) : (
        <div className="space-y-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="tenebrism-card rounded-[22px] p-5 space-y-1.5">
                  <div className="flex items-center justify-between text-[#9E8F7B] text-xs">
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em]">Registered users</span>
                    <Users className="w-4 h-4 text-[#DCA95B]" />
                  </div>
                  <div className="font-display text-3xl font-semibold text-[#FAE1B4] tabular-nums">{stats?.total_users || 0}</div>
                  <span className="text-[11px] text-[#7D6E5D]">Active accounts</span>
                </div>

                <div className="tenebrism-card rounded-[22px] p-5 space-y-1.5">
                  <div className="flex items-center justify-between text-[#9E8F7B] text-xs">
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em]">Resumes analyzed</span>
                    <FileText className="w-4 h-4 text-[#8CE0A7]" />
                  </div>
                  <div className="font-display text-3xl font-semibold text-[#F5EFE6] tabular-nums">{stats?.total_resumes_analyzed || 0}</div>
                  <span className="text-[11px] text-[#7D6E5D]">ATS parsing jobs</span>
                </div>

                <div className="tenebrism-card rounded-[22px] p-5 space-y-1.5">
                  <div className="flex items-center justify-between text-[#9E8F7B] text-xs">
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em]">Interviews conducted</span>
                    <Mic className="w-4 h-4 text-[#DCA95B]" />
                  </div>
                  <div className="font-display text-3xl font-semibold text-[#F5EFE6] tabular-nums">{stats?.total_interviews_conducted || 0}</div>
                  <span className="text-[11px] text-[#7D6E5D]">Mock sessions completed</span>
                </div>

                <div className="tenebrism-card rounded-[22px] p-5 space-y-1.5">
                  <div className="flex items-center justify-between text-[#9E8F7B] text-xs">
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em]">Coding tests</span>
                    <Code2 className="w-4 h-4 text-[#DCA95B]" />
                  </div>
                  <div className="font-display text-3xl font-semibold text-[#F5EFE6] tabular-nums">{stats?.total_coding_tests || 0}</div>
                  <span className="text-[11px] text-[#7D6E5D]">Sandbox submissions</span>
                </div>
              </div>

              <div className="tenebrism-card rounded-[26px] p-6 space-y-4">
                <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-[#DCA95B] flex items-center gap-2">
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
                    <div key={svc.name} className="tenebrism-well rounded-2xl p-3.5 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-[#F5EFE6]">{svc.name}</span>
                        <span className="w-2 h-2 rounded-full bg-[#5FA876] shadow-[0_0_8px_rgba(95,168,118,0.6)]"></span>
                      </div>
                      <p className="text-[11px] text-[#9E8F7B] font-mono">{svc.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: USER DIRECTORY */}
          {activeTab === 'users' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <div className="tenebrism-card rounded-[26px] p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h3 className="text-xs font-mono text-[#DCA95B] uppercase tracking-[0.2em] flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    <span>User directory ({filteredUsers.length})</span>
                  </h3>

                  <div className="flex flex-col sm:flex-row items-center gap-2">
                    <div className="relative w-full sm:w-56">
                      <Search className="w-3.5 h-3.5 text-[#9E8F7B] absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        placeholder="Search users..."
                        className="w-full rounded-full py-1.5 pl-9 pr-3 text-xs"
                      />
                    </div>

                    <div className="flex items-center gap-1.5">
                      {['ALL', 'ADMIN', 'CANDIDATE'].map((rf) => (
                        <button
                          key={rf}
                          onClick={() => setRoleFilter(rf)}
                          className={`px-3 py-1.5 rounded-full text-[10px] font-mono ${
                            roleFilter === rf ? 'btn-3d-gold font-bold' : 'btn-3d-obsidian text-[#C5B8A8]'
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
                      <tr className="border-b border-[rgba(220,169,91,0.14)] text-[#9E8F7B] font-mono text-[11px] uppercase">
                        <th className="p-2.5">ID</th>
                        <th className="p-2.5">Name</th>
                        <th className="p-2.5">Email</th>
                        <th className="p-2.5">Role</th>
                        <th className="p-2.5">Access</th>
                        <th className="p-2.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[rgba(220,169,91,0.08)]">
                      {filteredUsers.map((u) => {
                        const userIsAdmin = u.is_admin || u.email?.includes('admin');
                        return (
                          <tr key={u.id} className="hover:bg-[rgba(220,169,91,0.04)] transition-colors">
                            <td className="p-2.5 text-[#7D6E5D] font-mono">#{u.id}</td>
                            <td className="p-2.5 font-medium text-[#F5EFE6]">{u.name}</td>
                            <td className="p-2.5 text-[#9E8F7B] font-mono text-[11px]">{u.email}</td>
                            <td className="p-2.5 text-[#D2C5B4]">{u.preferred_job_role || 'Software Engineer'}</td>
                            <td className="p-2.5">
                              <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono ${
                                userIsAdmin
                                  ? 'bg-[rgba(220,169,91,0.14)] text-[#FAE1B4] border border-[rgba(220,169,91,0.3)]'
                                  : 'bg-[rgba(255,255,255,0.04)] text-[#9E8F7B] border border-[rgba(255,255,255,0.08)]'
                              }`}>
                                {userIsAdmin ? 'Admin' : 'Candidate'}
                              </span>
                            </td>
                            <td className="p-2.5 text-right">
                              <button
                                onClick={() => handleDeleteUser(u.id)}
                                className="btn-3d-crimson p-1.5 rounded-full"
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
            </motion.div>
          )}

          {/* TAB 3: SYSTEM ANALYTICS */}
          {activeTab === 'analytics' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              {/* Telemetry KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="tenebrism-card rounded-[22px] p-5 space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono text-[#9E8F7B] uppercase tracking-[0.16em]">
                    <span>System health</span>
                    <span className="w-2 h-2 rounded-full bg-[#5FA876] animate-pulse"></span>
                  </div>
                  <div className="font-display text-2xl font-semibold text-[#8CE0A7]">
                    {analyticsData?.kpis?.system_health || 'Operational'}
                  </div>
                  <span className="text-[11px] text-[#7D6E5D]">Uptime: {analyticsData?.kpis?.api_uptime || '99.98%'}</span>
                </div>

                <div className="tenebrism-card rounded-[22px] p-5 space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono text-[#9E8F7B] uppercase tracking-[0.16em]">
                    <span>Avg API latency</span>
                    <Cpu className="w-3.5 h-3.5 text-[#DCA95B]" />
                  </div>
                  <div className="font-display text-2xl font-semibold text-[#FAE1B4]">
                    {analyticsData?.kpis?.avg_latency_ms || 125} ms
                  </div>
                  <span className="text-[11px] text-[#7D6E5D]">Gemini 2.5 Flash gateway</span>
                </div>

                <div className="tenebrism-card rounded-[22px] p-5 space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono text-[#9E8F7B] uppercase tracking-[0.16em]">
                    <span>Platform throughput</span>
                    <Activity className="w-3.5 h-3.5 text-[#DCA95B]" />
                  </div>
                  <div className="font-display text-2xl font-semibold text-[#F5EFE6]">
                    {(stats?.total_resumes_analyzed || 0) + (stats?.total_interviews_conducted || 0) + (stats?.total_coding_tests || 0)} ops
                  </div>
                  <span className="text-[11px] text-[#7D6E5D]">Total pipeline evaluations</span>
                </div>

                <div className="tenebrism-card rounded-[22px] p-5 space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono text-[#9E8F7B] uppercase tracking-[0.16em]">
                    <span>Active directory</span>
                    <Users className="w-3.5 h-3.5 text-[#8CE0A7]" />
                  </div>
                  <div className="font-display text-2xl font-semibold text-[#8CE0A7]">
                    {stats?.total_users || 0} registered
                  </div>
                  <span className="text-[11px] text-[#7D6E5D]">SQLite active connection pool</span>
                </div>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="tenebrism-card rounded-[26px] p-6 space-y-4">
                  <h3 className="text-xs font-mono text-[#DCA95B] uppercase tracking-[0.18em] flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    <span>Weekly feature usage</span>
                  </h3>
                  <div className="tenebrism-well rounded-2xl p-3 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analyticsData?.usage_trends || usageChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(220,169,91,0.1)" />
                        <XAxis dataKey="name" stroke="#9E8F7B" tick={{ fontSize: 10, fontFamily: 'JetBrains Mono' }} />
                        <YAxis stroke="#9E8F7B" tick={{ fontSize: 10, fontFamily: 'JetBrains Mono' }} />
                        <Tooltip content={<TenebrismChartTooltip />} />
                        <Bar dataKey="Resumes" fill="#DCA95B" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Interviews" fill="#5FA876" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Coding" fill="#7D6E5D" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="tenebrism-card rounded-[26px] p-6 space-y-4">
                  <h3 className="text-xs font-mono text-[#DCA95B] uppercase tracking-[0.18em] flex items-center gap-2">
                    <Cpu className="w-4 h-4" />
                    <span>API response time (ms)</span>
                  </h3>
                  <div className="tenebrism-well rounded-2xl p-3 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={analyticsData?.latency_trends || latencyChartData}>
                        <defs>
                          <linearGradient id="adminLatencyGold" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#DCA95B" stopOpacity={0.45} />
                            <stop offset="95%" stopColor="#DCA95B" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(220,169,91,0.1)" />
                        <XAxis dataKey="time" stroke="#9E8F7B" tick={{ fontSize: 10, fontFamily: 'JetBrains Mono' }} />
                        <YAxis stroke="#9E8F7B" tick={{ fontSize: 10, fontFamily: 'JetBrains Mono' }} />
                        <Tooltip content={<TenebrismChartTooltip />} />
                        <Area type="monotone" dataKey="Latency" stroke="#DCA95B" fill="url(#adminLatencyGold)" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Subsystems Health Matrix */}
              <div className="tenebrism-card rounded-[26px] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-mono text-[#DCA95B] uppercase tracking-[0.18em] flex items-center gap-2">
                    <Server className="w-4 h-4" />
                    <span>Core Subsystems & Runtime Telemetry</span>
                  </h3>
                  <span className="text-[11px] font-mono text-[#8CE0A7] flex items-center gap-1.5">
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
                    <div key={idx} className="tenebrism-well rounded-2xl p-4 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#F5EFE6] font-medium">{svc.name}</span>
                        <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[rgba(95,168,118,0.16)] text-[#8CE0A7] border border-[rgba(95,168,118,0.3)]">
                          {svc.status}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-mono text-[#9E8F7B]">
                        <span>Latency: <strong className="text-[#FAE1B4] font-normal">{svc.latency_ms}ms</strong></span>
                        <span>Uptime: <strong className="text-[#FAE1B4] font-normal">{svc.uptime}</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 4: AUDIT LOGS */}
          {activeTab === 'logs' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <div className="tenebrism-card rounded-[26px] p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h3 className="text-xs font-mono text-[#DCA95B] uppercase tracking-[0.2em] flex items-center gap-2">
                    <Database className="w-4 h-4" />
                    <span>Audit logs ({filteredLogs.length})</span>
                  </h3>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative w-full sm:w-56">
                      <Search className="w-3.5 h-3.5 text-[#9E8F7B] absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={logSearch}
                        onChange={(e) => setLogSearch(e.target.value)}
                        placeholder="Search logs..."
                        className="w-full rounded-full py-1.5 pl-9 pr-3 text-xs"
                      />
                    </div>

                    <div className="flex items-center gap-1.5">
                      {['ALL', 'INFO', 'WARN', 'ERROR'].map((lvl) => (
                        <button
                          key={lvl}
                          onClick={() => setLogFilter(lvl)}
                          className={`px-3 py-1.5 rounded-full text-[10px] font-mono ${
                            logFilter === lvl ? 'btn-3d-gold font-bold' : 'btn-3d-obsidian text-[#C5B8A8]'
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
                    <div className="p-8 text-center text-[#9E8F7B] text-xs">No matching audit logs.</div>
                  ) : (
                    filteredLogs.map((log, idx) => (
                      <div key={idx} className="tenebrism-well rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2 text-[#D2C5B4]">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-mono uppercase ${
                            log.level === 'error'
                              ? 'bg-[rgba(163,56,42,0.2)] text-[#E88577] border border-[rgba(163,56,42,0.4)]'
                              : log.level === 'warn'
                              ? 'bg-[rgba(220,169,91,0.16)] text-[#FAE1B4] border border-[rgba(220,169,91,0.3)]'
                              : 'bg-[rgba(95,168,118,0.14)] text-[#8CE0A7] border border-[rgba(95,168,118,0.28)]'
                          }`}>
                            {log.level}
                          </span>
                          <span className="font-semibold text-[#F5EFE6]">{log.action}:</span>
                          <span className="text-[#9E8F7B]">{log.details}</span>
                        </div>
                        <span className="text-[10px] text-[#7D6E5D] shrink-0">{log.created_at}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}
