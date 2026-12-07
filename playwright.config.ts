import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, devices } from '@playwright/test';

const root = dirname(fileURLToPath(import.meta.url));
const input = process.env.RIVET_E2E_ORIGIN;
if (!input || !/^http:\/\/127\.0\.0\.1:[1-9]\d{0,4}$/.test(input)) {
  throw new Error('F06_E2E_LOCAL_ORIGIN_REQUIRED: use the isolated static runner');
}
const origin = new URL(input);
if (!origin.port || origin.origin !== input) throw new Error('F06_E2E_ORIGIN_INVALID');

export default defineConfig({
  testDir: join(root, 'tests/e2e'),
  testMatch: '**/*.spec.ts',
  forbidOnly: true,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 15000,
  expect: { timeout: 3000 },
  outputDir: join(root, 'test-results'),
  reporter: [['list'], ['json', { outputFile: join(root, 'test-results', 'foundation-e2e.json') }]],
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        browserName: 'chromium',
        headless: true,
        baseURL: origin.origin + '/build-and-break/',
        serviceWorkers: 'block',
        trace: 'off',
        screenshot: 'off',
        video: 'off',
      },
    },
  ],
});
