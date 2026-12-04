import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, ShieldCheck, Sparkles, Menu, X } from 'lucide-react';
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
    <header className="tenebrism-header sticky top-3 z-40 w-full max-w-7xl mx-auto px-4 sm:px-6">
      <div className="tenebrism-card rounded-full px-4 sm:px-6 h-16 flex items-center justify-between border border-[#E6BE7A]/25">
        
        {/* Brand Emblem */}
        <div className="flex items-center gap-3">
          {setMobileMenuOpen && (
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden btn-3d-obsidian p-2 text-[#EBD1A7]"
              aria-label="Toggle workspace menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          )}

          <Link to={isAdmin ? "/admin" : "/dashboard"} className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-full bg-gradient-to-b from-[#FAE1B4] via-[#DCA95B] to-[#9E6B24] flex items-center justify-center text-[#160E06] shadow-[0_3px_0_#5E3B11,0_0_18px_rgba(220,169,91,0.35)] border border-[#FFF3D6]/70">
              <ShieldCheck className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-2xl font-bold tracking-wide tenebrism-title leading-none">
                NexHire
              </span>
              <span className="text-[10px] font-mono uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-[#1C1510] text-[#DCA95B] border border-[#E6BE7A]/25">
                {isAdmin ? 'Admin Atelier' : 'Chiaroscuro'}
              </span>
            </div>
          </Link>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {isAdmin ? (
            <div className="hidden md:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#241111] border border-[#CF4A4A]/40 text-xs text-[#FAD2D2] font-mono">
              <Sparkles className="w-3.5 h-3.5 text-[#CF4A4A]" />
              <span>Admin Authority</span>
            </div>
          ) : (
            user?.preferred_job_role && (
              <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#15100C] border border-[#E6BE7A]/25 text-xs text-[#EBD1A7] font-mono">
                <span className="w-2 h-2 rounded-full bg-[#DCA95B] shadow-[0_0_8px_#DCA95B]"></span>
                <span>{user.preferred_job_role}</span>
              </div>
            )
          )}

          {user ? (
            <div className="flex items-center gap-2.5 pl-2.5 border-l border-[#E6BE7A]/15">
              <Link
                to="/profile"
                className={`flex items-center gap-2.5 px-2.5 py-1 rounded-full border transition-all ${
                  location.pathname === '/profile'
                    ? 'bg-[#241C16] border-[#DCA95B]/50'
                    : 'bg-[#120E0B] border-[#E6BE7A]/20 hover:border-[#DCA95B]/45'
                }`}
              >
                <div className="w-7 h-7 rounded-full bg-gradient-to-b from-[#FAE1B4] to-[#B27B2E] flex items-center justify-center font-display font-bold text-sm text-[#160E06]">
                  {user.name ? user.name[0].toUpperCase() : 'U'}
                </div>
                <div className="hidden sm:block text-left pr-1">
                  <span className="block text-xs font-semibold text-[#FFF8EE] leading-tight">{user.name}</span>
                  <span className="block text-[10px] text-[#9C8E7E] font-mono leading-tight">{user.email}</span>
                </div>
              </Link>

              <button
                onClick={handleLogout}
                className="btn-3d-crimson p-2.5"
                title="Logout"
                aria-label="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn-3d-obsidian px-4 py-1.5 text-xs">
                Sign In
              </Link>
              <Link to="/register" className="btn-3d-gold px-4 py-1.5 text-xs">
                Begin Audit
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
