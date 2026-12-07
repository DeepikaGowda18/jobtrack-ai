const API_BASE = import.meta.env.VITE_API_URL || "/api";

export function getToken() {
  return localStorage.getItem("jobtrack_token");
}

export function setToken(token) {
  if (token) {
    localStorage.setItem("jobtrack_token", token);
  } else {
    localStorage.removeItem("jobtrack_token");
  }
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 204) {
    return null;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = data?.detail || `Request failed (${res.status})`;
    throw new Error(typeof detail === "string" ? detail : JSON.stringify(detail));
  }
  return data;
}

export const api = {
  health: () => request("/health"),

  // Auth & Profile
  register: (body) => request("/auth/register", { method: "POST", body: JSON.stringify(body) }),
  login: (body) => request("/auth/login", { method: "POST", body: JSON.stringify(body) }),
  demoLogin: () => request("/auth/demo", { method: "POST" }),
  me: () => request("/auth/me"),
  updateProfile: (body) => request("/auth/profile", { method: "PUT", body: JSON.stringify(body) }),

  // Applications
  listApplications: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.status && params.status !== "All") qs.set("status", params.status);
    if (params.search) qs.set("search", params.search);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request(`/applications${suffix}`);
  },
  createApplication: (body) => request("/applications", { method: "POST", body: JSON.stringify(body) }),
  updateApplication: (id, body) => request(`/applications/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  deleteApplication: (id) => request(`/applications/${id}`, { method: "DELETE" }),

  // Resumes
  listResumes: () => request("/resumes"),
  analyzeResume: (formData) => request("/resumes/analyze", { method: "POST", body: formData }),
  deleteResume: (id) => request(`/resumes/${id}`, { method: "DELETE" }),

  // Recommendations
  getRecommendations: () => request("/recommendations"),
  matchCustomJob: (body) => request("/recommendations/match", { method: "POST", body: JSON.stringify(body) }),

  // Interviews
  listInterviews: () => request("/interviews"),
  generateInterview: (body) => request("/interviews/generate", { method: "POST", body: JSON.stringify(body) }),
  evaluateInterview: (body) => request("/interviews/evaluate", { method: "POST", body: JSON.stringify(body) }),
  deleteInterview: (id) => request(`/interviews/${id}`, { method: "DELETE" }),

  // Reminders
  listReminders: () => request("/reminders"),
  createReminder: (body) => request("/reminders", { method: "POST", body: JSON.stringify(body) }),
  updateReminder: (id, body) => request(`/reminders/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  deleteReminder: (id) => request(`/reminders/${id}`, { method: "DELETE" }),

  // Analytics
  getAnalytics: () => request("/analytics"),

  // Assistant
  getChatHistory: () => request("/assistant/history"),
  sendChat: (body) => request("/assistant/chat", { method: "POST", body: JSON.stringify(body) }),
  clearChat: () => request("/assistant/history", { method: "DELETE" }),
};
