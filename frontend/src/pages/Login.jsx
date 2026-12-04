import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Mail, Lock, ArrowRight, ShieldCheck, ArrowLeft } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { addToast } = useNotification();
  const navigate = useNavigate();

  const handleLoginSuccess = (userData) => {
    addToast(`Signed in as ${userData.name}.`, 'success');
    if (userData.is_admin || userData.email?.includes('admin')) {
      navigate('/admin');
    } else {
      navigate('/dashboard');
    }
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const userData = await login(email, password);
      handleLoginSuccess(userData);
    } catch (err) {
      const msg = err.response?.data?.detail || (err.request ? 'Cannot connect to backend server.' : 'Invalid email or password.');
      setErrorMsg(msg);
      addToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen workspace-util-bg flex items-center justify-center p-6 relative font-sans">
      <Link
        to="/"
        className="btn-secondary absolute top-6 left-6 inline-flex items-center gap-1.5"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Return</span>
      </Link>

      <div className="util-panel max-w-sm w-full overflow-hidden">
        <div className="util-header-strip px-5 py-3 flex items-center justify-between font-mono text-xs">
          <div className="flex items-center gap-2 font-bold uppercase">
            <ShieldCheck className="w-4 h-4" />
            <span>AUTH // ACCESS CONTROL</span>
          </div>
          <span className="text-[10px] text-[#4B4F47]">SEC-01</span>
        </div>

        <div className="p-6 space-y-5">
          <div className="space-y-1 border-b border-[#1B1D1A]/20 pb-3">
            <h2 className="text-base font-bold font-mono uppercase text-[#1B1D1A]">Sign in</h2>
            <p className="text-xs text-[#4B4F47]">Authenticate to open workspace diagnostics.</p>
          </div>

          {errorMsg && (
            <div className="p-2.5 border border-[#991B1B] bg-[#991B1B]/10 text-xs font-mono text-[#991B1B]">
              [ERR] {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-[11px] font-mono font-semibold uppercase text-[#1B1D1A]">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 text-[#4B4F47] absolute left-3 top-2.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@domain.com"
                  className="w-full py-2 pl-9 pr-3 text-xs font-mono focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-mono font-semibold uppercase text-[#1B1D1A]">
                Password
              </label>
              <div className="relative">
                <Lock className="w-3.5 h-3.5 text-[#4B4F47] absolute left-3 top-2.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full py-2 pl-9 pr-3 text-xs font-mono focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-2.5 flex items-center justify-center gap-1.5"
            >
              <span className="util-ink-light">{loading ? 'AUTHENTICATING...' : 'AUTHENTICATE'}</span>
              <ArrowRight className="w-3.5 h-3.5 util-ink-light" />
            </button>
          </form>

          <div className="text-center text-xs font-mono text-[#4B4F47] pt-3 border-t border-[#1B1D1A]/20">
            UNREGISTERED?{' '}
            <Link to="/register" className="text-[#1B1D1A] font-bold underline uppercase">
              Create account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
