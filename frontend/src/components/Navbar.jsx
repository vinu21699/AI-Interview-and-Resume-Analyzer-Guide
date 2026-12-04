import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, Zap, ShieldCheck, Menu, X } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

export default function Navbar({ mobileMenuOpen, setMobileMenuOpen }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isAdmin = user?.is_admin || user?.email?.includes('admin') || user?.email?.includes('vinu');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 h-20 border-b border-slate-800/90 bg-[#0B0E14]/92 backdrop-blur-md w-full">
      <div className="max-w-7xl mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {setMobileMenuOpen && (
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden exec-btn-steel p-2 text-white"
              aria-label="Toggle workspace menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          )}

          <Link to={isAdmin ? '/admin' : '/dashboard'} className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#3B82F6] flex items-center justify-center shrink-0 shadow-[0_4px_12px_rgba(59,130,246,0.4)]">
              <Zap className="w-5 h-5 text-white fill-white" />
            </div>
            <div className="flex items-center gap-2.5">
              <span className="font-display text-2xl font-bold tracking-tight text-white">
                NexHire
              </span>
              <span className="hidden sm:inline-block text-xs font-mono font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#1A2130] text-[#60A5FA] border border-slate-700">
                {isAdmin ? 'Admin' : 'Workspace'}
              </span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-3.5">
          {isAdmin ? (
            <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#1A2130] border border-slate-700 text-sm font-medium text-[#60A5FA]">
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Authority</span>
            </div>
          ) : (
            user?.preferred_job_role && (
              <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#1A2130] border border-slate-700 text-sm font-medium text-slate-200">
                <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                <span>{user.preferred_job_role}</span>
              </div>
            )
          )}

          {user ? (
            <div className="flex items-center gap-3 pl-3 border-l border-slate-800">
              <Link
                to="/profile"
                className={`flex items-center gap-3 px-3.5 py-1.5 rounded-xl border transition-colors ${
                  location.pathname === '/profile'
                    ? 'bg-[#1A2130] border-[#3B82F6] text-white'
                    : 'bg-[#131822] border-slate-700 text-slate-200 hover:border-slate-500'
                }`}
              >
                <div className="w-8 h-8 rounded-lg bg-[#3B82F6] text-white font-display font-bold text-sm flex items-center justify-center">
                  {user.name ? user.name[0].toUpperCase() : 'U'}
                </div>
                <div className="hidden sm:block text-left">
                  <span className="block text-sm font-semibold text-white leading-tight">{user.name}</span>
                  <span className="block text-xs text-slate-400 font-mono leading-tight">{user.email}</span>
                </div>
              </Link>

              <button
                onClick={handleLogout}
                className="exec-btn-danger p-2.5"
                title="Logout"
                aria-label="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link to="/login" className="exec-btn-steel px-4 py-2 text-sm">
                Sign In
              </Link>
              <Link to="/register" className="exec-btn-primary px-4 py-2 text-sm">
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
