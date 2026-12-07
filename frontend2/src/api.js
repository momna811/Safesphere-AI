const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

async function request(path, body, token) {
  const response = await fetch(`${API}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.detail || data.message || 'Request failed.');
  return data;
}

export const signup = (data) => request('/api/auth/signup', data);
export const verify = (data) => request('/api/auth/verify', data);
export const login = (data) => request('/api/auth/login', data);
export const getMe = (token) => request('/api/auth/me', null, token);
