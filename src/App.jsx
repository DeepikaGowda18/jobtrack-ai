import React, { useState } from "react";
import { Loader2, Menu, Sparkles } from "lucide-react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Sidebar from "./components/Sidebar";
import Toast from "./components/Toast";
import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";
import ApplicationsPage from "./pages/ApplicationsPage";
import ResumeAnalyzerPage from "./pages/ResumeAnalyzerPage";
import RecommendationsPage from "./pages/RecommendationsPage";
import InterviewPrepPage from "./pages/InterviewPrepPage";
import RemindersPage from "./pages/RemindersPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import AssistantPage from "./pages/AssistantPage";
import ProfilePage from "./pages/ProfilePage";

function MainShell() {
  const { user, loading, logout, aiStatus } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070B14] flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
        <p className="text-sm text-slate-400">Loading JobTrack AI...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <AuthPage showToast={showToast} />
        <Toast toast={toast} onClose={() => setToast(null)} />
      </>
    );
  }

  const renderPage = () => {
    switch (activeTab) {
      case "dashboard":
        return <DashboardPage onNavigate={setActiveTab} />;
      case "applications":
        return <ApplicationsPage showToast={showToast} />;
      case "resume":
        return <ResumeAnalyzerPage showToast={showToast} />;
      case "recommendations":
        return <RecommendationsPage showToast={showToast} />;
      case "interview":
        return <InterviewPrepPage showToast={showToast} />;
      case "reminders":
        return <RemindersPage showToast={showToast} />;
      case "analytics":
        return <AnalyticsPage showToast={showToast} />;
      case "assistant":
        return <AssistantPage showToast={showToast} />;
      case "profile":
        return <ProfilePage showToast={showToast} />;
      default:
        return <DashboardPage onNavigate={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 flex relative overflow-x-hidden">
      {/* Ambient background */}
      <div className="pointer-events-none fixed top-0 right-0 h-[420px] w-[420px] rounded-full bg-indigo-600/10 blur-[140px]" />
      <div className="pointer-events-none fixed bottom-0 left-64 h-[360px] w-[360px] rounded-full bg-cyan-500/10 blur-[140px]" />

      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onLogout={logout}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        aiStatus={aiStatus}
      />

      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* Mobile Header */}
        <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#0B1120]/90 backdrop-blur-xl px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-400">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <span className="font-display font-bold text-white">JobTrack AI</span>
          </div>
          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 text-slate-300 hover:bg-white/10"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {renderPage()}
        </main>
      </div>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainShell />
    </AuthProvider>
  );
}
