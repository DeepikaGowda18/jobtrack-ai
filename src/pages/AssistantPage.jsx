import React, { useEffect, useRef, useState } from "react";
import { Bot, Loader2, Send, Sparkles, Trash2, User } from "lucide-react";
import { api } from "../api";

const MODES = [
  { id: "career_qa", label: "Career Q&A" },
  { id: "cover_letter", label: "Cover Letter" },
  { id: "skill_roadmap", label: "Skill Roadmap" },
  { id: "career_path", label: "Career Paths" },
];

export default function AssistantPage({ showToast }) {
  const [messages, setMessages] = useState([]);
  const [apps, setApps] = useState([]);
  const [selectedAppId, setSelectedAppId] = useState("");
  const [contextType, setContextType] = useState("career_qa");
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    Promise.all([api.getChatHistory(), api.listApplications()])
      .then(([hist, appList]) => {
        setMessages(hist || []);
        setApps(appList || []);
      })
      .catch((err) => showToast(err.message, "error"));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (textOverride) => {
    const content = (textOverride ?? input).trim();
    if (!content) return;
    setSending(true);
    if (!textOverride) setInput("");

    try {
      const res = await api.sendChat({
        message: content,
        context_type: contextType,
        application_id: selectedAppId ? Number(selectedAppId) : null,
      });
      setMessages((prev) => [...prev, res.user_message, res.assistant_message]);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setSending(false);
    }
  };

  const handleClear = async () => {
    try {
      await api.clearChat();
      setMessages([]);
      showToast("Conversation cleared");
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  return (
    <div className="space-y-4 h-[calc(100vh-7rem)] flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">AI Career Assistant</h2>
          <p className="text-sm text-slate-400">
            Generate tailored cover letters, explore career paths, and get personalized skill recommendations.
          </p>
        </div>
        <button
          onClick={handleClear}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-rose-500/15 hover:text-rose-200 self-start"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Clear Chat</span>
        </button>
      </div>

      {/* Mode & Application Selector */}
      <div className="glass-card rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => setContextType(m.id)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                contextType === m.id
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/25"
                  : "bg-white/[0.04] text-slate-400 hover:text-white"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <select
          value={selectedAppId}
          onChange={(e) => setSelectedAppId(e.target.value)}
          className="rounded-xl bg-slate-900 border border-white/10 px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-400 focus:outline-none"
        >
          <option value="">Context: General Profile</option>
          {apps.map((a) => (
            <option key={a.id} value={a.id}>
              {a.company_name} — {a.job_role}
            </option>
          ))}
        </select>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 glass-card rounded-2xl p-4 sm:p-5 overflow-y-auto space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-10">
            <Bot className="h-12 w-12 text-cyan-400 mb-3" />
            <h3 className="text-lg font-semibold text-white">Ask JobTrack AI Anything</h3>
            <p className="text-xs text-slate-400 max-w-md mt-1 mb-5">
              Try a quick prompt below or select a saved application to generate a customized cover letter.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {[
                "Generate a tailored cover letter for my selected role",
                "What skills should I learn next for my target role?",
                "Suggest 3 career paths matching my background",
              ].map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => sendMessage(prompt)}
                  className="rounded-xl border border-indigo-400/30 bg-indigo-500/10 px-3.5 py-2 text-xs text-indigo-200 hover:bg-indigo-500/20"
                >
                  <Sparkles className="inline h-3 w-3 mr-1.5 text-cyan-300" />
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-3 ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {m.role !== "user" && (
                <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center shrink-0">
                  <Bot className="h-4 w-4 text-white" />
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                  m.role === "user"
                    ? "bg-indigo-600 text-white"
                    : "bg-white/[0.05] border border-white/10 text-slate-200"
                }`}
              >
                {m.content}
              </div>
              {m.role === "user" && (
                <div className="h-8 w-8 rounded-xl bg-slate-700 flex items-center justify-center shrink-0">
                  <User className="h-4 w-4 text-slate-200" />
                </div>
              )}
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="flex gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about career paths, cover letters, salary negotiation, or skill gaps..."
          className="flex-1 rounded-2xl bg-slate-900/90 border border-white/10 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-indigo-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={sending}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-5 py-3 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60"
        >
          {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </div>
  );
}
