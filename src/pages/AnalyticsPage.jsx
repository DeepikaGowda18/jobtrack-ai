import React, { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Award, BarChart3, Loader2, Target, TrendingUp } from "lucide-react";
import { api } from "../api";

export default function AnalyticsPage({ showToast }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getAnalytics()
      .then(setData)
      .catch((err) => showToast(err.message, "error"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
      </div>
    );
  }

  const kpis = data?.kpis || {};
  const metrics = [
    {
      label: "Application Success Rate",
      value: `${kpis.success_rate ?? 0}%`,
      sub: "Offers / Submitted Applications",
      icon: Award,
      color: "text-emerald-300",
    },
    {
      label: "Interview Conversion Rate",
      value: `${kpis.interview_conversion_rate ?? 0}%`,
      sub: "Shortlisted + Interviews + Offers",
      icon: TrendingUp,
      color: "text-cyan-300",
    },
    {
      label: "Avg. Job Match Score",
      value: `${kpis.avg_match_score ?? 0}%`,
      sub: "Across tracked opportunities",
      icon: Target,
      color: "text-indigo-300",
    },
    {
      label: "Latest Resume ATS Score",
      value: kpis.latest_ats_score !== null && kpis.latest_ats_score !== undefined ? `${kpis.latest_ats_score}/100` : "N/A",
      sub: "From AI Resume Analyzer",
      icon: BarChart3,
      color: "text-violet-300",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">Career Analytics</h2>
        <p className="text-sm text-slate-400 mt-1">
          Measure conversion funnels, weekly momentum, and job search performance.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <div key={m.label} className="glass-card card-3d rounded-2xl p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-slate-400">{m.label}</span>
                <Icon className={`h-5 w-5 ${m.color}`} />
              </div>
              <p className="font-display text-3xl font-extrabold text-white">{m.value}</p>
              <p className="text-xs text-slate-400 mt-1">{m.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-5">
          <h3 className="font-display text-lg font-bold text-white mb-1">Career Conversion Funnel</h3>
          <p className="text-xs text-slate-400 mb-4">Progression from submission to final offers</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.funnel || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="stage" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "rgba(255,255,255,0.12)",
                    borderRadius: "12px",
                  }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {(data?.funnel || []).map((_, idx) => (
                    <Cell
                      key={idx}
                      fill={["#6366f1", "#8b5cf6", "#22d3ee", "#10b981"][idx % 4]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <h3 className="font-display text-lg font-bold text-white mb-1">Weekly Momentum</h3>
          <p className="text-xs text-slate-400 mb-4">Applications vs. interview progressions over 6 weeks</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.weekly_activity || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="week" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "rgba(255,255,255,0.12)",
                    borderRadius: "12px",
                  }}
                />
                <Line type="monotone" dataKey="applications" name="Applications" stroke="#818cf8" strokeWidth={3} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="interviews" name="Progressed" stroke="#22d3ee" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
