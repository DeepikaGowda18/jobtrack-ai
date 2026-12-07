import React, { useState } from "react";
import { GraduationCap, Loader2, Plus, Save, Trash2, UserCircle, X } from "lucide-react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

export default function ProfilePage({ showToast }) {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    full_name: user?.full_name || "",
    headline: user?.headline || "",
    target_role: user?.target_role || "",
    location: user?.location || "",
    experience_years: user?.experience_years || 0,
    bio: user?.bio || "",
    skills: user?.skills || [],
    education: user?.education || [],
  });
  const [newSkill, setNewSkill] = useState("");
  const [eduDraft, setEduDraft] = useState({
    institution: "",
    degree: "",
    field: "",
    start_year: "",
    end_year: "",
    gpa: "",
  });
  const [saving, setSaving] = useState(false);

  const addSkill = () => {
    const s = newSkill.trim();
    if (!s || form.skills.includes(s)) return;
    setForm({ ...form, skills: [...form.skills, s] });
    setNewSkill("");
  };

  const removeSkill = (s) => {
    setForm({ ...form, skills: form.skills.filter((item) => item !== s) });
  };

  const addEducation = () => {
    if (!eduDraft.institution.trim() || !eduDraft.degree.trim()) {
      showToast("Institution and Degree are required.", "error");
      return;
    }
    setForm({ ...form, education: [...form.education, eduDraft] });
    setEduDraft({ institution: "", degree: "", field: "", start_year: "", end_year: "", gpa: "" });
  };

  const removeEducation = (idx) => {
    setForm({ ...form, education: form.education.filter((_, i) => i !== idx) });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api.updateProfile(form);
      setUser(updated);
      showToast("Profile, skills, and education saved!");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">Profile, Skills &amp; Education</h2>
          <p className="text-sm text-slate-400 mt-1">
            Powers your AI job recommendations, resume gap analysis, and career assistant.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 hover:brightness-110 disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>Save Profile</span>
        </button>
      </div>

      {/* Basic Info */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 text-indigo-300 font-semibold text-sm">
          <UserCircle className="h-4 w-4" />
          <span>Personal Information</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-300 mb-1">Full Name</label>
            <input
              required
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="w-full rounded-xl bg-slate-900 border border-white/10 px-3.5 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">Target Role</label>
            <input
              value={form.target_role}
              onChange={(e) => setForm({ ...form, target_role: e.target.value })}
              placeholder="e.g., Full Stack AI Engineer"
              className="w-full rounded-xl bg-slate-900 border border-white/10 px-3.5 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">Headline</label>
            <input
              value={form.headline}
              onChange={(e) => setForm({ ...form, headline: e.target.value })}
              placeholder="React & Python Developer"
              className="w-full rounded-xl bg-slate-900 border border-white/10 px-3.5 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-300 mb-1">Location</label>
              <input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full rounded-xl bg-slate-900 border border-white/10 px-3.5 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Years Exp.</label>
              <input
                type="number"
                min={0}
                max={50}
                value={form.experience_years}
                onChange={(e) => setForm({ ...form, experience_years: Number(e.target.value) })}
                className="w-full rounded-xl bg-slate-900 border border-white/10 px-3.5 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
              />
            </div>
          </div>
        </div>
        <div>
          <label className="block text-xs text-slate-300 mb-1">Bio / Career Summary</label>
          <textarea
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="w-full rounded-xl bg-slate-900 border border-white/10 px-3.5 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Skills */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-base font-bold text-white">Skills</h3>
        <div className="flex gap-2">
          <input
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addSkill();
              }
            }}
            placeholder="Add a skill (e.g., React, FastAPI, PostgreSQL)..."
            className="flex-1 rounded-xl bg-slate-900 border border-white/10 px-3.5 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={addSkill}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            <Plus className="h-4 w-4" /> Add
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {form.skills.map((s) => (
            <span
              key={s}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500/15 border border-indigo-400/30 px-3 py-1.5 text-xs font-semibold text-indigo-200"
            >
              {s}
              <button type="button" onClick={() => removeSkill(s)} className="hover:text-rose-300">
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Education */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 text-cyan-300 font-semibold text-sm">
          <GraduationCap className="h-4 w-4" />
          <span>Education</span>
        </div>

        <div className="space-y-2.5">
          {form.education.map((edu, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between rounded-xl bg-white/[0.03] border border-white/10 px-4 py-3"
            >
              <div>
                <p className="text-sm font-semibold text-white">
                  {edu.degree} {edu.field ? `in ${edu.field}` : ""}
                </p>
                <p className="text-xs text-slate-400">
                  {edu.institution} ({edu.start_year || "?"} – {edu.end_year || "Present"})
                  {edu.gpa ? ` • GPA: ${edu.gpa}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => removeEducation(idx)}
                className="rounded-lg p-1.5 text-slate-400 hover:text-rose-300"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-white/10">
          <input
            value={eduDraft.institution}
            onChange={(e) => setEduDraft({ ...eduDraft, institution: e.target.value })}
            placeholder="Institution *"
            className="rounded-xl bg-slate-900 border border-white/10 px-3 py-2 text-xs text-white"
          />
          <input
            value={eduDraft.degree}
            onChange={(e) => setEduDraft({ ...eduDraft, degree: e.target.value })}
            placeholder="Degree (e.g., B.S.) *"
            className="rounded-xl bg-slate-900 border border-white/10 px-3 py-2 text-xs text-white"
          />
          <input
            value={eduDraft.field}
            onChange={(e) => setEduDraft({ ...eduDraft, field: e.target.value })}
            placeholder="Field of Study"
            className="rounded-xl bg-slate-900 border border-white/10 px-3 py-2 text-xs text-white"
          />
          <input
            value={eduDraft.start_year}
            onChange={(e) => setEduDraft({ ...eduDraft, start_year: e.target.value })}
            placeholder="Start Year"
            className="rounded-xl bg-slate-900 border border-white/10 px-3 py-2 text-xs text-white"
          />
          <input
            value={eduDraft.end_year}
            onChange={(e) => setEduDraft({ ...eduDraft, end_year: e.target.value })}
            placeholder="End Year"
            className="rounded-xl bg-slate-900 border border-white/10 px-3 py-2 text-xs text-white"
          />
          <button
            type="button"
            onClick={addEducation}
            className="rounded-xl border border-cyan-400/30 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
          >
            + Add Education
          </button>
        </div>
      </div>
    </form>
  );
}
