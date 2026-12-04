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
    <div className="min-h-screen nb-dot-yellow flex items-center justify-center p-6 relative">
      <Link
        to="/"
        className="nb-btn-white absolute top-6 left-6 inline-flex items-center gap-1.5 text-xs px-4 py-2"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back Home</span>
      </Link>

      <div className="nb-card-lg max-w-sm w-full p-8 space-y-5 bg-white">
        <div className="space-y-1.5 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#b7c6c2] border-2 border-black text-black mx-auto flex items-center justify-center mb-3 shadow-[4px_4px_0px_0px_#000]">
            <UserPlus className="w-5 h-5" />
          </div>
          <h2 className="font-display text-3xl font-extrabold tracking-tighter text-black">
            Create Account
          </h2>
          <p className="text-xs font-medium text-black/75">
            Initialize your technical placement workspace
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-[#ffe17c] border-2 border-black text-xs font-bold text-black text-center shadow-[3px_3px_0px_0px_#000]">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-1">
            <label className="block text-xs font-bold text-black">Full name</label>
            <div className="relative">
              <User className="w-4 h-4 text-black absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Mercer"
                className="w-full py-2.5 pl-10 pr-4 text-xs bg-white border-2 border-black rounded-xl text-black font-medium focus:outline-none shadow-[3px_3px_0px_0px_#000]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-black">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-black absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@example.com"
                className="w-full py-2.5 pl-10 pr-4 text-xs bg-white border-2 border-black rounded-xl text-black font-medium focus:outline-none shadow-[3px_3px_0px_0px_#000]"
              />
            </div>
          </div>

          <div className="space-y-1">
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

          <div className="space-y-1">
            <label className="block text-xs font-bold text-black">Target role</label>
            <div className="relative">
              <Briefcase className="w-4 h-4 text-black absolute left-3.5 top-3" />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full py-2.5 pl-10 pr-4 text-xs bg-white border-2 border-black rounded-xl text-black font-bold focus:outline-none shadow-[3px_3px_0px_0px_#000]"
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
            className="w-full nb-btn-black-sm py-3 text-xs sm:text-sm flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
            ) : (
              <>
                <span>Create Account</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="text-center text-xs font-medium text-black/75 pt-2 border-t-2 border-black/15">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-black underline decoration-2 underline-offset-2">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
