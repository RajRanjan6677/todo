const API_BASE_URL =
  (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/$/, '')

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    const message = data?.message || 'Request failed'
    throw new Error(message)
  }

  return data
}

export const authApi = {
  register: (payload) => request('/api/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: payload }),
}

export const todoApi = {
  list: (token) => request('/api/todos', { token }),
  create: (payload, token) => request('/api/todos', { method: 'POST', body: payload, token }),
  update: (id, payload, token) => request(`/api/todos/${id}`, { method: 'PUT', body: payload, token }),
  remove: (id, token) => request(`/api/todos/${id}`, { method: 'DELETE', token }),
}

