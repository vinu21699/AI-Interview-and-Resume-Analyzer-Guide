import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Mail, Lock, ArrowRight, Zap, ArrowLeft } from 'lucide-react';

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
    <div className="min-h-screen nb-dot-yellow flex items-center justify-center p-6 relative">
      <Link
        to="/"
        className="nb-btn-white absolute top-6 left-6 inline-flex items-center gap-1.5 text-xs px-4 py-2"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back Home</span>
      </Link>

      <div className="nb-card-lg max-w-sm w-full p-8 space-y-6 bg-white">
        <div className="space-y-2 text-center">
          <div className="w-12 h-12 rounded-xl bg-black border-2 border-black text-[#ffe17c] mx-auto flex items-center justify-center mb-3 shadow-[4px_4px_0px_0px_#b7c6c2]">
            <Zap className="w-6 h-6 fill-[#ffe17c]" />
          </div>
          <h2 className="font-display text-3xl font-extrabold tracking-tighter text-black">
            Candidate Sign In
          </h2>
          <p className="text-xs font-medium text-black/75">
            Authenticate to access your telemetry workspace
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-[#ffe17c] border-2 border-black text-xs font-bold text-black text-center shadow-[3px_3px_0px_0px_#000]">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-black">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-black absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full py-2.5 pl-10 pr-4 text-xs bg-white border-2 border-black rounded-xl text-black font-medium focus:outline-none shadow-[3px_3px_0px_0px_#000]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-black">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-black absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full py-2.5 pl-10 pr-4 text-xs bg-white border-2 border-black rounded-xl text-black font-medium focus:outline-none shadow-[3px_3px_0px_0px_#000]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full nb-btn-black-sm py-3 text-xs sm:text-sm flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="text-center text-xs font-medium text-black/75 pt-2 border-t-2 border-black/15">
          New to NexHire?{' '}
          <Link to="/register" className="font-bold text-black underline decoration-2 underline-offset-2">
            Start Free Trial
          </Link>
        </div>
      </div>
    </div>
  );
}
