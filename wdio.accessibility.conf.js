import { config as baseConfig } from './wdio.conf.js'

// Accessibility-only CDP profile: Desktop Chrome on BrowserStack, one worker
// (Lighthouse uses a single local headless Chromium on port 9222)
const [desktopChrome] = baseConfig.capabilities

// Test Observability's per-test hooks stalled for the full mocha timeout after
// the first page (its uploads carry the axe/Lighthouse output). The
// accessibility reports are written to ./reports, so it isn't needed here.
const services = baseConfig.services.map(([name, options]) =>
  name === 'browserstack'
    ? [name, { ...options, testObservability: false }]
    : [name, options]
)

export const config = {
  ...baseConfig,
  services,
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
