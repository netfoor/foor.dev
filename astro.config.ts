import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://foor.dev',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  build: { format: 'directory', inlineStylesheets: 'never', assets: 'activos' },
  vite: { build: { assetsInlineLimit: 0, sourcemap: false } },
});
