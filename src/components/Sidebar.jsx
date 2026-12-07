import React from "react";
import {
  BarChart3,
  Bell,
  Bot,
  Briefcase,
  Compass,
  FileSearch,
  LayoutDashboard,
  LogOut,
  MessageSquareCode,
  Sparkles,
  UserCircle,
  X,
} from "lucide-react";

export const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "applications", label: "Applications", icon: Briefcase },
  { id: "resume", label: "AI Resume Analyzer", icon: FileSearch },
  { id: "recommendations", label: "Job Matches", icon: Compass },
  { id: "interview", label: "Interview Prep", icon: MessageSquareCode },
  { id: "reminders", label: "Smart Reminders", icon: Bell },
  { id: "analytics", label: "Career Analytics", icon: BarChart3 },
  { id: "assistant", label: "AI Career Assistant", icon: Bot },
  { id: "profile", label: "Profile & Skills", icon: UserCircle },
];

export default function Sidebar({ activeTab, setActiveTab, user, onLogout, mobileOpen, setMobileOpen, aiStatus }) {
  const content = (
    <div className="flex h-full flex-col justify-between bg-[#0B1120]/95 backdrop-blur-2xl border-r border-white/10 p-4">
      <div>
        <div className="flex items-center justify-between px-2 py-3 mb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 shadow-lg shadow-indigo-500/30">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold tracking-tight text-white">JobTrack AI</h1>
              <p className="text-[11px] font-medium text-cyan-300/80">Career OS</p>
            </div>
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  active
                    ? "bg-gradient-to-r from-indigo-500/25 to-cyan-500/15 text-white border border-indigo-400/30 shadow-md shadow-indigo-950/50"
                    : "text-slate-400 hover:text-slate-100 hover:bg-white/[0.05] border border-transparent"
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? "text-cyan-300" : "text-slate-400"}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 pt-4 border-t border-white/10">
        {aiStatus && (
          <div className="rounded-xl bg-white/[0.03] border border-white/10 px-3 py-2 text-xs">
            <div className="flex items-center gap-2 text-slate-300 font-medium">
              <span
                className={`h-2 w-2 rounded-full ${
                  aiStatus.llm_configured ? "bg-emerald-400 shadow-[0_0_8px_#34d399]" : "bg-amber-400"
                }`}
              />
              <span>{aiStatus.llm_configured ? `LLM Active (${aiStatus.provider})` : "Local NLP Engine"}</span>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.04] border border-white/10 px-3 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{user?.full_name}</p>
            <p className="truncate text-xs text-slate-400">{user?.target_role || user?.email}</p>
          </div>
          <button
            onClick={onLogout}
            title="Sign out"
            className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300 transition-colors"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-68 shrink-0 h-screen sticky top-0">{content}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="relative w-72 max-w-[85vw] h-full z-10">{content}</div>
        </div>
      )}
    </>
  );
}
