import React, { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  ShieldCheck,
  ShieldAlert,
  Building2,
  FileCheck,
  Briefcase,
  Mic,
  Code2,
  Map,
  Bot,
  FileText,
  BarChart3,
  User,
  Users,
  Activity,
  Database,
  Sparkles,
  Flame
} from 'lucide-react';

const WORKSPACE_HUBS = [
  {
    id: 'overview',
    label: 'Overview',
    icon: LayoutDashboard,
    gradient: 'from-violet-500 to-indigo-500',
    glow: 'shadow-[0_0_20px_rgba(139,92,246,0.45)]',
    pillBorder: 'border-violet-400/40',
    accentText: 'text-violet-300',
    items: [
      { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { path: '/analytics', label: 'Analytics', icon: BarChart3 },
      { path: '/profile', label: 'Profile', icon: User },
    ]
  },
  {
    id: 'resume',
    label: 'Resume Studio',
    icon: FileCheck,
    gradient: 'from-cyan-500 to-blue-500',
    glow: 'shadow-[0_0_20px_rgba(6,182,212,0.45)]',
    pillBorder: 'border-cyan-400/40',
    accentText: 'text-cyan-300',
    items: [
      { path: '/resume-analyzer', label: 'Resume Analyzer', icon: FileCheck },
      { path: '/resume-claim-verification', label: 'Claim Verification', icon: ShieldCheck },
      { path: '/resume-builder', label: 'Resume Builder', icon: FileText },
      { path: '/job-match', label: 'Job Match', icon: Briefcase },
    ]
  },
  {
    id: 'interview',
    label: 'Interview Arena',
    icon: Flame,
    gradient: 'from-rose-500 to-fuchsia-500',
    glow: 'shadow-[0_0_20px_rgba(244,63,94,0.45)]',
    pillBorder: 'border-rose-400/40',
    accentText: 'text-rose-300',
    items: [
      { path: '/mock-interview', label: 'Mock Interview', icon: Mic },
      { path: '/project-defense', label: 'Project Defense', icon: ShieldAlert },
      { path: '/company-prep', label: 'Company Prep', icon: Building2 },
    ]
  },
  {
    id: 'growth',
    label: 'Code & Growth',
    icon: Code2,
    gradient: 'from-emerald-500 to-teal-500',
    glow: 'shadow-[0_0_20px_rgba(16,185,129,0.45)]',
    pillBorder: 'border-emerald-400/40',
    accentText: 'text-emerald-300',
    items: [
      { path: '/coding-interview', label: 'Coding Sandbox', icon: Code2 },
      { path: '/career-roadmap', label: 'Career Roadmap', icon: Map },
      { path: '/learning-assistant', label: 'AI Assistant', icon: Bot },
    ]
  }
];

const adminNavItems = [
  { path: '/admin?tab=overview', tab: 'overview', label: 'Admin Control Center', icon: ShieldCheck },
  { path: '/admin?tab=users', tab: 'users', label: 'User Directory', icon: Users },
  { path: '/admin?tab=analytics', tab: 'analytics', label: 'System Analytics', icon: Activity },
  { path: '/admin?tab=logs', tab: 'logs', label: 'Audit Logs', icon: Database },
];

export default function Sidebar({ mobileMenuOpen, setMobileMenuOpen }) {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(location.search);
  const activeTab = searchParams.get('tab') || 'overview';
  const isAdmin = user?.is_admin || user?.email?.includes('admin') || user?.email?.includes('vinu');

  const findHubForPath = (pathname) => {
    const found = WORKSPACE_HUBS.find((hub) =>
      hub.items.some((item) => item.path === pathname)
    );
    return found ? found.id : 'overview';
  };

  const [selectedHubId, setSelectedHubId] = useState(() => findHubForPath(location.pathname));

  useEffect(() => {
    setSelectedHubId(findHubForPath(location.pathname));
    if (setMobileMenuOpen) setMobileMenuOpen(false);
  }, [location.pathname]);

  if (isAdmin) {
    return (
      <nav aria-label="Admin workspace dock" className="w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5">
        <div className="aurora-glass rounded-2xl p-2 flex flex-wrap items-center gap-2 border border-white/[0.12]">
          {adminNavItems.map((item) => {
            const Icon = item.icon;
            const isTabActive = activeTab === item.tab;
            return (
              <NavLink
                key={item.tab}
                to={item.path}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                  isTabActive
                    ? 'bg-gradient-to-r from-rose-500 to-fuchsia-500 text-white shadow-[0_0_20px_rgba(244,63,94,0.4)] border border-white/25'
                    : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    );
  }

  const activeHub = WORKSPACE_HUBS.find((h) => h.id === selectedHubId) || WORKSPACE_HUBS[0];

  const handleSelectHub = (hub) => {
    setSelectedHubId(hub.id);
    if (!hub.items.some((i) => i.path === location.pathname)) {
      navigate(hub.items[0].path);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5 space-y-2.5">
      {/* Desktop Categorized Hub Dock */}
      <div className={`${mobileMenuOpen ? 'block' : 'hidden md:block'}`}>
        <div className="aurora-glass rounded-2xl p-2 border border-white/[0.12] flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          
          {/* Primary Color-Coded Workspace Hubs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {WORKSPACE_HUBS.map((hub) => {
              const Icon = hub.icon;
              const isHubActive = activeHub.id === hub.id;
              return (
                <button
                  key={hub.id}
                  onClick={() => handleSelectHub(hub)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isHubActive
                      ? `bg-gradient-to-r ${hub.gradient} text-white ${hub.glow} border border-white/25`
                      : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{hub.label}</span>
                </button>
              );
            })}
          </div>

          {/* Contextual Sub-Module Pills for Selected Hub */}
          <div className="flex flex-wrap items-center gap-1.5 bg-black/25 p-1 rounded-xl border border-white/[0.08]">
            {activeHub.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      isActive
                        ? `bg-white/[0.14] text-white border ${activeHub.pillBorder} shadow-sm`
                        : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
                    }`
                  }
                >
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${activeHub.accentText}`} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>

        </div>
      </div>

      {/* Mobile Compact Current Pill Bar (when drawer closed) */}
      {!mobileMenuOpen && (
        <div className="flex md:hidden items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {WORKSPACE_HUBS.flatMap((h) => h.items).map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-md'
                      : 'aurora-glass text-slate-300'
                  }`
                }
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      )}
    </div>
  );
}
