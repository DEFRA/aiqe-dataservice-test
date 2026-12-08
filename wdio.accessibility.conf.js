import { config as baseConfig } from './wdio.conf.js'

// Accessibility-only CDP profile: Desktop Chrome on BrowserStack, one worker
// (Lighthouse uses a single local headless Chromium on port 9222)
const [desktopChrome] = baseConfig.capabilities

export const config = {
  ...baseConfig,
  maxInstances: 1,
  // 'info' logs the full axe-core source on every page, which buries the
  // [accessibility] step lines and test results
  logLevel: 'warn',
  capabilities: [
    {
      ...desktopChrome,
      specs: ['./test/specs/accessibilityTests/accessibilityValidation.js'],
      exclude: []
    }
  ]
}
