import { config as baseConfig } from './wdio.conf.js'

// Same as wdio.conf.js, but only the mobile BrowserStack device
export const config = {
  ...baseConfig,
  capabilities: baseConfig.capabilities.filter((capability) =>
    capability.specs?.some((spec) => spec.includes('/mobileTests/'))
  )
}
