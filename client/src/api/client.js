const TOKEN_KEY = 'yp2027_jwt_token';

function normalizeApiBaseUrl(raw) {
  const trimmed = String(raw || '').trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(trimmed)) return `http://${trimmed}`;
  return `https://${trimmed}`;
}

const API_BASE_URL = normalizeApiBaseUrl(import.meta.env.VITE_API_URL);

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

  let res;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch (networkErr) {
    const err = new Error(
      API_BASE_URL
        ? `Cannot reach server (${API_BASE_URL}). Check CORS (CLIENT_URL on Render) or wait 30s if Render is waking up.`
        : 'Cannot reach backend API. Please set VITE_API_URL in Vercel Environment Variables and redeploy.'
    );
    err.cause = networkErr;
    throw err;
  }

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

  // Hydration
  getHydration: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/api/hydration${q ? `?${q}` : ''}`);
  },
  addHydration: (payload) => request('/api/hydration', { method: 'POST', body: JSON.stringify(payload) }),
  updateHydration: (id, payload) => request(`/api/hydration/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteHydration: (id) => request(`/api/hydration/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Workouts
  getWorkouts: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/api/workouts${q ? `?${q}` : ''}`);
  },
  addWorkout: (payload) => request('/api/workouts', { method: 'POST', body: JSON.stringify(payload) }),
  updateWorkout: (id, payload) => request(`/api/workouts/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteWorkout: (id) => request(`/api/workouts/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Food & Nutrition
  getFood: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/api/food${q ? `?${q}` : ''}`);
  },
  addFood: (payload) => request('/api/food', { method: 'POST', body: JSON.stringify(payload) }),
  updateFood: (id, payload) => request(`/api/food/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteFood: (id) => request(`/api/food/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Sleep & Self-Care
  getSleep: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/api/sleep${q ? `?${q}` : ''}`);
  },
  upsertSleep: (payload) => request('/api/sleep', { method: 'PUT', body: JSON.stringify(payload) }),
  deleteSleep: (id) => request(`/api/sleep/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Custom Habits
  getHabits: (includeArchived = false) => request(`/api/habits?includeArchived=${includeArchived ? 'true' : 'false'}`),
  createHabit: (payload) => request('/api/habits', { method: 'POST', body: JSON.stringify(payload) }),
  updateHabit: (id, payload) => request(`/api/habits/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteHabit: (id) => request(`/api/habits/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  getHabitEntries: (habitId) => request(`/api/habits/${encodeURIComponent(habitId)}/entries`),
  upsertHabitEntry: (habitId, payload) =>
    request(`/api/habits/${encodeURIComponent(habitId)}/entries`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteHabitEntry: (habitId, entryId) =>
    request(`/api/habits/${encodeURIComponent(habitId)}/entries/${encodeURIComponent(entryId)}`, { method: 'DELETE' }),

  // Life Dashboard, Wrapped, Achievements, Journal Entries
  getLifeDashboard: (date) => request(`/api/life/dashboard?date=${encodeURIComponent(date)}`),
  getMonthlyWrapped: (month) => request(`/api/life/wrapped?month=${encodeURIComponent(month)}`),
  getAchievements: () => request('/api/life/achievements'),
  getJournalEntries: () => request('/api/life/journal-entries'),
};
