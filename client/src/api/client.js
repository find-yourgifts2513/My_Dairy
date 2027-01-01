const TOKEN_KEY = 'yp2027_jwt_token';
const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage quota issues
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token && !options.skipAuth) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { error: text || 'Unexpected server response.' };
  }

  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

export const api = {
  // Auth
  register: (payload) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload), skipAuth: true }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload), skipAuth: true }),
  me: () => request('/api/auth/me'),

  // Onboarding & Preferences
  completeOnboarding: (payload) => request('/api/onboarding/complete', { method: 'PUT', body: JSON.stringify(payload) }),
  updatePreferences: (payload) => request('/api/onboarding/preferences', { method: 'PUT', body: JSON.stringify(payload) }),
  resetOnboarding: () => request('/api/onboarding/reset', { method: 'POST' }),

  // Trackers
  getTrackers: () => request('/api/trackers'),
  toggleCoreTracker: (key, enabled) => request('/api/trackers/toggle-core', { method: 'POST', body: JSON.stringify({ key, enabled }) }),
  togglePeriodTracker: (enabled) => request('/api/trackers/toggle-period', { method: 'POST', body: JSON.stringify({ enabled }) }),
  updateTrackerPrivacy: (id, isPrivate, confirmUnlock = false) =>
    request(`/api/trackers/${id}/privacy`, {
      method: 'PUT',
      body: JSON.stringify({ isPrivate, confirmUnlock }),
    }),
  updateTracker: (id, payload) => request(`/api/trackers/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),

  // Entries & Analytics
  getEntries: (trackerId) => request(`/api/entries?trackerId=${encodeURIComponent(trackerId)}&year=2027`),
  getStickerCatalog: () => request('/api/entries/catalog'),
  upsertEntry: (payload) => request('/api/entries', { method: 'PUT', body: JSON.stringify(payload) }),
  patchEntryLayout: (id, payload) => request(`/api/entries/${encodeURIComponent(id)}/layout`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteEntry: (id) => request(`/api/entries/${id}`, { method: 'DELETE' }),
  getAnalytics: (trackerId) => request(`/api/entries/analytics?trackerId=${encodeURIComponent(trackerId)}&year=2027`),

  // Bingo
  getBingo: () => request('/api/bingo?year=2027'),
  saveBingo: (payload) => request('/api/bingo', { method: 'PUT', body: JSON.stringify(payload) }),
  resetBingo: () => request('/api/bingo/reset', { method: 'POST' }),

  // Friends
  getFriends: () => request('/api/friends'),
  addFriend: (query) => request('/api/friends/add', { method: 'POST', body: JSON.stringify({ query }) }),
  removeFriend: (friendId) => request(`/api/friends/${friendId}`, { method: 'DELETE' }),
  getFriendGrids: (friendId) => request(`/api/friends/${friendId}/grids`),

  // Share
  getShareSettings: () => request('/api/share/settings'),
  updateShareSettings: (payload) => request('/api/share/settings', { method: 'PUT', body: JSON.stringify(payload) }),
  regenerateShareToken: () => request('/api/share/regenerate', { method: 'POST' }),
  getPublicShare: (token) => request(`/api/share/public/${encodeURIComponent(token)}`, { skipAuth: true }),
};
