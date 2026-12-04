import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, Menu, X } from 'lucide-react';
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
    <header
      className="sticky top-0 z-40 h-[58px] border-b border-[rgba(237,231,220,.13)] w-full"
      style={{
        backgroundColor: 'rgba(10, 12, 14, 0.78)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
      }}
    >
      <div className="max-w-7xl mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {setMobileMenuOpen && (
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1.5 border border-[rgba(237,231,220,.18)] text-[#EDE7DC] hover:border-[#E8913C]"
              aria-label="Toggle workspace menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          )}

          <Link to={isAdmin ? '/admin' : '/dashboard'} className="flex items-center gap-3">
            <span className="font-display text-[15px] font-extrabold tracking-[-0.02em] text-[#EDE7DC]">
              NEXHIRE<span className="text-[#E8913C]">.</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 label-kicker text-[#9EA5A8]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2E6B72]" />
              {isAdmin ? 'ADMIN STAGE' : 'WORKSPACE'}
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          {isAdmin ? (
            <span className="hidden md:inline-flex items-center gap-1.5 label-kicker text-[#E8913C]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E8913C]" />
              ADMIN AUTHORITY
            </span>
          ) : (
            user?.preferred_job_role && (
              <span className="hidden md:inline-flex items-center gap-1.5 label-kicker text-[#9EA5A8]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2E6B72]" />
                {user.preferred_job_role}
              </span>
            )
          )}

          {user ? (
            <div className="flex items-center gap-3 pl-4 border-l border-[rgba(237,231,220,.13)]">
              <Link
                to="/profile"
                className={`flex items-center gap-2.5 px-3 py-1 rounded-full border transition-colors ${
                  location.pathname === '/profile'
                    ? 'border-[#E8913C] text-[#EDE7DC]'
                    : 'border-[rgba(237,231,220,.16)] text-[#9EA5A8] hover:border-[#EDE7DC] hover:text-[#EDE7DC]'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#E8913C]" />
                <span className="text-[11px] font-medium text-[#EDE7DC]">{user.name}</span>
                <span className="hidden sm:inline font-mono text-[10px] text-[#6C7378]">{user.email}</span>
              </Link>

              <button
                onClick={handleLogout}
                className="p-2 rounded-full border border-[rgba(237,231,220,.18)] text-[#9EA5A8] hover:text-[#E8913C] hover:border-[#E8913C] transition-colors"
                title="Logout"
                aria-label="Logout"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="label-btn-wire rounded-full px-4 py-1.5">
                Sign In
              </Link>
              <Link to="/register" className="label-btn-bone rounded-full px-4 py-1.5">
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
