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
    <header className="sticky top-0 z-40 h-20 bg-[#ffe17c] border-b-2 border-black w-full">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Brand Emblem */}
        <div className="flex items-center gap-3">
          {setMobileMenuOpen && (
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden nb-btn-white p-2 text-black"
              aria-label="Toggle workspace menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          )}

          <Link to={isAdmin ? '/admin' : '/dashboard'} className="flex items-center gap-3">
            <div className="w-10 h-10 bg-black border-2 border-black rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-[#ffe17c] fill-[#ffe17c]" />
            </div>
            <div className="flex items-center gap-2.5">
              <span className="font-display text-2xl font-extrabold tracking-tighter text-black leading-none">
                NexHire AI
              </span>
              <span className="hidden sm:inline-block text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white text-black border-2 border-black">
                {isAdmin ? 'Admin Console' : 'Workspace'}
              </span>
            </div>
          </Link>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {isAdmin ? (
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#171e19] text-[#ffe17c] border-2 border-black text-xs font-mono font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Authority</span>
            </div>
          ) : (
            user?.preferred_job_role && (
              <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-[#b7c6c2] border-2 border-black text-xs text-black font-bold">
                <span className="w-2 h-2 rounded-full bg-black"></span>
                <span>{user.preferred_job_role}</span>
              </div>
            )
          )}

          {user ? (
            <div className="flex items-center gap-2.5 pl-2.5 border-l-2 border-black">
              <Link
                to="/profile"
                className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl border-2 border-black transition-colors ${
                  location.pathname === '/profile'
                    ? 'bg-[#171e19] text-white'
                    : 'bg-white text-black hover:bg-[#b7c6c2]'
                }`}
              >
                <div className="w-7 h-7 rounded-lg bg-[#ffe17c] border-2 border-black flex items-center justify-center font-display font-extrabold text-sm text-black">
                  {user.name ? user.name[0].toUpperCase() : 'U'}
                </div>
                <div className="hidden sm:block text-left pr-1">
                  <span className="block text-xs font-bold leading-tight">{user.name}</span>
                  <span className="block text-[10px] opacity-75 font-mono leading-tight">{user.email}</span>
                </div>
              </Link>

              <button
                onClick={handleLogout}
                className="nb-btn-black-sm p-2.5"
                title="Logout"
                aria-label="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="nb-btn-white px-4 py-2 text-xs">
                Sign In
              </Link>
              <Link to="/register" className="nb-btn-black-sm px-4 py-2 text-xs">
                Start Free Trial
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
