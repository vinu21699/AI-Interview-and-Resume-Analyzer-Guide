import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { User, Mail, Lock, Briefcase, ArrowRight, ArrowLeft } from 'lucide-react';

export default function Register() {
  const [searchParams] = useSearchParams();
  const [name, setName] = useState('');
  const [email, setEmail] = useState(() => searchParams.get('email') || '');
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
      addToast('Account created softly.', 'success');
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
    <div className="min-h-screen workspace-softly-bg text-[#292524] flex items-center justify-center p-6 relative overflow-hidden">
      <div className="softly-grain-overlay" aria-hidden="true" />
      <div className="pointer-events-none absolute top-10 left-1/4 w-96 h-96 rounded-full bg-[#E8EFE8] opacity-70 blur-[90px] animate-floatBlob" />
      <div className="pointer-events-none absolute bottom-10 right-1/4 w-96 h-96 rounded-full bg-[#F2EAE0] opacity-60 blur-[90px] animate-floatBlobAlt" />

      <Link
        to="/"
        className="soft-pill-white absolute top-6 left-6 inline-flex items-center gap-1.5 text-sm px-4 py-2 z-10"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back home</span>
      </Link>

      <div className="soft-card max-w-sm w-full p-8 space-y-5 relative z-10">
        <div className="space-y-2 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#C9B393] mx-auto flex items-center justify-center mb-3 shadow-soft">
            <span className="w-3 h-3 rounded-full bg-white" />
          </div>
          <h2 className="text-3xl font-medium tracking-[-0.025em] text-[#292524]">
            Create your{' '}
            <span className="font-handwriting text-4xl font-normal text-[#57534E]">space</span>
          </h2>
          <p className="text-sm text-[#57534E]">
            Save resumes and practice sessions at your own pace
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-2xl bg-[#F2EAE0] border border-[#C9B393] text-sm text-[#292524] text-center">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#57534E]">Full name</label>
            <div className="relative">
              <User className="w-4 h-4 text-[#57534E] absolute left-4 top-3.5" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Mercer"
                className="w-full py-3 pl-11 pr-4 text-sm bg-stone-50 border border-stone-300 rounded-full text-[#292524] focus:border-[#C9B393] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#57534E]">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#57534E] absolute left-4 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@example.com"
                className="w-full py-3 pl-11 pr-4 text-sm bg-stone-50 border border-stone-300 rounded-full text-[#292524] focus:border-[#C9B393] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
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

          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#57534E]">Target role</label>
            <div className="relative">
              <Briefcase className="w-4 h-4 text-[#57534E] absolute left-4 top-3.5" />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full py-3 pl-11 pr-4 text-sm bg-stone-50 border border-stone-300 rounded-full text-[#292524] focus:border-[#C9B393] focus:outline-none"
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
            className="w-full soft-pill-dark py-3.5 text-sm sm:text-base flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <span className="w-4 h-4 rounded-full border-2 border-[#FDFCF8] border-t-transparent animate-spin"></span>
            ) : (
              <>
                <span>Create space</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        <div className="text-center text-sm text-[#57534E] pt-3 border-t border-stone-300">
          Already registered?{' '}
          <Link to="/login" className="text-[#292524] font-medium underline underline-offset-4">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
