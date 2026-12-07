import React, { useState } from "react";
import { ArrowRight, Briefcase, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function AuthPage({ showToast }) {
  const { login, register, loginDemo } = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    target_role: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === "login") {
        await login(form.email, form.password);
        showToast("Welcome back to JobTrack AI!");
      } else {
        await register(form);
        showToast("Account created successfully!");
      }
    } catch (err) {
      showToast(err.message || "Authentication failed", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = async () => {
    setDemoLoading(true);
    try {
      await loginDemo();
      showToast("Signed in with Demo Account (sample data loaded)");
    } catch (err) {
      showToast(err.message || "Demo login failed", "error");
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070B14] relative overflow-hidden flex items-center justify-center p-4 sm:p-8">
      {/* Ambient 3D background glows */}
      <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-indigo-600/25 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-cyan-500/20 blur-[120px]" />

      <div className="relative z-10 w-full max-w-5xl grid lg:grid-cols-2 gap-8 items-center">
        {/* Left Hero */}
        <div className="space-y-6 px-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-300">
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
            AI-Powered Career Management System
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.12]">
            Organize Applications.{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-violet-300 to-cyan-300 bg-clip-text text-transparent">
              Accelerate Offers.
            </span>
          </h1>

          <p className="text-slate-400 text-base sm:text-lg leading-relaxed max-w-lg">
            Track every application, analyze PDF resumes for ATS compatibility, match with top roles,
            and practice interviews with real AI feedback — all in one command center.
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2 max-w-md">
            <div className="glass-card rounded-2xl p-4">
              <Briefcase className="h-5 w-5 text-cyan-400 mb-2" />
              <p className="text-sm font-semibold text-white">Pipeline & Reminders</p>
              <p className="text-xs text-slate-400 mt-0.5">Deadlines, interviews & follow-ups synced automatically.</p>
            </div>
            <div className="glass-card rounded-2xl p-4">
              <ShieldCheck className="h-5 w-5 text-indigo-400 mb-2" />
              <p className="text-sm font-semibold text-white">AI Career Suite</p>
              <p className="text-xs text-slate-400 mt-0.5">ATS scoring, mock interviews & tailored cover letters.</p>
            </div>
          </div>
        </div>

        {/* Right Auth Card */}
        <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-2xl">
          <div className="flex rounded-xl bg-white/[0.04] p-1 mb-6 border border-white/10">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${
                mode === "login"
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode("register")}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${
                mode === "register"
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    placeholder="Alex Rivera"
                    className="w-full rounded-xl bg-slate-900/80 border border-white/10 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Target Role (Optional)</label>
                  <input
                    type="text"
                    value={form.target_role}
                    onChange={(e) => setForm({ ...form, target_role: e.target.value })}
                    placeholder="Full Stack Engineer"
                    className="w-full rounded-xl bg-slate-900/80 border border-white/10 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-400 focus:outline-none"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full rounded-xl bg-slate-900/80 border border-white/10 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                className="w-full rounded-xl bg-slate-900/80 border border-white/10 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-400 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 hover:brightness-110 transition-all disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <span>{mode === "login" ? "Sign In to Dashboard" : "Create Free Account"}</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-xs text-slate-500 uppercase tracking-wider">or</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          <button
            type="button"
            onClick={handleDemo}
            disabled={demoLoading}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-500/10 py-2.5 text-sm font-semibold text-cyan-200 hover:bg-cyan-500/20 transition-all disabled:opacity-60"
          >
            {demoLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            <span>Try Demo Account (Sample Data)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
