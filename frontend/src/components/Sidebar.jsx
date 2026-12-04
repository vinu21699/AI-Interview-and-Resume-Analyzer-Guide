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
  Flame
} from 'lucide-react';

const WORKSPACE_HUBS = [
  {
    id: 'overview',
    label: 'Overview',
    icon: LayoutDashboard,
    items: [
      { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { path: '/analytics', label: 'Analytics', icon: BarChart3 },
      { path: '/profile', label: 'Profile', icon: User },
    ]
  },
  {
    id: 'resume',
    label: 'Resume Suite',
    icon: FileCheck,
    items: [
      { path: '/resume-analyzer', label: 'Analyzer', icon: FileCheck },
      { path: '/resume-claim-verification', label: 'Claims', icon: ShieldCheck },
      { path: '/resume-builder', label: 'Studio', icon: FileText },
      { path: '/job-match', label: 'Job Match', icon: Briefcase },
    ]
  },
  {
    id: 'interview',
    label: 'Interview Stage',
    icon: Flame,
    items: [
      { path: '/mock-interview', label: 'Mock Interview', icon: Mic },
      { path: '/project-defense', label: 'Project Viva', icon: ShieldAlert },
      { path: '/company-prep', label: 'Company Prep', icon: Building2 },
    ]
  },
  {
    id: 'growth',
    label: 'Sandbox & Growth',
    icon: Code2,
    items: [
      { path: '/coding-interview', label: 'Coding Sandbox', icon: Code2 },
      { path: '/career-roadmap', label: 'Roadmap', icon: Map },
      { path: '/learning-assistant', label: 'Assistant', icon: Bot },
    ]
  }
];

const adminNavItems = [
  { path: '/admin?tab=overview', tab: 'overview', label: 'Control Center', icon: ShieldCheck },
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
      <nav aria-label="Admin navigation" className="w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5">
        <div className="tenebrism-card rounded-full p-2 flex flex-wrap items-center gap-2.5 border border-[#E6BE7A]/20">
          {adminNavItems.map((item) => {
            const Icon = item.icon;
            const isTabActive = activeTab === item.tab;
            return (
              <NavLink
                key={item.tab}
                to={item.path}
                className={`px-4 py-2 text-xs flex items-center gap-2 ${
                  isTabActive ? 'btn-3d-gold' : 'btn-3d-obsidian text-[#C5B8A8]'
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
      <div className={`${mobileMenuOpen ? 'block' : 'hidden md:block'}`}>
        <div className="tenebrism-card rounded-3xl px-3.5 py-2.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 border border-[#E6BE7A]/20">
          
          {/* Primary 3D Hub Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {WORKSPACE_HUBS.map((hub) => {
              const Icon = hub.icon;
              const isHubActive = activeHub.id === hub.id;
              return (
                <button
                  key={hub.id}
                  onClick={() => handleSelectHub(hub)}
                  className={`px-4 py-2 text-xs flex items-center gap-2 ${
                    isHubActive ? 'btn-3d-gold' : 'btn-3d-obsidian text-[#C5B8A8]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{hub.label}</span>
                </button>
              );
            })}
          </div>

          {/* Sub-Module Spotlight Pills */}
          <div className="flex flex-wrap items-center gap-1.5 tenebrism-well rounded-full px-2 py-1.5">
            {activeHub.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-gradient-to-b from-[#2E241C] to-[#1A130E] text-[#FAE1B4] border border-[#DCA95B]/50 shadow-[0_2px_0_#050403,0_0_12px_rgba(220,169,91,0.2)]'
                        : 'text-[#9C8E7E] hover:text-[#FFF8EE]'
                    }`
                  }
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>

        </div>
      </div>

      {/* Mobile Scrollable Pills */}
      {!mobileMenuOpen && (
        <div className="flex md:hidden items-center gap-2 overflow-x-auto pb-1">
          {WORKSPACE_HUBS.flatMap((h) => h.items).map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `px-3.5 py-1.5 text-xs whitespace-nowrap ${
                  isActive ? 'btn-3d-gold' : 'btn-3d-obsidian text-[#C5B8A8]'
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
