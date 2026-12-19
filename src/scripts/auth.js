import { request } from './api.js';

let accessToken = null;
let currentUser = null;
let initializationPromise = null;
let permissionsLoaded = false;

export const auth = {
  getAccessToken: () => accessToken,
  setAccessToken(token) {
    accessToken = token;
  },
  clearAccessToken() {
    accessToken = null;
    currentUser = null;
    permissionsLoaded = false;
  },
  getUser: () => currentUser,
  permissionsLoaded: () => permissionsLoaded,
  isAuthenticated: () => Boolean(accessToken && currentUser),
  hasRole(...roles) {
    return Boolean(currentUser && roles.includes(currentUser.role));
  },
  async register(data) {
    return request('/auth/register', { method: 'POST', body: JSON.stringify(data), authenticated: false });
  },
  async login(data) {
    const result = await request('/auth/login', { method: 'POST', body: JSON.stringify(data), authenticated: false });
    accessToken = result.data.accessToken;
    currentUser = result.data.user;
    permissionsLoaded = false;
    return result;
  },
  async logout() {
    try {
      await request('/auth/logout', { method: 'POST', authenticated: Boolean(accessToken), retry: false });
    } finally {
      this.clearAccessToken();
    }
  },
  async logoutAll() {
    await request('/auth/logout-all', { method: 'POST', authenticated: true });
    this.clearAccessToken();
  },
  async refresh() {
    const result = await request('/auth/refresh', { method: 'POST', authenticated: false, retry: false });
    accessToken = result.data.accessToken;
    currentUser = result.data.user;
    permissionsLoaded = false;
    return result;
  },
  async initialize() {
    if (initializationPromise) return initializationPromise;
    initializationPromise = (async () => {
      try {
        await this.refresh();
        return true;
      } catch {
        this.clearAccessToken();
        return false;
      } finally {
        initializationPromise = null;
      }
    })();
    return initializationPromise;
  },
  async getMe() {
    const result = await request('/auth/me');
    currentUser = result.data.user;
    permissionsLoaded = true;
    return result;
  },
};
