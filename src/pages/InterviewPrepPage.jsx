import React, { useEffect, useState } from "react";
import { Award, CheckCircle2, Loader2, MessageSquareCode, Send, Sparkles, Trash2 } from "lucide-react";
import { api } from "../api";

export default function InterviewPrepPage({ showToast }) {
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [form, setForm] = useState({
    job_role: "Full Stack Engineer",
    company_name: "",
    difficulty: "Intermediate",
    question_count: 5,
  });
  const [generating, setGenerating] = useState(false);
  const [answers, setAnswers] = useState({});
  const [evaluatingId, setEvaluatingId] = useState(null);

  useEffect(() => {
    api
      .listInterviews()
      .then((data) => {
        setSessions(data || []);
        if (data?.length > 0) setActiveSession(data[0]);
      })
      .catch((err) => showToast(err.message, "error"));
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setGenerating(true);
    try {
      const session = await api.generateInterview(form);
      setSessions((prev) => [session, ...prev]);
      setActiveSession(session);
      showToast("Generated tailored interview questions!");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setGenerating(false);
    }
  };

  const handleEvaluate = async (questionId) => {
    const answerText = (answers[questionId] || "").trim();
    if (!answerText) {
      showToast("Please write your answer before submitting for feedback.", "error");
      return;
    }
    setEvaluatingId(questionId);
    try {
      const res = await api.evaluateInterview({
        session_id: activeSession.id,
        question_id: questionId,
        user_answer: answerText,
      });
      setActiveSession(res.session);
      setSessions((prev) => prev.map((s) => (s.id === res.session.id ? res.session : s)));
      showToast(`Answer evaluated! Score: ${res.evaluation.score}/100`);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setEvaluatingId(null);
    }
  };

  const handleDeleteSession = async (id) => {
    try {
      await api.deleteInterview(id);
      const next = sessions.filter((s) => s.id !== id);
      setSessions(next);
      if (activeSession?.id === id) setActiveSession(next[0] || null);
      showToast("Interview session deleted");
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">AI Interview Preparation</h2>
        <p className="text-sm text-slate-400 mt-1">
          Generate role-specific technical and behavioral questions, practice answers, and get instant AI coaching.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Generator + Sessions */}
        <div className="lg:col-span-4 space-y-4">
          <form onSubmit={handleGenerate} className="glass-card rounded-2xl p-5 space-y-3.5">
            <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-cyan-300" />
              New Practice Session
            </h3>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Target Role *</label>
              <input
                required
                value={form.job_role}
                onChange={(e) => setForm({ ...form, job_role: e.target.value })}
                className="w-full rounded-xl bg-slate-900 border border-white/10 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Company (Optional)</label>
              <input
                value={form.company_name}
                onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                placeholder="e.g., Stripe, Vercel"
                className="w-full rounded-xl bg-slate-900 border border-white/10 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Difficulty</label>
                <select
                  value={form.difficulty}
                  onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                  className="w-full rounded-xl bg-slate-900 border border-white/10 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                >
                  <option value="Entry">Entry</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Senior">Senior</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Questions</label>
                <select
                  value={form.question_count}
                  onChange={(e) => setForm({ ...form, question_count: Number(e.target.value) })}
                  className="w-full rounded-xl bg-slate-900 border border-white/10 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                >
                  <option value={3}>3</option>
                  <option value={5}>5</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              disabled={generating}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 py-2.5 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60"
            >
              {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageSquareCode className="h-4 w-4" />}
              <span>{generating ? "Generating..." : "Generate Questions"}</span>
            </button>
          </form>

          <div className="glass-card rounded-2xl p-4 space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Saved Sessions</h4>
            {sessions.length === 0 ? (
              <p className="text-xs text-slate-500">No sessions yet.</p>
            ) : (
              sessions.map((s) => (
                <div
                  key={s.id}
                  onClick={() => setActiveSession(s)}
                  className={`flex items-center justify-between rounded-xl px-3 py-2.5 cursor-pointer border transition-all ${
                    activeSession?.id === s.id
                      ? "bg-indigo-500/20 border-indigo-400/40"
                      : "bg-white/[0.02] border-white/5 hover:border-white/15"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-white">{s.job_role}</p>
                    <p className="text-[11px] text-slate-400">
                      {s.company_name || "General"} • {s.difficulty}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteSession(s.id);
                    }}
                    className="p-1 text-slate-400 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Questions Workspace */}
        <div className="lg:col-span-8 space-y-4">
          {!activeSession ? (
            <div className="glass-card rounded-2xl p-12 text-center">
              <MessageSquareCode className="h-12 w-12 text-slate-600 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-white">Start a Mock Interview</h3>
              <p className="text-sm text-slate-400 mt-1">
                Generate role-specific questions on the left and practice your answers with AI feedback.
              </p>
            </div>
          ) : (
            (activeSession.questions || []).map((q, idx) => (
              <div key={q.id} className="glass-card rounded-2xl p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-block rounded-full bg-indigo-500/20 border border-indigo-400/30 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-200 mb-2">
                      Q{idx + 1} • {q.category}
                    </span>
                    <h4 className="font-display text-base font-bold text-white">{q.question}</h4>
                    {q.hint && <p className="text-xs text-slate-400 mt-1">Hint: {q.hint}</p>}
                  </div>
                  {q.score !== null && q.score !== undefined && (
                    <div className="shrink-0 flex items-center gap-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 px-3 py-1.5 text-emerald-200 font-bold text-sm">
                      <Award className="h-4 w-4" />
                      <span>{q.score}/100</span>
                    </div>
                  )}
                </div>

                <textarea
                  rows={3}
                  value={answers[q.id] ?? q.user_answer ?? ""}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                  placeholder="Write your practice answer here (use STAR method + metrics)..."
                  className="w-full rounded-xl bg-slate-900/80 border border-white/10 px-3.5 py-2.5 text-sm text-white focus:border-indigo-400 focus:outline-none"
                />

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={evaluatingId === q.id}
                    onClick={() => handleEvaluate(q.id)}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
                  >
                    {evaluatingId === q.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                    <span>Evaluate Answer</span>
                  </button>
                </div>

                {q.ai_feedback && (
                  <div className="rounded-xl bg-white/[0.03] border border-cyan-400/20 p-4 space-y-2.5 text-xs">
                    <div className="flex items-center gap-2 font-semibold text-cyan-300">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>AI Coach Feedback</span>
                    </div>
                    <p className="text-slate-200 leading-relaxed">{q.ai_feedback}</p>
                    {q.improved_answer && (
                      <div className="rounded-lg bg-slate-900/80 p-3 border border-white/5">
                        <p className="font-semibold text-indigo-300 mb-1">Suggested Improved Answer:</p>
                        <p className="text-slate-300 leading-relaxed">{q.improved_answer}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
