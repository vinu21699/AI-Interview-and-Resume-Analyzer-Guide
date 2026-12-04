import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { User, Mail, Lock, Briefcase, ArrowRight, UserPlus, ArrowLeft } from 'lucide-react';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Software Engineer');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const { addToast } = useNotification();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (password.length < 4) {
      const msg = 'Password must be at least 4 characters.';
      setErrorMsg(msg);
      addToast(msg, 'warning');
      return;
    }

    setLoading(true);
    try {
      await register(name, email, password, role);
      addToast('Account created successfully.', 'success');
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.detail || (err.request ? 'Cannot connect to backend server on port 8000.' : 'Registration failed.');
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
            <UserPlus className="w-4 h-4" />
            <span>REG // ENROLLMENT</span>
          </div>
          <span className="text-[10px] text-[#4B4F47]">SEC-02</span>
        </div>

        <div className="p-6 space-y-4">
          <div className="space-y-1 border-b border-[#1B1D1A]/20 pb-3">
            <h2 className="text-base font-bold font-mono uppercase text-[#1B1D1A]">Create Account</h2>
            <p className="text-xs text-[#4B4F47]">Initialize candidate record for resume &amp; interview tracking.</p>
          </div>

          {errorMsg && (
            <div className="p-2.5 border border-[#991B1B] bg-[#991B1B]/10 text-xs font-mono text-[#991B1B]">
              [ERR] {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="space-y-1">
              <label className="block text-[11px] font-mono font-semibold uppercase text-[#1B1D1A]">Full Name</label>
              <div className="relative">
                <User className="w-3.5 h-3.5 text-[#4B4F47] absolute left-3 top-2.5" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="w-full py-2 pl-9 pr-3 text-xs font-mono focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-mono font-semibold uppercase text-[#1B1D1A]">Email Address</label>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 text-[#4B4F47] absolute left-3 top-2.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="w-full py-2 pl-9 pr-3 text-xs font-mono focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-mono font-semibold uppercase text-[#1B1D1A]">Password</label>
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

            <div className="space-y-1">
              <label className="block text-[11px] font-mono font-semibold uppercase text-[#1B1D1A]">Target Role</label>
              <div className="relative">
                <Briefcase className="w-3.5 h-3.5 text-[#4B4F47] absolute left-3 top-2.5" />
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full py-2 pl-9 pr-3 text-xs font-mono focus:outline-none"
                >
                  <option value="Software Engineer">Software Engineer</option>
                  <option value="Frontend Developer">Frontend Developer</option>
                  <option value="Backend Developer">Backend Developer</option>
                  <option value="Full Stack Developer">Full Stack Developer</option>
                  <option value="Data Scientist">Data Scientist</option>
                  <option value="AI Engineer">AI Engineer</option>
                  <option value="DevOps Engineer">DevOps Engineer</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-accent w-full py-2.5 flex items-center justify-center gap-1.5 mt-2"
            >
              <span className="util-ink-light">{loading ? 'INITIALIZING...' : 'REGISTER PROFILE'}</span>
              <ArrowRight className="w-3.5 h-3.5 util-ink-light" />
            </button>
          </form>

          <div className="text-center text-xs font-mono text-[#4B4F47] pt-3 border-t border-[#1B1D1A]/20">
            EXISTING OPERATOR?{' '}
            <Link to="/login" className="text-[#1B1D1A] font-bold underline uppercase">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
