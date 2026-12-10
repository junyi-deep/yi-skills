import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests/browser',
  use: { baseURL: 'http://127.0.0.1:4385', browserName: 'chromium' },
  webServer: {
    command: 'python3 -m http.server 4385 --bind 127.0.0.1 --directory plugins/yi-ui/assets',
    url: 'http://127.0.0.1:4385/templates/tool-app/',
  },
})
