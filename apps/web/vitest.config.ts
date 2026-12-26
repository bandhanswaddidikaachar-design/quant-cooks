import { defineConfig } from 'vite'

// Tests run without the Cloudflare plugin from vite.config.ts, which vitest cannot load.
export default defineConfig({ resolve: { tsconfigPaths: true } })
