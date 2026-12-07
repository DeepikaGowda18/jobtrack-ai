import React, { useEffect, useState } from "react";
import { Bell, CalendarClock, CheckCircle2, Circle, Loader2, Plus, Trash2 } from "lucide-react";
import { api } from "../api";

const TYPE_STYLES = {
  interview: "bg-amber-500/15 text-amber-300 border-amber-400/30",
  deadline: "bg-rose-500/15 text-rose-300 border-rose-400/30",
  follow_up: "bg-cyan-500/15 text-cyan-300 border-cyan-400/30",
  custom: "bg-indigo-500/15 text-indigo-300 border-indigo-400/30",
};

export default function RemindersPage({ showToast }) {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");
  const [form, setForm] = useState({
    title: "",
    reminder_type: "follow_up",
    due_date: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
    notes: "",
  });
  const [creating, setCreating] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.listReminders();
      setReminders(data || []);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const created = await api.createReminder({
        ...form,
        due_date: new Date(form.due_date).toISOString(),
      });
      setReminders((prev) => [created, ...prev]);
      setForm({
        title: "",
        reminder_type: "follow_up",
        due_date: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
        notes: "",
      });
      showToast("Reminder scheduled!");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setCreating(false);
    }
  };

  const toggleComplete = async (r) => {
    try {
      const updated = await api.updateReminder(r.id, { is_completed: !r.is_completed });
      setReminders((prev) => prev.map((item) => (item.id === r.id ? updated : item)));
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteReminder(id);
      setReminders((prev) => prev.filter((item) => item.id !== id));
      showToast("Reminder removed");
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const visible = reminders.filter((r) => {
    if (filter === "pending") return !r.is_completed;
    if (filter === "completed") return r.is_completed;
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">Smart Reminder System</h2>
        <p className="text-sm text-slate-400 mt-1">
          Never miss an application deadline, interview slot, or recruiter follow-up.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleCreate} className="lg:col-span-4 glass-card rounded-2xl p-5 space-y-4 h-fit">
          <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
            <Plus className="h-4 w-4 text-cyan-300" />
            Add Reminder
          </h3>
          <div>
            <label className="block text-xs text-slate-300 mb-1">Title *</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Follow up with Stripe recruiter"
              className="w-full rounded-xl bg-slate-900 border border-white/10 px-3.5 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">Type</label>
            <select
              value={form.reminder_type}
              onChange={(e) => setForm({ ...form, reminder_type: e.target.value })}
              className="w-full rounded-xl bg-slate-900 border border-white/10 px-3.5 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
            >
              <option value="follow_up">Follow-up</option>
              <option value="interview">Interview</option>
              <option value="deadline">Application Deadline</option>
              <option value="custom">Custom</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">Due Date &amp; Time *</label>
            <input
              type="datetime-local"
              required
              value={form.due_date}
              onChange={(e) => setForm({ ...form, due_date: e.target.value })}
              className="w-full rounded-xl bg-slate-900 border border-white/10 px-3.5 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Preparation checklist or contact info..."
              className="w-full rounded-xl bg-slate-900 border border-white/10 px-3.5 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={creating}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
          >
            {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Bell className="h-4 w-4" />}
            <span>Create Reminder</span>
          </button>
        </form>

        <div className="lg:col-span-8 space-y-4">
          <div className="flex gap-2">
            {["pending", "completed", "all"].map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold capitalize transition-all ${
                  filter === tab
                    ? "bg-indigo-600 text-white"
                    : "bg-white/[0.04] text-slate-400 hover:text-white"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
            </div>
          ) : visible.length === 0 ? (
            <div className="glass-card rounded-2xl p-12 text-center">
              <CalendarClock className="h-10 w-10 text-slate-500 mx-auto mb-3" />
              <p className="text-sm text-slate-400">No reminders in this view.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {visible.map((r) => (
                <div
                  key={r.id}
                  className={`glass-card rounded-2xl p-4 flex items-center justify-between gap-4 ${
                    r.is_completed ? "opacity-60" : ""
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      onClick={() => toggleComplete(r)}
                      className="mt-0.5 text-indigo-400 hover:text-cyan-300 shrink-0"
                    >
                      {r.is_completed ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                      ) : (
                        <Circle className="h-5 w-5" />
                      )}
                    </button>
                    <div className="min-w-0">
                      <p className={`text-sm font-semibold ${r.is_completed ? "line-through text-slate-400" : "text-white"}`}>
                        {r.title}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">{new Date(r.due_date).toLocaleString()}</p>
                      {r.notes && <p className="text-xs text-slate-300 mt-1">{r.notes}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                        TYPE_STYLES[r.reminder_type] || TYPE_STYLES.custom
                      }`}
                    >
                      {r.reminder_type.replace("_", " ")}
                    </span>
                    <button
                      onClick={() => handleDelete(r.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
