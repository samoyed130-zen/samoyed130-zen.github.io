import { defineConfig } from '@playwright/test';

// 手元ではEdge、CIではPlaywrightのChromiumを使う。事前に npm run build が必要。
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4399',
    channel: process.env.CI ? undefined : 'msedge',
  },
  webServer: {
    command: 'npm run preview -- --port 4399',
    url: 'http://localhost:4399/',
    reuseExistingServer: false,
  },
});
