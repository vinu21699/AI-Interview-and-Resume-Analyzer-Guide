import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, ShieldCheck, Menu, X } from 'lucide-react';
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
    <header className="util-header sticky top-0 z-40 w-full bg-[#D7D6CE] border-b border-[#1B1D1A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-12 flex items-center justify-between font-mono">
        
        {/* System Identification */}
        <div className="flex items-center gap-3">
          {setMobileMenuOpen && (
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1.5 border border-[#1B1D1A] bg-[#F2F1EC] text-[#1B1D1A]"
              aria-label="Toggle workspace menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          )}

          <Link to={isAdmin ? "/admin" : "/dashboard"} className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-[#1B1D1A] text-[#F2F1EC] util-ink-light flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 util-ink-light" />
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="font-bold tracking-wider text-[#1B1D1A] uppercase">NEXHIRE</span>
              <span className="text-[#4B4F47]">//</span>
              <span className="px-1.5 py-0.5 bg-[#4B5542] text-[#F2F1EC] util-ink-light text-[10px] uppercase tracking-wider">
                {isAdmin ? 'SYS-ADMIN' : 'OPS-2.0'}
              </span>
            </div>
          </Link>
        </div>

        {/* Operational Status & Operator Controls */}
        <div className="flex items-center gap-2 sm:gap-3 text-[11px]">
          {isAdmin ? (
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 border border-[#1B1D1A] bg-[#991B1B] text-[#F2F1EC] util-ink-light uppercase">
              <span className="w-1.5 h-1.5 bg-[#F2F1EC] util-ink-light"></span>
              <span className="util-ink-light">ROLE: ADMIN</span>
            </div>
          ) : (
            user?.preferred_job_role && (
              <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 border border-[#1B1D1A] bg-[#F2F1EC] text-[#1B1D1A] uppercase">
                <span className="w-1.5 h-1.5 bg-[#4B5542]"></span>
                <span>TARGET: {user.preferred_job_role}</span>
              </div>
            )
          )}

          {user ? (
            <div className="flex items-center gap-2 pl-2 border-l border-[#1B1D1A]/30">
              <Link
                to="/profile"
                className={`flex items-center gap-2 px-2.5 py-1 border border-[#1B1D1A] transition-colors ${
                  location.pathname === '/profile'
                    ? 'bg-[#4B5542] text-[#F2F1EC] util-ink-light'
                    : 'bg-[#F2F1EC] text-[#1B1D1A] hover:bg-[#E4E3DC]'
                }`}
              >
                <span className={`font-bold uppercase ${location.pathname === '/profile' ? 'util-ink-light' : ''}`}>
                  {user.name}
                </span>
                <span className={`hidden sm:inline ${location.pathname === '/profile' ? 'util-ink-light opacity-80' : 'text-[#4B4F47]'}`}>
                  [{user.email}]
                </span>
              </Link>

              <button
                onClick={handleLogout}
                className="util-btn px-2.5 py-1 bg-[#F2F1EC] hover:bg-[#991B1B] hover:text-[#F2F1EC] text-[#1B1D1A] flex items-center gap-1 text-[11px] uppercase"
                title="Logout"
                aria-label="Logout"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Exit</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn-secondary py-1 px-2.5">Log in</Link>
              <Link to="/register" className="btn-primary py-1 px-2.5">Register</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
