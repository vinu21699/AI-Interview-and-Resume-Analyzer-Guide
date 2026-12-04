import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Mail, Lock, ArrowRight, ArrowLeft } from 'lucide-react';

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
      const msg = err.response?.data?.detail || (err.request ? 'Cannot connect to backend server on port 8000.' : 'Invalid email or password.');
      setErrorMsg(msg);
      addToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0C0E] text-[#EDE7DC] flex items-center justify-center p-6 relative">
      <Link
        to="/"
        className="label-btn-wire rounded-full absolute top-6 left-6 inline-flex items-center gap-2 px-4 py-2"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Portal</span>
      </Link>

      <div className="label-surface max-w-sm w-full p-8 space-y-6">
        <div className="space-y-2 border-b border-[rgba(237,231,220,.13)] pb-5">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E8913C]" />
            <span className="label-kicker text-[#9EA5A8]">CANDIDATE ACCESS</span>
          </div>
          <h2 className="font-display text-3xl font-extrabold tracking-[-0.03em] text-[#EDE7DC]">
            Enter stage<span className="text-[#E8913C]">.</span>
          </h2>
          <p className="text-xs text-[#9EA5A8]">
            Authenticate with your account credentials.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 border border-[#E8913C] text-xs text-[#E8913C] text-center">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block label-kicker text-[#9EA5A8]">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#6C7378] absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full py-2.5 pl-10 pr-4 text-xs bg-[#0A0C0E] border border-[rgba(237,231,220,.18)] text-[#EDE7DC] focus:border-[#E8913C] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block label-kicker text-[#9EA5A8]">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#6C7378] absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full py-2.5 pl-10 pr-4 text-xs bg-[#0A0C0E] border border-[rgba(237,231,220,.18)] text-[#EDE7DC] focus:border-[#E8913C] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full label-btn-bone rounded-full py-3 flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <span className="w-4 h-4 rounded-full border border-[#0A0C0E] border-t-transparent animate-spin"></span>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        <div className="text-center text-xs text-[#9EA5A8] pt-4 border-t border-[rgba(237,231,220,.13)]">
          New to NexHire?{' '}
          <Link to="/register" className="text-[#E8913C] hover:underline underline-offset-4">
            Create Vault
          </Link>
        </div>
      </div>
    </div>
  );
}
