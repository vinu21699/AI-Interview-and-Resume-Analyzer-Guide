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
      <div className="p-8 max-w-lg mx-auto my-12 nb-card-lg text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-[#ffe17c] border-2 border-black text-black mx-auto flex items-center justify-center shadow-[4px_4px_0px_0px_#000]">
          <ShieldAlert className="w-5 h-5" />
        </div>
        <div className="space-y-1.5">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-[#b7c6c2] border-2 border-black text-black">
            Restricted access
          </span>
          <h2 className="font-display text-2xl font-extrabold text-black pt-1">Administrator access required</h2>
          <p className="text-xs font-medium text-black/80 max-w-sm mx-auto leading-relaxed">
            The Administration panel is restricted to system administrators. Your account (<span className="font-mono font-bold text-black">{user?.email || 'Candidate User'}</span>) is configured with candidate permissions.
          </p>
        </div>
        <div className="pt-2 flex items-center justify-center gap-3">
          <Link to="/analytics" className="nb-btn-white px-4 py-2 text-xs">
            View career analytics
          </Link>
          <Link to="/dashboard" className="nb-btn-black-sm px-4 py-2 text-xs">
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
      <div className="min-h-screen workspace-neobrutal-bg text-black flex items-center justify-center font-mono">
        <div className="nb-card px-6 py-3.5 rounded-xl flex items-center gap-3 text-xs font-bold text-black">
          <span className="w-4 h-4 rounded-full border-2 border-black border-t-transparent animate-spin"></span>
          <span>Loading workspace...</span>
        </div>
      </div>
    );
  }

  // Strict Authentication Guard: Redirect unauthenticated visitors to login
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return (
    <div className="min-h-screen workspace-neobrutal-bg text-black flex flex-col font-sans">
      <Navbar mobileMenuOpen={mobileMenuOpen} setMobileMenuOpen={setMobileMenuOpen} />
      <Sidebar mobileMenuOpen={mobileMenuOpen} setMobileMenuOpen={setMobileMenuOpen} />
      <main className="flex-1 w-full px-4 sm:px-6">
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
