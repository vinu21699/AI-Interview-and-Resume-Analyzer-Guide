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
    <div className="sticky top-3 z-40 px-4">
      <header
        className="w-[calc(100%-8px)] sm:w-full max-w-6xl mx-auto h-14 px-4 sm:px-6 rounded-full border border-stone-200/70 shadow-soft flex items-center justify-between gap-4"
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.72)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        }}
      >
        <div className="flex items-center gap-3">
          {setMobileMenuOpen && (
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1.5 rounded-full bg-stone-100 text-[#292524]"
              aria-label="Toggle workspace menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          )}

          <Link to={isAdmin ? '/admin' : '/dashboard'} className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-full bg-[#FFB7B2] flex items-center justify-center shrink-0">
              <span className="w-2 h-2 rounded-full bg-white" />
            </span>
            <span className="font-sans text-[15px] font-medium tracking-tight text-[#292524]">
              nexhire
            </span>
            <span className="hidden sm:inline-block text-xs px-2.5 py-0.5 rounded-full bg-[#E8EFE8] text-[#292524]">
              {isAdmin ? 'admin space' : 'studio'}
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          {isAdmin ? (
            <span className="hidden md:inline-block text-xs px-3 py-1 rounded-full bg-[#EFEDF4] text-[#292524]">
              Admin authority
            </span>
          ) : (
            user?.preferred_job_role && (
              <span className="hidden md:inline-block text-xs px-3 py-1 rounded-full bg-[#EFEDF4] text-[#292524]">
                {user.preferred_job_role}
              </span>
            )
          )}

          {user ? (
            <div className="flex items-center gap-2.5 pl-2.5 border-l border-stone-200">
              <Link
                to="/profile"
                className={`flex items-center gap-2 px-3 py-1 rounded-full border transition-colors ${
                  location.pathname === '/profile'
                    ? 'bg-[#FFE4E1] border-[#FFB7B2] text-[#292524]'
                    : 'bg-stone-50 border-stone-200 text-[#78716C] hover:text-[#292524]'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-[#FFB7B2]" />
                <span className="text-xs font-medium text-[#292524]">{user.name}</span>
                <span className="hidden sm:inline text-[11px] text-[#78716C]">{user.email}</span>
              </Link>

              <button
                onClick={handleLogout}
                className="p-2 rounded-full bg-stone-100 hover:bg-[#FFB7B2]/40 text-[#78716C] hover:text-[#292524] transition-colors"
                title="Logout"
                aria-label="Logout"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="soft-pill-white px-4 py-1.5 text-xs">
                Sign in
              </Link>
              <Link to="/register" className="soft-pill-dark px-4 py-1.5 text-xs">
                Begin
              </Link>
            </div>
          )}
        </div>
      </header>
    </div>
  );
}
