import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Mail, Lock, ArrowRight, ShieldCheck, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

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
    <div className="min-h-screen workspace-tenebrism-bg flex items-center justify-center p-6 relative overflow-hidden">
      {/* Subtle Spotlight */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[380px] bg-[radial-gradient(ellipse_at_center,rgba(220,169,91,0.20)_0%,transparent_72%)] blur-2xl" />

      <Link
        to="/"
        className="btn-3d-obsidian absolute top-6 left-6 inline-flex items-center gap-1.5 text-xs px-4 py-2"
      >
        <ArrowLeft className="w-3.5 h-3.5 text-[#DCA95B]" />
        <span>Return</span>
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="tenebrism-card max-w-sm w-full p-8 space-y-6 relative z-10 border border-[#E6BE7A]/30"
      >
        <div className="space-y-1.5 text-center">
          <div className="w-12 h-12 rounded-full bg-gradient-to-b from-[#FAE1B4] via-[#DCA95B] to-[#9E6B24] text-[#160E06] mx-auto flex items-center justify-center mb-3 shadow-[0_4px_0_#5E3B11,0_0_24px_rgba(220,169,91,0.35)]">
            <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
          </div>
          <h2 className="font-display text-3xl font-bold tenebrism-title">
            Enter the Atelier
          </h2>
          <p className="text-xs text-[#A6998A]">Sign in to access your candidate diagnostics</p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-2xl bg-[#2B1010] border border-[#CF4A4A]/45 text-xs text-[#FAD2D2] text-center">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#EBD1A7]">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#DCA95B] absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full py-2.5 pl-10 pr-4 text-xs rounded-full focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#EBD1A7]">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#DCA95B] absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full py-2.5 pl-10 pr-4 text-xs rounded-full focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-3d-gold w-full py-3 text-xs flex items-center justify-center gap-2 mt-2"
          >
            <span>{loading ? 'Signing in...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center text-xs text-[#9C8E7E] pt-3 border-t border-[#E6BE7A]/15">
          New candidate?{' '}
          <Link to="/register" className="text-[#DCA95B] hover:text-[#FAE1B4] font-semibold hover:underline">
            Create account
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
