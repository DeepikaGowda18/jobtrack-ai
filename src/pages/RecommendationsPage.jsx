import React, { useEffect, useState } from "react";
import { BookmarkPlus, Check, Compass, Loader2, Sparkles, Target } from "lucide-react";
import { api } from "../api";

export default function RecommendationsPage({ showToast }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [customForm, setCustomForm] = useState({ job_title: "", company_name: "", job_description: "" });
  const [customResult, setCustomResult] = useState(null);
  const [matchingCustom, setMatchingCustom] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.getRecommendations();
      setData(res);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSaveJob = async (job) => {
    setSavingId(job.id);
    try {
      await api.createApplication({
        company_name: job.company_name,
        job_role: job.job_role,
        location: job.location,
        work_mode: job.work_mode,
        salary_details: job.salary_details,
        job_description: job.job_description,
        status: "Saved",
        match_score: job.match_score,
        notes: `AI Match: ${job.match_score}%. Skill gaps: ${(job.skill_gaps || []).join(", ") || "None"}`,
      });
      setData((prev) => ({
        ...prev,
        recommendations: prev.recommendations.map((r) =>
          r.id === job.id ? { ...r, already_saved: true } : r
        ),
      }));
      showToast(`Saved ${job.job_role} at ${job.company_name} to Applications!`);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSavingId(null);
    }
  };

  const handleCustomMatch = async (e) => {
    e.preventDefault();
    setMatchingCustom(true);
    try {
      const res = await api.matchCustomJob(customForm);
      setCustomResult(res);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setMatchingCustom(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">AI Job Recommendations</h2>
        <p className="text-sm text-slate-400 mt-1">
          Opportunities ranked by your profile skills &amp; latest analyzed resume, with skill gap breakdowns.
        </p>
      </div>

      {/* Custom JD Matcher */}
      <form onSubmit={handleCustomMatch} className="glass-card rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 text-cyan-300 font-semibold text-sm">
          <Target className="h-4 w-4" />
          <span>Match Any Job Description Against Your Resume &amp; Skills</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            required
            value={customForm.job_title}
            onChange={(e) => setCustomForm({ ...customForm, job_title: e.target.value })}
            placeholder="Job Title (e.g., Backend Python Engineer)"
            className="rounded-xl bg-slate-900/80 border border-white/10 px-3.5 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
          />
          <input
            value={customForm.company_name}
            onChange={(e) => setCustomForm({ ...customForm, company_name: e.target.value })}
            placeholder="Company Name (Optional)"
            className="rounded-xl bg-slate-900/80 border border-white/10 px-3.5 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
          />
        </div>
        <textarea
          required
          rows={3}
          value={customForm.job_description}
          onChange={(e) => setCustomForm({ ...customForm, job_description: e.target.value })}
          placeholder="Paste the job description here..."
          className="w-full rounded-xl bg-slate-900/80 border border-white/10 px-3.5 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
        />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="submit"
            disabled={matchingCustom}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
          >
            {matchingCustom ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            <span>Calculate Match Score</span>
          </button>

          {customResult && (
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="rounded-full bg-cyan-500/20 border border-cyan-400/30 px-3 py-1 font-bold text-cyan-200">
                Match: {customResult.match_score}%
              </span>
              <span className="text-xs text-emerald-300">
                Matched: {customResult.matched_skills.join(", ") || "None"}
              </span>
              <span className="text-xs text-amber-300">
                Gaps: {customResult.skill_gaps.join(", ") || "None"}
              </span>
            </div>
          )}
        </div>
      </form>

      {/* Recommended Roles */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {(data?.recommendations || []).map((job) => (
            <div key={job.id} className="glass-card card-3d rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-white">{job.job_role}</h3>
                    <p className="text-sm font-medium text-cyan-300">{job.company_name}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {job.location} • {job.work_mode} • {job.salary_details}
                    </p>
                  </div>
                  <div className="shrink-0 flex flex-col items-center justify-center h-14 w-14 rounded-2xl bg-gradient-to-br from-indigo-500/25 to-cyan-500/20 border border-cyan-400/30">
                    <span className="font-display text-base font-extrabold text-white">{job.match_score}%</span>
                    <span className="text-[9px] uppercase text-cyan-200">Match</span>
                  </div>
                </div>

                <p className="text-xs text-slate-300 mt-3 leading-relaxed">{job.job_description}</p>

                <div className="mt-4 space-y-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300 mb-1">
                      Matched Skills
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {job.matched_skills.length === 0 ? (
                        <span className="text-xs text-slate-500">Add skills in Profile to improve match</span>
                      ) : (
                        job.matched_skills.map((s) => (
                          <span key={s} className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] text-emerald-200">
                            {s}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                  {job.skill_gaps.length > 0 && (
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-300 mb-1">
                        Skill Gaps
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {job.skill_gaps.map((s) => (
                          <span key={s} className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] text-amber-200">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                disabled={job.already_saved || savingId === job.id}
                onClick={() => handleSaveJob(job)}
                className={`w-full inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition-all ${
                  job.already_saved
                    ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 cursor-default"
                    : "bg-white/[0.06] hover:bg-indigo-600 text-white border border-white/10"
                }`}
              >
                {savingId === job.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : job.already_saved ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <BookmarkPlus className="h-4 w-4" />
                )}
                <span>{job.already_saved ? "Saved to Applications" : "Save to Applications"}</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
