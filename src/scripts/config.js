const configuredApi = import.meta.env.PUBLIC_API_URL || 'http://localhost:5000';
const configuredBase = import.meta.env.PUBLIC_APP_BASE_PATH || '/';

function normalizeBase(value) {
  const withLeadingSlash = value.startsWith('/') ? value : `/${value}`;
  return withLeadingSlash === '/' ? '/' : `${withLeadingSlash.replace(/\/+$/, '')}/`;
}

export const config = {
  apiUrl: configuredApi.replace(/\/+$/, ''),
  apiBasePath: '/api/v1',
  basePath: normalizeBase(configuredBase),
  appName: 'Boilerplate',
};

export function route(path = '') {
  const clean = path.replace(/^\/+/, '');
  return `${config.basePath}${clean}`;
}
