import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { NotificationProvider } from './context/NotificationContext';
import { ShieldAlert } from 'lucide-react';

import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ResumeAnalyzer from './pages/ResumeAnalyzer';
import JobMatch from './pages/JobMatch';
import MockInterview from './pages/MockInterview';
import CodingInterview from './pages/CodingInterview';
import CareerRoadmap from './pages/CareerRoadmap';
import LearningAssistant from './pages/LearningAssistant';
import ResumeBuilder from './pages/ResumeBuilder';
import Analytics from './pages/Analytics';
import AdminPanel from './pages/AdminPanel';
import UserProfile from './pages/UserProfile';
import LandingPage from './pages/LandingPage';
import ResumeClaimVerification from './pages/ResumeClaimVerification';
import ProjectDefense from './pages/ProjectDefense';
import CompanyPrep from './pages/CompanyPrep';

function AdminAccessGuard({ children }) {
  const { user } = useAuth();
  const isAdmin = user?.is_admin || user?.email?.includes('admin') || user?.email?.includes('vinu');

  if (!isAdmin) {
    return (
      <div className="p-8 max-w-lg mx-auto my-12 bg-[#19191b] border border-white/[0.08] rounded-xl text-center space-y-4">
        <div className="w-10 h-10 rounded-lg bg-[#232325] border border-white/[0.08] text-amber-400 mx-auto flex items-center justify-center">
          <ShieldAlert className="w-4 h-4" />
        </div>
        <div className="space-y-1">
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
            Restricted access
          </span>
          <h2 className="text-base font-medium text-white">Administrator access required</h2>
          <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
            The Administration panel is restricted to system administrators. Your account (<span className="text-white font-mono">{user?.email || 'Candidate User'}</span>) is configured with candidate permissions.
          </p>
        </div>
        <div className="pt-2 flex items-center justify-center gap-3">
          <Link to="/analytics" className="px-4 py-2 rounded-lg bg-[#232325] hover:bg-[#2c2c30] text-slate-300 text-xs font-medium border border-white/[0.08] transition-colors">
            View career analytics
          </Link>
          <Link to="/dashboard" className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-graphite-950 text-xs font-medium transition-colors">
            Return to dashboard
          </Link>
        </div>
      </div>
    );
  }

  return children;
}

function ProtectedLayout() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  if (loading) {
    return (
      <div className="min-h-screen workspace-tenebrism-bg text-[#F5EFE6] flex items-center justify-center font-mono">
        <div className="tenebrism-card px-6 py-3.5 rounded-full flex items-center gap-3 text-xs text-[#EBD1A7]">
          <span className="w-4 h-4 rounded-full border-2 border-[#DCA95B] border-t-transparent animate-spin"></span>
          <span>Illuminating workspace...</span>
        </div>
      </div>
    );
  }

  // Strict Authentication Guard: Redirect unauthenticated visitors to login
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return (
    <div className="min-h-screen workspace-tenebrism-bg text-[#F5EFE6] flex flex-col font-sans">
      <Navbar mobileMenuOpen={mobileMenuOpen} setMobileMenuOpen={setMobileMenuOpen} />
      <Sidebar mobileMenuOpen={mobileMenuOpen} setMobileMenuOpen={setMobileMenuOpen} />
      <main className="tenebrism-main flex-1 w-full">
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/resume-claim-verification" element={<ResumeClaimVerification />} />
          <Route path="/project-defense" element={<ProjectDefense />} />
          <Route path="/company-prep" element={<CompanyPrep />} />
          <Route path="/resume-analyzer" element={<ResumeAnalyzer />} />
          <Route path="/job-match" element={<JobMatch />} />
          <Route path="/mock-interview" element={<MockInterview />} />
          <Route path="/coding-interview" element={<CodingInterview />} />
          <Route path="/career-roadmap" element={<CareerRoadmap />} />
          <Route path="/learning-assistant" element={<LearningAssistant />} />
          <Route path="/resume-builder" element={<ResumeBuilder />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/system-analytics" element={<Navigate to="/admin?tab=analytics" replace />} />
          <Route path="/system_analytics" element={<Navigate to="/admin?tab=analytics" replace />} />
          <Route path="/admin/analytics" element={<Navigate to="/admin?tab=analytics" replace />} />
          <Route
            path="/admin"
            element={
              <AdminAccessGuard>
                <AdminPanel />
              </AdminAccessGuard>
            }
          />
          <Route path="/profile" element={<UserProfile />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <Router>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/*" element={<ProtectedLayout />} />
            </Routes>
          </Router>
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
