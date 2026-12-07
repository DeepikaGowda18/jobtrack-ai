import React, { useEffect, useState } from "react";
import {
  Briefcase,
  Calendar,
  Edit3,
  ExternalLink,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { api } from "../api";

const STATUSES = ["All", "Saved", "Applied", "Shortlisted", "Interviewing", "Offer", "Rejected"];

const STATUS_BADGE = {
  Saved: "bg-slate-500/20 text-slate-300 border-slate-500/30",
  Applied: "bg-sky-500/20 text-sky-300 border-sky-500/30",
  Shortlisted: "bg-violet-500/20 text-violet-300 border-violet-500/30",
  Interviewing: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  Offer: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  Rejected: "bg-rose-500/20 text-rose-300 border-rose-500/30",
};

const EMPTY_FORM = {
  company_name: "",
  job_role: "",
  application_date: new Date().toISOString().slice(0, 10),
  job_description: "",
  salary_details: "",
  location: "",
  work_mode: "Remote",
  job_url: "",
  status: "Applied",
  notes: "",
  follow_up_date: "",
  interview_date: "",
  deadline_date: "",
};

export default function ApplicationsPage({ showToast }) {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadApps = async () => {
    setLoading(true);
    try {
      const data = await api.listApplications({ status: statusFilter, search });
      setApps(data || []);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApps();
  }, [statusFilter]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (app) => {
    setEditingId(app.id);
    setForm({
      company_name: app.company_name || "",
      job_role: app.job_role || "",
      application_date: app.application_date || new Date().toISOString().slice(0, 10),
      job_description: app.job_description || "",
      salary_details: app.salary_details || "",
      location: app.location || "",
      work_mode: app.work_mode || "Remote",
      job_url: app.job_url || "",
      status: app.status || "Applied",
      notes: app.notes || "",
      follow_up_date: app.follow_up_date || "",
      interview_date: app.interview_date ? app.interview_date.slice(0, 16) : "",
      deadline_date: app.deadline_date || "",
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      follow_up_date: form.follow_up_date || null,
      interview_date: form.interview_date ? new Date(form.interview_date).toISOString() : null,
      deadline_date: form.deadline_date || null,
    };
    try {
      if (editingId) {
        await api.updateApplication(editingId, payload);
        showToast("Application updated!");
      } else {
        await api.createApplication(payload);
        showToast("Application added!");
      }
      setModalOpen(false);
      await loadApps();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatus = async (id, newStatus) => {
    try {
      await api.updateApplication(id, { status: newStatus });
      setApps((prev) => prev.map((a) => (a.id === id ? { ...a, status: newStatus } : a)));
      showToast(`Status updated to ${newStatus}`);
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteApplication(id);
      setApps((prev) => prev.filter((a) => a.id !== id));
      showToast("Application deleted");
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">Job Applications</h2>
          <p className="text-sm text-slate-400 mt-1">
            Track companies, roles, salaries, follow-up dates, and interview notes.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 hover:brightness-110 transition-all"
        >
          <Plus className="h-4 w-4" />
          <span>New Application</span>
        </button>
      </div>

      {/* Filters */}
      <div className="glass-card rounded-2xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loadApps()}
            placeholder="Search company, role, or location..."
            className="w-full rounded-xl bg-slate-900/70 border border-white/10 pl-10 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-400 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STATUSES.map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                statusFilter === st
                  ? "bg-indigo-600 text-white"
                  : "bg-white/[0.04] text-slate-400 hover:text-white hover:bg-white/10"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
        </div>
      ) : apps.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <Briefcase className="h-10 w-10 text-slate-500 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-white">No applications found</h3>
          <p className="text-sm text-slate-400 mt-1">Add your first job application to start tracking your progress.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {apps.map((app) => (
            <div key={app.id} className="glass-card card-3d rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-bold text-white">{app.job_role}</h3>
                    <p className="text-sm font-medium text-cyan-300">{app.company_name}</p>
                  </div>
                  <select
                    value={app.status}
                    onChange={(e) => handleQuickStatus(app.id, e.target.value)}
                    className={`rounded-full border px-2.5 py-1 text-xs font-semibold bg-slate-900/80 focus:outline-none ${
                      STATUS_BADGE[app.status] || STATUS_BADGE.Applied
                    }`}
                  >
                    {STATUSES.filter((s) => s !== "All").map((s) => (
                      <option key={s} value={s} className="bg-slate-900 text-white">
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-400">
                  {app.location && <span className="rounded-md bg-white/[0.04] px-2 py-1">{app.location}</span>}
                  <span className="rounded-md bg-white/[0.04] px-2 py-1">{app.work_mode}</span>
                  {app.salary_details && (
                    <span className="rounded-md bg-emerald-500/10 text-emerald-300 px-2 py-1">{app.salary_details}</span>
                  )}
                </div>

                {app.notes && (
                  <p className="mt-3 text-xs text-slate-300/90 line-clamp-2 bg-white/[0.02] rounded-lg p-2.5 border border-white/5">
                    {app.notes}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-slate-500" />
                  Applied {app.application_date}
                </span>

                <div className="flex items-center gap-1.5">
                  {app.job_url && (
                    <a
                      href={app.job_url}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg p-1.5 hover:bg-white/10 text-slate-300"
                      title="Open job link"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                  <button
                    onClick={() => openEdit(app)}
                    className="rounded-lg p-1.5 hover:bg-indigo-500/20 text-indigo-300"
                    title="Edit application"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(app.id)}
                    className="rounded-lg p-1.5 hover:bg-rose-500/20 text-rose-300"
                    title="Delete application"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="glass-card w-full max-w-2xl rounded-3xl p-6 my-8">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display text-xl font-bold text-white">
                {editingId ? "Edit Job Application" : "Add Job Application"}
              </h3>
              <button onClick={() => setModalOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Company Name *</label>
                  <input
                    required
                    value={form.company_name}
                    onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                    className="w-full rounded-xl bg-slate-900 border border-white/10 px-3.5 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Job Role *</label>
                  <input
                    required
                    value={form.job_role}
                    onChange={(e) => setForm({ ...form, job_role: e.target.value })}
                    className="w-full rounded-xl bg-slate-900 border border-white/10 px-3.5 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full rounded-xl bg-slate-900 border border-white/10 px-3.5 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                  >
                    {STATUSES.filter((s) => s !== "All").map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Application Date</label>
                  <input
                    type="date"
                    value={form.application_date}
                    onChange={(e) => setForm({ ...form, application_date: e.target.value })}
                    className="w-full rounded-xl bg-slate-900 border border-white/10 px-3.5 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Salary Details</label>
                  <input
                    value={form.salary_details}
                    onChange={(e) => setForm({ ...form, salary_details: e.target.value })}
                    placeholder="$120,000 - $150,000"
                    className="w-full rounded-xl bg-slate-900 border border-white/10 px-3.5 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Location & Work Mode</label>
                  <div className="flex gap-2">
                    <input
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      placeholder="City / Remote"
                      className="flex-1 rounded-xl bg-slate-900 border border-white/10 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                    />
                    <select
                      value={form.work_mode}
                      onChange={(e) => setForm({ ...form, work_mode: e.target.value })}
                      className="rounded-xl bg-slate-900 border border-white/10 px-2.5 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                    >
                      <option value="Remote">Remote</option>
                      <option value="Hybrid">Hybrid</option>
                      <option value="Onsite">Onsite</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Follow-Up Date</label>
                  <input
                    type="date"
                    value={form.follow_up_date}
                    onChange={(e) => setForm({ ...form, follow_up_date: e.target.value })}
                    className="w-full rounded-xl bg-slate-900 border border-white/10 px-3.5 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Interview Date & Time</label>
                  <input
                    type="datetime-local"
                    value={form.interview_date}
                    onChange={(e) => setForm({ ...form, interview_date: e.target.value })}
                    className="w-full rounded-xl bg-slate-900 border border-white/10 px-3.5 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Job URL</label>
                <input
                  value={form.job_url}
                  onChange={(e) => setForm({ ...form, job_url: e.target.value })}
                  placeholder="https://..."
                  className="w-full rounded-xl bg-slate-900 border border-white/10 px-3.5 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Job Description</label>
                <textarea
                  rows={3}
                  value={form.job_description}
                  onChange={(e) => setForm({ ...form, job_description: e.target.value })}
                  placeholder="Paste key responsibilities and required skills..."
                  className="w-full rounded-xl bg-slate-900 border border-white/10 px-3.5 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Personal Notes</label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Recruiter contact, referral details, interview impressions..."
                  className="w-full rounded-xl bg-slate-900 border border-white/10 px-3.5 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-white/10 px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{editingId ? "Save Changes" : "Create Application"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
