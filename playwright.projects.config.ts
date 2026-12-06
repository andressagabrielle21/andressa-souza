import { defineConfig } from '@playwright/test'
import base from './playwright.config'

const baseURL = 'http://127.0.0.1:3101'

export default defineConfig({
  ...base,
  testIgnore: [],
  testMatch: '**/projects.spec.ts',
  outputDir: './test-results/projects',
  expect: { timeout: 15_000 },
  timeout: 60_000,
  workers: 2,
  use: { ...base.use, baseURL },
  webServer: {
    command: 'npm run dev -- --hostname 127.0.0.1 --port 3101',
    env: { PLAYWRIGHT_PROJECTS: '1', GITHUB_TOKEN: '' },
    url: baseURL,
    timeout: 90_000,
  },
})
