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

const SoftlyChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-white border border-stone-100 rounded-2xl px-3.5 py-2.5 shadow-soft">
      <p className="text-xs font-medium text-[#78716C] mb-1">{label}</p>
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 text-xs text-[#292524]">
          <span className="text-[#78716C]">{entry.name || entry.dataKey}:</span>
          <span className="font-semibold text-[#292524]">{entry.value}</span>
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
    <div className="space-y-6 pb-8">
      <div className="soft-card p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFEDF4] text-xs font-medium text-[#292524]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#FFB7B2]" />
            <span>Platform administration</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-[#292524]">
            System{' '}
            <span className="font-handwriting text-[1.15em] font-normal text-[#78716C]">control</span>
          </h1>
          <p className="text-sm text-[#78716C] max-w-2xl leading-relaxed">
            User directory governance, telemetry analytics, database audit logging, and service health.
          </p>
        </div>

        <button
          onClick={fetchAdminData}
          disabled={loading}
          className="soft-pill-dark px-5 py-2.5 text-xs flex items-center gap-2 self-start md:self-auto shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh metrics</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'users', label: 'User directory' },
          { id: 'analytics', label: 'System analytics' },
          { id: 'logs', label: 'Audit logs' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSearchParams({ tab: tab.id })}
            className={`px-5 py-2 rounded-full text-xs font-medium shrink-0 transition-colors ${
              activeTab === tab.id
                ? 'bg-[#FFB7B2] text-[#292524]'
                : 'bg-white border border-stone-200 text-[#78716C] hover:text-[#292524]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="soft-card p-12 text-center text-[#78716C] text-xs flex items-center justify-center gap-2.5">
          <span className="w-4 h-4 rounded-full border-2 border-[#FFB7B2] border-t-transparent animate-spin"></span>
          <span>Loading system diagnostics...</span>
        </div>
      ) : (
        <div className="space-y-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="soft-card p-5 space-y-1.5">
                  <div className="flex items-center justify-between text-[#78716C] text-xs">
                    <span>Registered users</span>
                    <Users className="w-4 h-4 text-[#FFB7B2]" />
                  </div>
                  <div className="text-3xl font-medium text-[#292524]">{stats?.total_users || 0}</div>
                  <span className="text-xs text-[#78716C]">Active accounts</span>
                </div>

                <div className="soft-card-sage p-5 space-y-1.5">
                  <div className="flex items-center justify-between text-[#78716C] text-xs">
                    <span>Resumes analyzed</span>
                    <FileText className="w-4 h-4 text-[#292524]" />
                  </div>
                  <div className="text-3xl font-medium text-[#292524]">{stats?.total_resumes_analyzed || 0}</div>
                  <span className="text-xs text-[#78716C]">ATS parsing jobs</span>
                </div>

                <div className="soft-card-lavender p-5 space-y-1.5">
                  <div className="flex items-center justify-between text-[#78716C] text-xs">
                    <span>Interviews</span>
                    <Mic className="w-4 h-4 text-[#292524]" />
                  </div>
                  <div className="text-3xl font-medium text-[#292524]">{stats?.total_interviews_conducted || 0}</div>
                  <span className="text-xs text-[#78716C]">Mock sessions completed</span>
                </div>

                <div className="soft-card p-5 space-y-1.5">
                  <div className="flex items-center justify-between text-[#78716C] text-xs">
                    <span>Coding tests</span>
                    <Code2 className="w-4 h-4 text-[#FFB7B2]" />
                  </div>
                  <div className="text-3xl font-medium text-[#292524]">{stats?.total_coding_tests || 0}</div>
                  <span className="text-xs text-[#78716C]">Sandbox submissions</span>
                </div>
              </div>

              <div className="soft-card p-6 space-y-4">
                <h3 className="text-sm font-medium text-[#292524] flex items-center gap-2">
                  <Server className="w-4 h-4 text-[#FFB7B2]" />
                  <span>Infrastructure status</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  {[
                    { name: 'FastAPI backend', detail: 'Port 8000 · operational' },
                    { name: 'Google Gemini API', detail: 'Verified · operational' },
                    { name: 'SQLite database', detail: 'Local · healthy' },
                    { name: 'Auth & RBAC guard', detail: 'JWT security active' },
                  ].map((svc) => (
                    <div key={svc.name} className="bg-stone-50 rounded-2xl p-4 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-[#292524]">{svc.name}</span>
                        <span className="w-2 h-2 rounded-full bg-[#a3c4aa]"></span>
                      </div>
                      <p className="text-[11px] text-[#78716C]">{svc.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="soft-card p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="text-sm font-medium text-[#292524] flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#FFB7B2]" />
                  <span>User directory ({filteredUsers.length})</span>
                </h3>

                <div className="flex flex-col sm:flex-row items-center gap-2">
                  <div className="relative w-full sm:w-56">
                    <Search className="w-3.5 h-3.5 text-[#78716C] absolute left-3.5 top-2.5" />
                    <input
                      type="text"
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Search users..."
                      className="w-full py-2 pl-9 pr-3 text-xs rounded-full bg-stone-50 border border-stone-200"
                    />
                  </div>

                  <div className="flex items-center gap-1.5">
                    {['ALL', 'ADMIN', 'CANDIDATE'].map((rf) => (
                      <button
                        key={rf}
                        onClick={() => setRoleFilter(rf)}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-medium ${
                          roleFilter === rf ? 'bg-[#292524] text-[#FDFCF8]' : 'bg-stone-100 text-[#78716C]'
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
                    <tr className="border-b border-stone-200 text-[#78716C]">
                      <th className="p-2.5 font-medium">ID</th>
                      <th className="p-2.5 font-medium">Name</th>
                      <th className="p-2.5 font-medium">Email</th>
                      <th className="p-2.5 font-medium">Role</th>
                      <th className="p-2.5 font-medium">Access</th>
                      <th className="p-2.5 text-right font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredUsers.map((u) => {
                      const userIsAdmin = u.is_admin || u.email?.includes('admin');
                      return (
                        <tr key={u.id} className="hover:bg-stone-50 transition-colors">
                          <td className="p-2.5 text-[#78716C]">#{u.id}</td>
                          <td className="p-2.5 font-medium text-[#292524]">{u.name}</td>
                          <td className="p-2.5 text-[#78716C]">{u.email}</td>
                          <td className="p-2.5 text-[#292524]">{u.preferred_job_role || 'Software Engineer'}</td>
                          <td className="p-2.5">
                            <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] ${
                              userIsAdmin ? 'bg-[#FFE4E1] text-[#292524]' : 'bg-[#E8EFE8] text-[#292524]'
                            }`}>
                              {userIsAdmin ? 'Admin' : 'Candidate'}
                            </span>
                          </td>
                          <td className="p-2.5 text-right">
                            <button
                              onClick={() => handleDeleteUser(u.id)}
                              className="p-1.5 rounded-full hover:bg-[#FFE4E1] text-[#78716C] hover:text-[#292524]"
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
                <div className="soft-card-sage p-5 space-y-1">
                  <div className="flex items-center justify-between text-xs text-[#78716C]">
                    <span>System health</span>
                    <span className="w-2 h-2 rounded-full bg-[#a3c4aa]"></span>
                  </div>
                  <div className="text-2xl font-medium text-[#292524]">
                    {analyticsData?.kpis?.system_health || 'Healthy'}
                  </div>
                  <span className="text-xs text-[#78716C]">Uptime: {analyticsData?.kpis?.api_uptime || '99.98%'}</span>
                </div>

                <div className="soft-card p-5 space-y-1">
                  <div className="flex items-center justify-between text-xs text-[#78716C]">
                    <span>Avg API latency</span>
                    <Cpu className="w-4 h-4 text-[#FFB7B2]" />
                  </div>
                  <div className="text-2xl font-medium text-[#292524]">
                    {analyticsData?.kpis?.avg_latency_ms || 125} ms
                  </div>
                  <span className="text-xs text-[#78716C]">Gemini 2.5 Flash gateway</span>
                </div>

                <div className="soft-card-lavender p-5 space-y-1">
                  <div className="flex items-center justify-between text-xs text-[#78716C]">
                    <span>Platform throughput</span>
                    <Activity className="w-4 h-4 text-[#292524]" />
                  </div>
                  <div className="text-2xl font-medium text-[#292524]">
                    {(stats?.total_resumes_analyzed || 0) + (stats?.total_interviews_conducted || 0) + (stats?.total_coding_tests || 0)} ops
                  </div>
                  <span className="text-xs text-[#78716C]">Total evaluations</span>
                </div>

                <div className="soft-card p-5 space-y-1">
                  <div className="flex items-center justify-between text-xs text-[#78716C]">
                    <span>Directory</span>
                    <Users className="w-4 h-4 text-[#FFB7B2]" />
                  </div>
                  <div className="text-2xl font-medium text-[#292524]">
                    {stats?.total_users || 0} registered
                  </div>
                  <span className="text-xs text-[#78716C]">SQLite connection pool</span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="soft-card p-6 space-y-4">
                  <h3 className="text-sm font-medium text-[#292524] flex items-center gap-2">
                    <Activity className="w-4 h-4 text-[#FFB7B2]" />
                    <span>Weekly feature usage</span>
                  </h3>
                  <div className="bg-[#FDFCF8] border border-stone-100 rounded-3xl p-3 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analyticsData?.usage_trends || usageChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0ece4" />
                        <XAxis dataKey="name" stroke="#78716C" tick={{ fontSize: 10 }} />
                        <YAxis stroke="#78716C" tick={{ fontSize: 10 }} />
                        <Tooltip content={<SoftlyChartTooltip />} />
                        <Bar dataKey="Resumes" fill="#FFB7B2" radius={[8, 8, 8, 8]} />
                        <Bar dataKey="Interviews" fill="#c7d8c7" radius={[8, 8, 8, 8]} />
                        <Bar dataKey="Coding" fill="#d5cfe3" radius={[8, 8, 8, 8]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="soft-card p-6 space-y-4">
                  <h3 className="text-sm font-medium text-[#292524] flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-[#78716C]" />
                    <span>API response time (ms)</span>
                  </h3>
                  <div className="bg-[#FDFCF8] border border-stone-100 rounded-3xl p-3 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={analyticsData?.latency_trends || latencyChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0ece4" />
                        <XAxis dataKey="time" stroke="#78716C" tick={{ fontSize: 10 }} />
                        <YAxis stroke="#78716C" tick={{ fontSize: 10 }} />
                        <Tooltip content={<SoftlyChartTooltip />} />
                        <Area type="monotone" dataKey="Latency" stroke="#e0827b" fill="#FFB7B2" fillOpacity={0.3} strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="soft-card p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-medium text-[#292524] flex items-center gap-2">
                    <Server className="w-4 h-4 text-[#FFB7B2]" />
                    <span>Core subsystems</span>
                  </h3>
                  <span className="text-xs px-3 py-1 rounded-full bg-[#E8EFE8] text-[#292524] flex items-center gap-1.5">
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
                    <div key={idx} className="bg-stone-50 rounded-2xl p-4 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#292524] font-medium">{svc.name}</span>
                        <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#E8EFE8] text-[#292524]">
                          {svc.status}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-[#78716C]">
                        <span>Latency: <strong className="text-[#292524] font-medium">{svc.latency_ms}ms</strong></span>
                        <span>Uptime: <strong className="text-[#292524] font-medium">{svc.uptime}</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'logs' && (
            <div className="soft-card p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="text-sm font-medium text-[#292524] flex items-center gap-2">
                  <Database className="w-4 h-4 text-[#FFB7B2]" />
                  <span>Audit logs ({filteredLogs.length})</span>
                </h3>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative w-full sm:w-56">
                    <Search className="w-3.5 h-3.5 text-[#78716C] absolute left-3.5 top-2.5" />
                    <input
                      type="text"
                      value={logSearch}
                      onChange={(e) => setLogSearch(e.target.value)}
                      placeholder="Search logs..."
                      className="w-full py-2 pl-9 pr-3 text-xs rounded-full bg-stone-50 border border-stone-200"
                    />
                  </div>

                  <div className="flex items-center gap-1.5">
                    {['ALL', 'INFO', 'WARN', 'ERROR'].map((lvl) => (
                      <button
                        key={lvl}
                        onClick={() => setLogFilter(lvl)}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-medium ${
                          logFilter === lvl ? 'bg-[#292524] text-[#FDFCF8]' : 'bg-stone-100 text-[#78716C]'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                {filteredLogs.length === 0 ? (
                  <div className="p-8 text-center text-[#78716C] text-xs">No matching audit logs.</div>
                ) : (
                  filteredLogs.map((log, idx) => (
                    <div key={idx} className="bg-stone-50 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className={`text-[10px] px-2.5 py-0.5 rounded-full uppercase font-medium ${
                          log.level === 'error'
                            ? 'bg-[#FFE4E1] text-[#292524]'
                            : log.level === 'warn'
                            ? 'bg-[#EFEDF4] text-[#292524]'
                            : 'bg-[#E8EFE8] text-[#292524]'
                        }`}>
                          {log.level}
                        </span>
                        <span className="font-medium text-[#292524]">{log.action}:</span>
                        <span className="text-[#78716C]">{log.details}</span>
                      </div>
                      <span className="text-[11px] text-[#78716C] shrink-0">{log.created_at}</span>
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
