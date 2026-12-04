import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { User, Mail, Lock, Briefcase, ArrowRight, ArrowLeft } from 'lucide-react';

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
    <div className="min-h-screen bg-[#0A0C0E] text-[#EDE7DC] flex items-center justify-center p-6 relative">
      <Link
        to="/"
        className="label-btn-wire rounded-full absolute top-6 left-6 inline-flex items-center gap-2 px-4 py-2"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Portal</span>
      </Link>

      <div className="label-surface max-w-sm w-full p-8 space-y-5">
        <div className="space-y-2 border-b border-[rgba(237,231,220,.13)] pb-5">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2E6B72]" />
            <span className="label-kicker text-[#9EA5A8]">NEW CANDIDATE VAULT</span>
          </div>
          <h2 className="font-display text-3xl font-extrabold tracking-[-0.03em] text-[#EDE7DC]">
            Create account<span className="text-[#E8913C]">.</span>
          </h2>
          <p className="text-xs text-[#9EA5A8]">
            Initialize your placement telemetry profile.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 border border-[#E8913C] text-xs text-[#E8913C] text-center">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-1">
            <label className="block label-kicker text-[#9EA5A8]">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-[#6C7378] absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Mercer"
                className="w-full py-2.5 pl-10 pr-4 text-xs bg-[#0A0C0E] border border-[rgba(237,231,220,.18)] text-[#EDE7DC] focus:border-[#E8913C] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block label-kicker text-[#9EA5A8]">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#6C7378] absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@example.com"
                className="w-full py-2.5 pl-10 pr-4 text-xs bg-[#0A0C0E] border border-[rgba(237,231,220,.18)] text-[#EDE7DC] focus:border-[#E8913C] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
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

          <div className="space-y-1">
            <label className="block label-kicker text-[#9EA5A8]">Target Role</label>
            <div className="relative">
              <Briefcase className="w-4 h-4 text-[#6C7378] absolute left-3.5 top-3" />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full py-2.5 pl-10 pr-4 text-xs bg-[#0A0C0E] border border-[rgba(237,231,220,.18)] text-[#EDE7DC] focus:border-[#E8913C] focus:outline-none"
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
            className="w-full label-btn-bone rounded-full py-3 flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <span className="w-4 h-4 rounded-full border border-[#0A0C0E] border-t-transparent animate-spin"></span>
            ) : (
              <>
                <span>Initialize Account</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        <div className="text-center text-xs text-[#9EA5A8] pt-4 border-t border-[rgba(237,231,220,.13)]">
          Already registered?{' '}
          <Link to="/login" className="text-[#E8913C] hover:underline underline-offset-4">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
