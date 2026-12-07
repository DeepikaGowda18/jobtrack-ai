import React from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

export default function Toast({ toast, onClose }) {
  if (!toast) return null;
  const isError = toast.type === "error";
  return (
    <div className="fixed bottom-5 right-5 z-50 animate-in fade-in slide-in-from-bottom-4 duration-200">
      <div
        className={`flex items-center gap-3 rounded-2xl px-4 py-3 shadow-2xl border backdrop-blur-xl ${
          isError
            ? "bg-rose-950/90 border-rose-500/40 text-rose-100"
            : "bg-emerald-950/90 border-emerald-500/40 text-emerald-100"
        }`}
      >
        {isError ? (
          <AlertCircle className="h-5 w-5 text-rose-400 shrink-0" />
        ) : (
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
        )}
        <span className="text-sm font-medium">{toast.message}</span>
        <button onClick={onClose} className="ml-2 rounded-lg p-1 hover:bg-white/10">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
