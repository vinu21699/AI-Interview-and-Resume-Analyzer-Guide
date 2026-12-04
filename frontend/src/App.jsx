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
      <div className="p-8 max-w-lg mx-auto my-12 soft-card text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-[#EFEDF4] text-[#292524] mx-auto flex items-center justify-center">
          <ShieldAlert className="w-5 h-5" />
        </div>
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-[#78716C]">
            Gentle notice
          </span>
          <h2 className="text-2xl font-medium text-[#292524]">Administrator space</h2>
          <p className="text-xs text-[#78716C] max-w-sm mx-auto leading-relaxed">
            The Administration view belongs to system administrators. Your account (<span className="text-[#292524] font-medium">{user?.email || 'Candidate User'}</span>) has candidate studio access.
          </p>
        </div>
        <div className="pt-2 flex items-center justify-center gap-3">
          <Link to="/analytics" className="soft-pill-white px-5 py-2.5 text-xs">
            Career analytics
          </Link>
          <Link to="/dashboard" className="soft-pill-coral px-5 py-2.5 text-xs">
            Return to studio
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
      <div className="min-h-screen workspace-softly-bg flex items-center justify-center font-sans">
        <div className="softly-grain-overlay" aria-hidden="true" />
        <div className="soft-card px-6 py-3.5 rounded-full flex items-center gap-3 text-xs text-[#292524]">
          <span className="w-3.5 h-3.5 rounded-full border-2 border-[#FFB7B2] border-t-transparent animate-spin"></span>
          <span>Preparing your living room...</span>
        </div>
      </div>
    );
  }

  // Strict Authentication Guard: Redirect unauthenticated visitors to login
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return (
    <div className="min-h-screen workspace-softly-bg flex flex-col font-sans relative">
      <div className="softly-grain-overlay" aria-hidden="true" />
      <Navbar mobileMenuOpen={mobileMenuOpen} setMobileMenuOpen={setMobileMenuOpen} />
      <Sidebar mobileMenuOpen={mobileMenuOpen} setMobileMenuOpen={setMobileMenuOpen} />
      <main className="flex-1 w-full px-4 sm:px-6 relative z-10">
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
