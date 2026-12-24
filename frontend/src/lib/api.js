const apiBase = import.meta.env.VITE_API_URL || '';
const accessTokenKey = 'atoz.auth.accessToken';
const refreshTokenKey = 'atoz.auth.refreshToken';
let refreshRequest;

export function persistAuthSession(session) {
  if (!session) {
    return;
  }

  window.localStorage.setItem(accessTokenKey, session.accessToken);
  window.localStorage.setItem(refreshTokenKey, session.refreshToken);
}

export function clearAuthSession() {
  window.localStorage.removeItem(accessTokenKey);
  window.localStorage.removeItem(refreshTokenKey);
}

async function refreshAuthSession() {
  const refreshToken = window.localStorage.getItem(refreshTokenKey);
  if (!refreshToken) {
    return null;
  }

  if (!refreshRequest) {
    refreshRequest = (async () => {
      const response = await fetch(`${apiBase}/api/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken })
      });
      const body = await response.json().catch(() => null);
      if (!response.ok || !body?.data?.session) {
        clearAuthSession();
        return null;
      }

      persistAuthSession(body.data.session);
      return body.data.session;
    })().finally(() => {
      refreshRequest = null;
    });
  }

  return refreshRequest;
}

async function sendRequest(path, options, accessToken) {
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (accessToken && !headers.Authorization) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  return fetch(`${apiBase}${path}`, {
    ...options,
    headers
  });
}

export async function apiRequest(path, options = {}) {
  let response = await sendRequest(
    path,
    options,
    window.localStorage.getItem(accessTokenKey)
  );

  const doesNotUseRefresh = ['/api/auth/login', '/api/auth/register', '/api/auth/refresh'].includes(path);
  if (response.status === 401 && !doesNotUseRefresh) {
    const session = await refreshAuthSession();
    if (session) {
      response = await sendRequest(path, options, session.accessToken);
    }
  }

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(body?.error?.message || 'The request could not be completed.');
    error.status = response.status;
    throw error;
  }
  return body;
}
