import { config as baseConfig } from './wdio.conf.js'

// Accessibility-only CDP profile: Desktop Chrome on BrowserStack, one worker
// (Lighthouse uses a single local headless Chromium on port 9222)
const [desktopChrome] = baseConfig.capabilities

export const config = {
  ...baseConfig,
  maxInstances: 1,
  capabilities: [
    {
      ...desktopChrome,
      specs: ['./test/specs/accessibilityTests/accessibilityValidation.js'],
      exclude: []
    }
  ]
}
