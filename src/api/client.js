const BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { Accept: "application/json" },
    ...options,
  });
  if (!res.ok) {
    let detail = `${res.status} ${res.statusText}`;
    try {
      const body = await res.json();
      if (body?.detail) detail = typeof body.detail === "string" ? body.detail : JSON.stringify(body.detail);
    } catch {
      /* not JSON */
    }
    throw new Error(detail);
  }
  return res.json();
}

export const api = {
  overview: () => request("/api/overview"),
  rooms: () => request("/api/rooms"),
  fnb: () => request("/api/fnb"),
  sources: () => request("/api/sources"),
  refresh: (source = "all") => request(`/api/sources/refresh?source=${source}`, { method: "POST" }),
  activity: (params = {}) => {
    const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v));
    return request(`/api/activity?${q}`);
  },
};
