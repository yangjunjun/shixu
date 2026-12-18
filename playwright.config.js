import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.js',
  timeout: 15000,
  use: {
    baseURL: 'http://127.0.0.1:8080',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
  },
  webServer: { command: 'node scripts/build.js --serve', url: 'http://127.0.0.1:8080' },
})
