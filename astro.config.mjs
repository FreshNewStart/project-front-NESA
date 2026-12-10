import { defineConfig } from 'astro/config';

const base = (process.env.PUBLIC_APP_BASE_PATH || '/').trim();

export default defineConfig({
  output: 'static',
  site: 'https://FreshNewStart.github.io',
  base: base.startsWith('/') ? base : `/${base}`,
  build: { format: 'directory' },
  vite: { envPrefix: 'PUBLIC_' },
});
