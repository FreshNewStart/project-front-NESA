import { auth } from './auth.js';
import { route } from './config.js';

export async function requireAuth(options = {}) {
  await auth.initialize();
  if (!auth.isAuthenticated()) {
    window.location.replace(route('login/'));
    return false;
  }
  if (options.roles?.length && !auth.hasRole(...options.roles)) {
    window.location.replace(route('unauthorized/'));
    return false;
  }
  window.dispatchEvent(new Event('auth:authenticated'));
  return true;
}
