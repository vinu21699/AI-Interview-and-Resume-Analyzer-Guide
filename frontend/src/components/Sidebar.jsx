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
  Terminal
} from 'lucide-react';

const WORKSPACE_HUBS = [
  {
    id: 'overview',
    code: '01',
    label: 'OVERVIEW',
    icon: LayoutDashboard,
    items: [
      { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { path: '/analytics', label: 'Analytics', icon: BarChart3 },
      { path: '/profile', label: 'Profile', icon: User },
    ]
  },
  {
    id: 'resume',
    code: '02',
    label: 'RESUME',
    icon: FileCheck,
    items: [
      { path: '/resume-analyzer', label: 'Analyzer', icon: FileCheck },
      { path: '/resume-claim-verification', label: 'Claims', icon: ShieldCheck },
      { path: '/resume-builder', label: 'Builder', icon: FileText },
      { path: '/job-match', label: 'Job Match', icon: Briefcase },
    ]
  },
  {
    id: 'interview',
    code: '03',
    label: 'INTERVIEW',
    icon: Terminal,
    items: [
      { path: '/mock-interview', label: 'Mock Interview', icon: Mic },
      { path: '/project-defense', label: 'Project Viva', icon: ShieldAlert },
      { path: '/company-prep', label: 'Company Prep', icon: Building2 },
    ]
  },
  {
    id: 'growth',
    code: '04',
    label: 'SANDBOX',
    icon: Code2,
    items: [
      { path: '/coding-interview', label: 'Coding Sandbox', icon: Code2 },
      { path: '/career-roadmap', label: 'Roadmap', icon: Map },
      { path: '/learning-assistant', label: 'Assistant', icon: Bot },
    ]
  }
];

const adminNavItems = [
  { path: '/admin?tab=overview', tab: 'overview', label: '01_CONTROL_CENTER', icon: ShieldCheck },
  { path: '/admin?tab=users', tab: 'users', label: '02_USER_DIRECTORY', icon: Users },
  { path: '/admin?tab=analytics', tab: 'analytics', label: '03_SYS_ANALYTICS', icon: Activity },
  { path: '/admin?tab=logs', tab: 'logs', label: '04_AUDIT_LOGS', icon: Database },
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
      <nav aria-label="Admin navigation" className="w-full bg-[#E9E8E1] border-b border-[#1B1D1A] font-mono">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center">
          {adminNavItems.map((item) => {
            const Icon = item.icon;
            const isTabActive = activeTab === item.tab;
            return (
              <NavLink
                key={item.tab}
                to={item.path}
                className={`flex items-center gap-2 px-4 py-2.5 text-[11px] font-semibold border-r border-[#1B1D1A]/30 transition-colors ${
                  isTabActive
                    ? 'bg-[#1B1D1A] text-[#F2F1EC] util-ink-light'
                    : 'text-[#1B1D1A] hover:bg-[#D7D6CE]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 shrink-0 ${isTabActive ? 'util-ink-light' : ''}`} />
                <span className={isTabActive ? 'util-ink-light' : ''}>{item.label}</span>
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
    <div className="w-full bg-[#E9E8E1] border-b border-[#1B1D1A] font-mono">
      <div className={`${mobileMenuOpen ? 'block' : 'hidden md:block'} max-w-7xl mx-auto px-4 sm:px-6`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between">
          
          {/* Primary Section Tabs */}
          <div className="flex flex-wrap items-center border-b lg:border-b-0 border-[#1B1D1A]/25">
            {WORKSPACE_HUBS.map((hub) => {
              const Icon = hub.icon;
              const isHubActive = activeHub.id === hub.id;
              return (
                <button
                  key={hub.id}
                  onClick={() => handleSelectHub(hub)}
                  className={`flex items-center gap-1.5 px-3.5 py-2.5 text-[11px] font-semibold border-r border-[#1B1D1A]/25 transition-colors ${
                    isHubActive
                      ? 'bg-[#1B1D1A] text-[#F2F1EC] util-ink-light'
                      : 'text-[#1B1D1A] hover:bg-[#D7D6CE]'
                  }`}
                >
                  <span className={`text-[10px] ${isHubActive ? 'util-ink-light opacity-75' : 'text-[#4B4F47]'}`}>
                    {hub.code}/
                  </span>
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${isHubActive ? 'util-ink-light' : ''}`} />
                  <span className={isHubActive ? 'util-ink-light' : ''}>{hub.label}</span>
                </button>
              );
            })}
          </div>

          {/* Sub-Module Utility Tabs */}
          <div className="flex flex-wrap items-center gap-1 py-1.5 lg:py-0">
            {activeHub.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] uppercase border transition-colors ${
                      isActive
                        ? 'bg-[#4B5542] text-[#F2F1EC] border-[#1B1D1A] util-ink-light font-semibold'
                        : 'border-transparent text-[#1B1D1A] hover:bg-[#D7D6CE] hover:border-[#1B1D1A]/30'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon className={`w-3 h-3 shrink-0 ${isActive ? 'util-ink-light' : ''}`} />
                      <span className={isActive ? 'util-ink-light' : ''}>{item.label}</span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>

        </div>
      </div>

      {/* Mobile Compact Scroll Strip */}
      {!mobileMenuOpen && (
        <div className="flex md:hidden items-center gap-1.5 px-4 py-2 overflow-x-auto">
          {WORKSPACE_HUBS.flatMap((h) => h.items).map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `px-2.5 py-1 border border-[#1B1D1A] text-[10px] uppercase whitespace-nowrap ${
                  isActive
                    ? 'bg-[#4B5542] text-[#F2F1EC] util-ink-light font-semibold'
                    : 'bg-[#F2F1EC] text-[#1B1D1A]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
}
