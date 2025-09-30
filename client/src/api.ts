const API_URL = "http://localhost:4000";

// Token helpers
export function getToken() {
  return localStorage.getItem("token");
}
export function setToken(token: string) {
  localStorage.setItem("token", token);
}
export function clearToken() {
  localStorage.removeItem("token");
}

// Generic request wrapper
async function request(path: string, options: RequestInit = {}) {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText);
  }
  return res.json();
}

export const api = {
  login: (email: string, password: string) =>
    request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),

  register: (name: string, email: string, password: string) =>
    request("/auth/register", { method: "POST", body: JSON.stringify({ name, email, password }) }),

  me: () => request("/auth/me", { method: "GET" }),

  tasks: {
    list: () => request("/tasks"),
    create: (body: any) => request("/tasks", { method: "POST", body: JSON.stringify(body) }),
    update: (id: string, body: any) => request(`/tasks/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
    remove: (id: string) => request(`/tasks/${id}`, { method: "DELETE" }),
  },

  users: {
    list: () => request("/users", { method: "GET" }), // admin 
    options: () => request("/users/options", { method: "GET" }),
    get: (id: string) => request(`/users/${id}`, { method: "GET" }),
    create: (body: any) => request("/users", { method: "POST", body: JSON.stringify(body) }),
    update: (id: string, body: any) => request(`/users/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
    remove: (id: string) => request(`/users/${id}`, { method: "DELETE" }),
  },
};
