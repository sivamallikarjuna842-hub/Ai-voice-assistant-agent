const API_BASE = '/api';

function getToken(): string | null {
  return localStorage.getItem('auth_token');
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Network error' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
}

export const api = {
  auth: {
    register: (data: { email: string; password: string; name: string }) =>
      request<{ token: string; user: { id: string; email: string; name: string } }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    login: (data: { email: string; password: string }) =>
      request<{ token: string; user: { id: string; email: string; name: string } }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    me: () =>
      request<{ user: { id: string; email: string; name: string; created_at: string } }>('/auth/me'),
  },

  commands: {
    process: (text: string) =>
      request<{ response: string; action?: string; appUrl?: string; data?: unknown }>('/commands/process', {
        method: 'POST',
        body: JSON.stringify({ text }),
      }),
    history: (limit = 50, offset = 0) =>
      request<{ commands: unknown[]; total: number }>(`/commands/history?limit=${limit}&offset=${offset}`),
    deleteOne: (id: string) =>
      request<{ success: boolean }>(`/commands/history/${id}`, { method: 'DELETE' }),
    clearAll: () =>
      request<{ success: boolean }>('/commands/history', { method: 'DELETE' }),
  },

  weather: {
    get: () =>
      request<{
        temp: number;
        condition: string;
        humidity: number;
        windSpeed: number;
        feelsLike: number;
        location: string;
        icon: string;
      }>('/weather'),
  },

  notes: {
    list: (category?: string) =>
      request<{ notes: unknown[] }>(`/notes${category ? `?category=${category}` : ''}`),
    create: (data: { title: string; content?: string; category?: string }) =>
      request<{ note: unknown }>('/notes', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: { title: string; content?: string; category?: string }) =>
      request<{ note: unknown }>(`/notes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) =>
      request<{ success: boolean }>(`/notes/${id}`, { method: 'DELETE' }),
    pin: (id: string) =>
      request<{ success: boolean; pinned: boolean }>(`/notes/${id}/pin`, { method: 'POST' }),
  },

  reminders: {
    list: (showCompleted = false) =>
      request<{ reminders: unknown[] }>(`/reminders?completed=${showCompleted}`),
    create: (data: { title: string; description?: string; due_date?: string }) =>
      request<{ reminder: unknown }>('/reminders', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: { title: string; description?: string; due_date?: string }) =>
      request<{ reminder: unknown }>(`/reminders/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) =>
      request<{ success: boolean }>(`/reminders/${id}`, { method: 'DELETE' }),
    complete: (id: string) =>
      request<{ success: boolean; completed: boolean }>(`/reminders/${id}/complete`, { method: 'POST' }),
  },

  settings: {
    get: () => request<{ settings: unknown }>('/settings'),
    update: (data: Record<string, unknown>) =>
      request<{ settings: unknown }>('/settings', { method: 'PUT', body: JSON.stringify(data) }),
  },
};
