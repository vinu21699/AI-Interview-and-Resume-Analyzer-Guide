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
    <div className="min-h-screen workspace-softly-bg text-[#292524] flex items-center justify-center p-6 relative overflow-hidden">
      <div className="softly-grain-overlay" aria-hidden="true" />
      <div className="pointer-events-none absolute top-10 left-1/4 w-96 h-96 rounded-full bg-[#F2EAE0] opacity-60 blur-[90px] animate-floatBlob" />
      <div className="pointer-events-none absolute bottom-10 right-1/4 w-96 h-96 rounded-full bg-[#E8EFE8] opacity-60 blur-[90px] animate-floatBlobAlt" />

      <Link
        to="/"
        className="soft-pill-white absolute top-6 left-6 inline-flex items-center gap-1.5 text-sm px-4 py-2 z-10"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back home</span>
      </Link>

      <div className="soft-card max-w-sm w-full p-8 space-y-6 relative z-10">
        <div className="space-y-2 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#292524] mx-auto flex items-center justify-center mb-3 shadow-soft">
            <span className="w-3 h-3 rounded-full bg-[#C9B393]" />
          </div>
          <h2 className="text-3xl font-medium tracking-[-0.025em] text-[#292524]">
            Welcome{' '}
            <span className="font-handwriting text-4xl font-normal text-[#57534E]">back</span>
          </h2>
          <p className="text-sm text-[#57534E]">
            Sign in softly to open your living room studio
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-2xl bg-[#F2EAE0] border border-[#C9B393] text-sm text-[#292524] text-center">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-[#57534E]">Email address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#57534E] absolute left-4 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full py-3 pl-11 pr-4 text-sm bg-stone-50 border border-stone-300 rounded-full text-[#292524] focus:border-[#C9B393] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-[#57534E]">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#57534E] absolute left-4 top-3.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full py-3 pl-11 pr-4 text-sm bg-stone-50 border border-stone-300 rounded-full text-[#292524] focus:border-[#C9B393] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full soft-pill-dark py-3.5 text-sm sm:text-base flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <span className="w-4 h-4 rounded-full border-2 border-[#FDFCF8] border-t-transparent animate-spin"></span>
            ) : (
              <>
                <span>Enter studio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        <div className="text-center text-sm text-[#57534E] pt-3 border-t border-stone-300">
          New here?{' '}
          <Link to="/register" className="text-[#292524] font-medium underline underline-offset-4">
            Create your space
          </Link>
        </div>
      </div>
    </div>
  );
}
