// Central API client for the GetFly TaskFlow backend.
//
// Token handling lives in ONE place (this module). The JWT is kept in
// sessionStorage, which is cleared when the tab closes and is removed on
// logout or any authentication failure.
//
// SECURITY NOTE: sessionStorage is readable by JavaScript running on the page,
// so it does NOT protect the token against XSS. It only limits persistence
// compared to localStorage. A production build should move to a same-site
// HttpOnly cookie set by the backend.

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(
  /\/+$/,
  ''
);

const TOKEN_KEY = 'getfly.taskflow.token';

// Fired whenever the API rejects a request with 401 so the app can drop the
// session and send the user back to the login screen.
export const UNAUTHORIZED_EVENT = 'getfly:unauthorized';

export function getToken() {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    sessionStorage.setItem(TOKEN_KEY, token);
  } catch {
    // Storage can be unavailable (private mode, disabled cookies). The app
    // still works for the current render; the session simply won't persist.
  }
}

export function clearToken() {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore — nothing to clear if storage is unavailable.
  }
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * Perform a JSON request against the API.
 *
 * @param {string} path  Path beginning with "/" (e.g. "/api/tasks").
 * @param {{ method?: string, body?: unknown, auth?: boolean }} [options]
 *   auth=false skips the global 401 handling (used by the login/register
 *   endpoints, where a 401 just means the supplied credentials were wrong).
 */
async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { Accept: 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let payload;
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, { method, headers, body: payload });
  } catch {
    throw new ApiError(
      'Unable to reach the server. Check that the API is running and try again.',
      0
    );
  }

  // Read the raw text first so an empty body never throws on JSON.parse.
  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && auth) {
      clearToken();
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    const message =
      (data && data.message) || `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status);
  }

  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  delete: (path) => request(path, { method: 'DELETE' }),
};

export const authApi = {
  register: (payload) => request('/api/auth/register', { method: 'POST', body: payload, auth: false }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: payload, auth: false }),
  me: () => request('/api/auth/me'),
  updateProfile: (payload) => request('/api/auth/me', { method: 'PUT', body: payload }),
  changePassword: (payload) =>
    request('/api/auth/password', { method: 'PUT', body: payload }),
};

export default api;
