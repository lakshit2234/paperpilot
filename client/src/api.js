const request = async (url, options = {}) => {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const isJson = (res.headers.get("content-type") || "").includes("application/json");
  const data = isJson ? await res.json() : null;

  if (!res.ok) {
    throw new Error(data?.message || `Request failed (${res.status})`);
  }
  if (data === null) {
    throw new Error("Unexpected non-JSON response from server");
  }
  return data;
};

export const api = {
  getPapers: (query = "") => request(`/api/papers${query}`),
  getStats: () => request("/api/papers/stats"),
  getPaper: (id) => request(`/api/papers/${id}`),
  createPaper: (body) =>
    request("/api/papers", { method: "POST", body: JSON.stringify(body) }),
  updatePaper: (id, body) =>
    request(`/api/papers/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  deletePaper: (id) => request(`/api/papers/${id}`, { method: "DELETE" }),
  addSubmission: (id, body) =>
    request(`/api/papers/${id}/submissions`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  updateSubmission: (id, subId, body) =>
    request(`/api/papers/${id}/submissions/${subId}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  addComment: (id, subId, body) =>
    request(`/api/papers/${id}/submissions/${subId}/comments`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  updateComment: (id, subId, commentId, body) =>
    request(`/api/papers/${id}/submissions/${subId}/comments/${commentId}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
};