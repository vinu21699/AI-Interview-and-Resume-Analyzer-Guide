import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon, LogOut, ShieldCheck, Sparkles, Menu, X } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

export default function Navbar({ mobileMenuOpen, setMobileMenuOpen }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const isAdmin = user?.is_admin || user?.email?.includes('admin') || user?.email?.includes('vinu');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-3 z-40 w-full max-w-7xl mx-auto px-4 sm:px-6">
      <div className="aurora-glass rounded-2xl px-4 sm:px-6 h-16 flex items-center justify-between border border-white/[0.14] shadow-[0_14px_40px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.2)]">
        
        {/* Brand Emblem */}
        <div className="flex items-center gap-3">
          {setMobileMenuOpen && (
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl bg-white/[0.06] border border-white/[0.1] text-slate-200 hover:text-white"
              aria-label="Toggle workspace menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          )}

          <Link to={isAdmin ? "/admin" : "/dashboard"} className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 via-indigo-500 to-cyan-400 flex items-center justify-center text-white shadow-[0_0_20px_rgba(99,102,241,0.55),inset_0_1px_1px_rgba(255,255,255,0.55)] border border-white/25 group-hover:scale-105 transition-transform">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-bold text-base tracking-tight bg-gradient-to-r from-white via-indigo-100 to-cyan-200 bg-clip-text text-transparent">
                NexHire
              </span>
              <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-gradient-to-r from-indigo-500/20 to-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                {isAdmin ? 'Admin Studio' : 'Aurora Studio'}
              </span>
            </div>
          </Link>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {isAdmin ? (
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-500/15 border border-rose-400/30 text-xs text-rose-200 font-medium shadow-[0_0_16px_rgba(244,63,94,0.2)]">
              <Sparkles className="w-3.5 h-3.5 text-rose-400" />
              <span>Admin Authority</span>
            </div>
          ) : (
            user?.preferred_job_role && (
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-emerald-500/15 to-cyan-500/15 border border-emerald-400/30 text-xs text-emerald-200 font-medium shadow-[0_0_16px_rgba(16,185,129,0.18)]">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>{user.preferred_job_role}</span>
              </div>
            )
          )}

          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] text-slate-300 hover:text-white transition-all"
            title="Toggle theme"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-indigo-400" />}
          </button>

          {user ? (
            <div className="flex items-center gap-2.5 pl-2.5 border-l border-white/[0.1]">
              <Link
                to="/profile"
                className={`flex items-center gap-2.5 p-1 pr-2.5 rounded-xl transition-all ${
                  location.pathname === '/profile'
                    ? 'bg-white/[0.12] border border-cyan-400/30'
                    : 'hover:bg-white/[0.06]'
                }`}
              >
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-fuchsia-500 via-violet-500 to-cyan-500 p-[1.5px] shadow-[0_0_14px_rgba(168,85,247,0.4)]">
                  <div className="w-full h-full rounded-[10px] bg-[#0b1022] flex items-center justify-center font-bold text-xs text-white">
                    {user.name ? user.name[0].toUpperCase() : 'U'}
                  </div>
                </div>
                <div className="hidden sm:block text-left">
                  <span className="block text-xs font-semibold text-white leading-tight">{user.name}</span>
                  <span className="block text-[10px] text-slate-400 font-mono leading-tight">{user.email}</span>
                </div>
              </Link>

              <button
                onClick={handleLogout}
                className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-300 hover:text-rose-200 transition-all"
                title="Logout"
                aria-label="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="px-3 py-1.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white transition-colors">
                Log in
              </Link>
              <Link to="/register" className="btn-primary text-xs py-1.5">
                Get started
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
