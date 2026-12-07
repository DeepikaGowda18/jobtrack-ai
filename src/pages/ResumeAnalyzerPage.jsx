import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  Lightbulb,
  Loader2,
  Sparkles,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { api } from "../api";

export default function ResumeAnalyzerPage({ showToast }) {
  const [file, setFile] = useState(null);
  const [targetRole, setTargetRole] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [history, setHistory] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const loadHistory = async () => {
    try {
      const data = await api.listResumes();
      setHistory(data || []);
      if (data && data.length > 0 && !selected) {
        setSelected(data[0]);
      }
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!file) {
      showToast("Please select a PDF resume file first.", "error");
      return;
    }
    setAnalyzing(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("target_role", targetRole);
      fd.append("job_description", jobDescription);
      const res = await api.analyzeResume(fd);
      setHistory((prev) => [res, ...prev]);
      setSelected(res);
      setFile(null);
      showToast("Resume analyzed successfully!");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteResume(id);
      const updated = history.filter((h) => h.id !== id);
      setHistory(updated);
      if (selected?.id === id) setSelected(updated[0] || null);
      showToast("Analysis deleted");
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">AI Resume Analyzer</h2>
        <p className="text-sm text-slate-400 mt-1">
          Upload your PDF resume for ATS compatibility scoring, skill gap detection, and tailored improvements.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upload Form */}
        <form onSubmit={handleAnalyze} className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4 h-fit">
          <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-400/35 bg-indigo-500/[0.04] p-6 text-center cursor-pointer hover:border-cyan-400/60 hover:bg-indigo-500/10 transition-all">
            <UploadCloud className="h-9 w-9 text-cyan-300 mb-2" />
            <span className="text-sm font-semibold text-white">
              {file ? file.name : "Click to upload PDF resume"}
            </span>
            <span className="text-xs text-slate-400 mt-1">PDF up to 10 MB (text-based)</span>
            <input
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </label>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Target Role</label>
            <input
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g., Full Stack AI Engineer"
              className="w-full rounded-xl bg-slate-900/80 border border-white/10 px-3.5 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Target Job Description (Optional)
            </label>
            <textarea
              rows={4}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste a job description to compare exact ATS keywords..."
              className="w-full rounded-xl bg-slate-900/80 border border-white/10 px-3.5 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={analyzing}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 hover:brightness-110 disabled:opacity-60"
          >
            {analyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            <span>{analyzing ? "Analyzing Resume..." : "Run ATS & AI Analysis"}</span>
          </button>

          {/* Past Analyses */}
          <div className="pt-4 border-t border-white/10">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Recent Analyses
            </h4>
            {loadingHistory ? (
              <p className="text-xs text-slate-500">Loading...</p>
            ) : history.length === 0 ? (
              <p className="text-xs text-slate-500">No resumes analyzed yet.</p>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {history.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setSelected(item)}
                    className={`flex items-center justify-between rounded-xl px-3 py-2.5 cursor-pointer border transition-all ${
                      selected?.id === item.id
                        ? "bg-indigo-500/20 border-indigo-400/40"
                        : "bg-white/[0.02] border-white/5 hover:border-white/15"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="h-4 w-4 text-cyan-300 shrink-0" />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-white">{item.filename}</p>
                        <p className="text-[11px] text-slate-400">ATS: {item.ats_score}/100</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(item.id);
                      }}
                      className="rounded-lg p-1 text-slate-400 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </form>

        {/* Results Panel */}
        <div className="lg:col-span-7 glass-card rounded-2xl p-6">
          {!selected ? (
            <div className="flex flex-col items-center justify-center h-full min-h-[340px] text-center">
              <FileText className="h-12 w-12 text-slate-600 mb-3" />
              <h3 className="text-lg font-semibold text-white">No Analysis Selected</h3>
              <p className="text-sm text-slate-400 max-w-sm mt-1">
                Upload a PDF resume on the left to inspect your ATS compatibility score and missing skills.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                    {selected.target_role || "General Engineering"}
                  </span>
                  <h3 className="font-display text-xl font-bold text-white mt-0.5">{selected.filename}</h3>
                  <p className="text-xs text-slate-400 mt-1">{selected.summary}</p>
                </div>
                <div className="shrink-0 flex flex-col items-center justify-center h-24 w-24 rounded-2xl bg-gradient-to-br from-indigo-500/25 to-cyan-500/20 border border-indigo-400/30">
                  <span className="font-display text-3xl font-extrabold text-white">{selected.ats_score}</span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-cyan-200">ATS Score</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-emerald-500/[0.06] border border-emerald-500/20 p-4">
                  <div className="flex items-center gap-2 text-emerald-300 font-semibold text-sm mb-3">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Detected Skills ({selected.matched_skills?.length || 0})</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(selected.matched_skills || []).map((s) => (
                      <span
                        key={s}
                        className="rounded-lg bg-emerald-500/15 border border-emerald-400/25 px-2.5 py-1 text-xs font-medium text-emerald-200"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl bg-amber-500/[0.06] border border-amber-500/20 p-4">
                  <div className="flex items-center gap-2 text-amber-300 font-semibold text-sm mb-3">
                    <AlertTriangle className="h-4 w-4" />
                    <span>Missing / Gap Skills ({selected.missing_skills?.length || 0})</span>
                  </div>
                  {(selected.missing_skills || []).length === 0 ? (
                    <p className="text-xs text-slate-400">Great coverage! No major skill gaps detected.</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {selected.missing_skills.map((s) => (
                        <span
                          key={s}
                          className="rounded-lg bg-amber-500/15 border border-amber-400/25 px-2.5 py-1 text-xs font-medium text-amber-200"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4">
                <div className="flex items-center gap-2 text-indigo-300 font-semibold text-sm mb-3">
                  <Lightbulb className="h-4 w-4" />
                  <span>AI Improvement Suggestions</span>
                </div>
                <ul className="space-y-2">
                  {(selected.suggestions || []).map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-300">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-cyan-400 shrink-0" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
