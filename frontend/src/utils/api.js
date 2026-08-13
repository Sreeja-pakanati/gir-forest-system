const API_BASE = '/api';

const api = {
  async request(method, path, data = null, token = null) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: data ? JSON.stringify(data) : null,
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Request failed');
    return json;
  },
  get: (path, token) => api.request('GET', path, null, token),
  post: (path, data, token) => api.request('POST', path, data, token),
  patch: (path, data, token) => api.request('PATCH', path, data, token),
};

export default api;
