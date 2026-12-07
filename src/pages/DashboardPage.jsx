import React, { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  Bell,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  FileSearch,
  Sparkles,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { api } from "../api";

export default function DashboardPage({ onNavigate }) {
  const [analytics, setAnalytics] = useState(null);
  const [recentApps, setRecentApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.getAnalytics(), api.listApplications()])
      .then(([ana, apps]) => {
        setAnalytics(ana);
        setRecentApps((apps || []).slice(0, 5));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 animate-pulse">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-32 rounded-2xl bg-white/[0.04] border border-white/10" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-rose-200">
        Failed to load dashboard: {error}
      </div>
    );
  }

  const kpis = analytics?.kpis || {};
  const cards = [
    {
      label: "Total Applications",
      value: kpis.total_applications ?? 0,
      icon: Briefcase,
      accent: "from-indigo-500/20 to-blue-500/5 text-indigo-300",
    },
    {
      label: "Applied",
      value: kpis.applied ?? 0,
      icon: TrendingUp,
      accent: "from-cyan-500/20 to-sky-500/5 text-cyan-300",
    },
    {
      label: "Shortlisted / Active",
      value: kpis.shortlisted ?? 0,
      icon: CheckCircle2,
      accent: "from-violet-500/20 to-purple-500/5 text-violet-300",
    },
    {
      label: "Rejected",
      value: kpis.rejected ?? 0,
      icon: XCircle,
      accent: "from-rose-500/20 to-pink-500/5 text-rose-300",
    },
    {
      label: "Upcoming Interviews",
      value: kpis.upcoming_interviews ?? 0,
      icon: CalendarClock,
      accent: "from-amber-500/20 to-orange-500/5 text-amber-300",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">Smart Dashboard</h2>
          <p className="text-sm text-slate-400 mt-1">
            Real-time overview of your job search pipeline, interviews, and AI insights.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onNavigate("applications")}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 transition-all"
          >
            <Briefcase className="h-4 w-4" />
            <span>Add Application</span>
          </button>
          <button
            onClick={() => onNavigate("resume")}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/10 transition-all"
          >
            <FileSearch className="h-4 w-4 text-cyan-300" />
            <span>Analyze Resume</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="glass-card card-3d rounded-2xl p-5 relative overflow-hidden">
              <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${c.accent} mb-3`}>
                <Icon className="h-5 w-5" />
              </div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">{c.label}</p>
              <p className="mt-1 font-display text-3xl font-extrabold text-white">{c.value}</p>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-lg font-bold text-white">Weekly Application Activity</h3>
              <p className="text-xs text-slate-400">Applications submitted vs. interview progressions</p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              {kpis.interview_conversion_rate ?? 0}% Interview Rate
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics?.weekly_activity || []}>
                <defs>
                  <linearGradient id="colorApps" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorInt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="week" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "rgba(255,255,255,0.12)",
                    borderRadius: "12px",
                    color: "#f8fafc",
                  }}
                />
                <Area type="monotone" dataKey="applications" name="Applications" stroke="#818cf8" fillOpacity={1} fill="url(#colorApps)" strokeWidth={2.5} />
                <Area type="monotone" dataKey="interviews" name="Progressed" stroke="#22d3ee" fillOpacity={1} fill="url(#colorInt)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-lg font-bold text-white">Pipeline Distribution</h3>
            <p className="text-xs text-slate-400">Breakdown by current status</p>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics?.status_breakdown || []}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={76}
                  paddingAngle={4}
                >
                  {(analytics?.status_breakdown || []).map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "rgba(255,255,255,0.12)",
                    borderRadius: "12px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-2 justify-center">
            {(analytics?.status_breakdown || []).map((s) => (
              <span key={s.name} className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                {s.name}: {s.value}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Applications + Upcoming Reminders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-bold text-white">Recent Applications</h3>
            <button
              onClick={() => onNavigate("applications")}
              className="text-xs font-semibold text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1"
            >
              View All <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          {recentApps.length === 0 ? (
            <p className="text-sm text-slate-400 py-6 text-center">
              No applications yet. Click &ldquo;Add Application&rdquo; to start tracking.
            </p>
          ) : (
            <div className="space-y-2.5">
              {recentApps.map((app) => (
                <div
                  key={app.id}
                  className="flex items-center justify-between rounded-xl bg-white/[0.03] border border-white/5 px-4 py-3 hover:border-white/15 transition-colors"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">{app.job_role}</p>
                    <p className="text-xs text-slate-400">
                      {app.company_name} • {app.application_date}
                    </p>
                  </div>
                  <span className="rounded-full bg-indigo-500/15 border border-indigo-400/25 px-3 py-1 text-xs font-semibold text-indigo-200">
                    {app.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-bold text-white">Upcoming Reminders</h3>
            <button
              onClick={() => onNavigate("reminders")}
              className="text-xs font-semibold text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1"
            >
              Manage <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          {(analytics?.upcoming_reminders || []).length === 0 ? (
            <p className="text-sm text-slate-400 py-6 text-center">
              No pending reminders. Add follow-up or interview dates to stay on track.
            </p>
          ) : (
            <div className="space-y-2.5">
              {analytics.upcoming_reminders.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-xl bg-white/[0.03] border border-white/5 px-4 py-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Bell className="h-4 w-4 text-amber-300 shrink-0" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">{r.title}</p>
                      <p className="text-xs text-slate-400">
                        {new Date(r.due_date).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <span className="ml-2 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300 capitalize">
                    {r.reminder_type.replace("_", " ")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
