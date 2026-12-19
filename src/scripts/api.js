import { config } from './config.js';
import { auth } from './auth.js';

let refreshPromise = null;
const apiHostname = new URL(config.apiUrl).hostname;
const usesNgrok = apiHostname.endsWith('.ngrok-free.dev') || apiHostname.endsWith('.ngrok-free.app');

function addNgrokWarningBypass(headers) {
  if (usesNgrok) headers.set('ngrok-skip-browser-warning', 'true');
  return headers;
}

async function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = request('/auth/refresh', { method: 'POST', authenticated: false })
      .finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
}

export async function request(path, options = {}) {
  const headers = addNgrokWarningBypass(new Headers(options.headers || {}));
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (options.authenticated !== false) {
    const token = auth.getAccessToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);
  }

  let response = await fetch(`${config.apiUrl}${config.apiBasePath}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (response.status === 401 && options.authenticated !== false && options.retry !== false) {
    try {
      const refreshResult = await refreshAccessToken();
      if (refreshResult?.data?.accessToken) {
        auth.setAccessToken(refreshResult.data.accessToken);
        const retryHeaders = addNgrokWarningBypass(new Headers(options.headers || {}));
        retryHeaders.set('Authorization', `Bearer ${auth.getAccessToken()}`);
        if (options.body && !retryHeaders.has('Content-Type')) retryHeaders.set('Content-Type', 'application/json');
        response = await fetch(`${config.apiUrl}${config.apiBasePath}${path}`, {
          ...options,
          headers: retryHeaders,
          credentials: 'include',
          retry: false,
        });
      }
    } catch {
      auth.clearAccessToken();
    }
  }

  if (response.status === 401 && options.authenticated !== false) {
    auth.clearAccessToken();
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('auth:session-expired'));
  }

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await response.json() : {};
  if (!response.ok) {
    const requestError = new Error(payload.message || 'Request failed');
    requestError.status = response.status;
    requestError.errors = payload.errors || [];
    requestError.payload = payload;
    throw requestError;
  }
  return payload;
}
