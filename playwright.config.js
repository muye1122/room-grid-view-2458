import { defineConfig } from '@playwright/test';
import os from 'node:os';
import path from 'node:path';

const port = Number(process.env.PORT || 4173);

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.js',
  timeout: 30000,
  expect: { timeout: 5000 },
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  // Evidence is written outside the source tree so the deliverable stays clean.
  outputDir: path.join(os.tmpdir(), 'room-grid-evidence'),
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    channel: 'msedge',
    headless: true,
    viewport: { width: 1440, height: 960 },
    screenshot: 'off',
    trace: 'off',
    video: 'off'
  },
  webServer: {
    command: 'node server.js',
    url: `http://127.0.0.1:${port}/api/health`,
    reuseExistingServer: !process.env.CI,
    timeout: 30000
  }
});
