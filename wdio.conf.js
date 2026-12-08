import fs from 'node:fs'
import { Agent, Dispatcher, ProxyAgent, setGlobalDispatcher } from 'undici'
import { bootstrap } from 'global-agent'
const debug = process.env.DEBUG
const oneHour = 60 * 60 * 1000

// Lighthouse's logger calls performance.clearMarks() after every audit, which
// deletes the marks the BrowserStack service's PerformanceTester relies on. Its
// next hook then throws inside a promise that never settles, hanging each test
// until the mocha timeout. This only disables BrowserStack's internal SDK timing.
process.env.BROWSERSTACK_SDK_INSTRUMENTATION = 'false'

// for browserstack
const proxyAgent = new ProxyAgent({
  uri: process.env.HTTP_PROXY
})

// Everything goes through the proxy as before, except loopback, so Lighthouse
// can reach the local headless Chromium on 127.0.0.1:9222
const loopbackHosts = new Set(['localhost', '127.0.0.1', '[::1]'])
const directAgent = new Agent()

class LoopbackBypassDispatcher extends Dispatcher {
  dispatch(opts, handler) {
    const { hostname } = new URL(opts.origin)
    const agent = loopbackHosts.has(hostname) ? directAgent : proxyAgent
    return agent.dispatch(opts, handler)
  }

  close() {
    return Promise.all([proxyAgent.close(), directAgent.close()])
  }

  destroy(err) {
    return Promise.all([proxyAgent.destroy(err), directAgent.destroy(err)])
  }
}

setGlobalDispatcher(new LoopbackBypassDispatcher())
bootstrap()
global.GLOBAL_AGENT.HTTP_PROXY = process.env.HTTP_PROXY
global.GLOBAL_AGENT.NO_PROXY = 'localhost,127.0.0.1'

export const config = {
  //
  // ====================
  // Runner Configuration
  // ====================
  // WebdriverIO supports running e2e tests as well as unit and component tests.
  runner: 'local',
  //
  // Set a base URL in order to shorten url command calls. If your `url` parameter starts
  // with `/`, the base url gets prepended, not including the path portion of your baseUrl.
  // If your `url` parameter starts without a scheme or `/` (like `some/path`), the base url
  // gets prepended directly.
  baseUrl: `https://aqie-dataselector-frontend.${process.env.ENVIRONMENT}.cdp-int.defra.cloud`,

  // connection to browserstack
  user: process.env.BROWSERSTACK_USER,
  key: process.env.BROWSERSTACK_KEY,

  services: [
    [
      'browserstack',
      {
        testObservability: true, // Disable if you do not want to use the browserstack test observer functionality
        testObservabilityOptions: {
          user: process.env.BROWSERSTACK_USER,
          key: process.env.BROWSERSTACK_KEY,
          projectName: 'aiqe-dataservice-test',
          buildName: `test-run-${process.env.ENVIRONMENT}`
        },
        acceptInsecureCerts: true,
        forceLocal: false,
        browserstackLocal: true,
        opts: {
          proxyHost: 'localhost',
          proxyPort: 3128
        }
      }
    ]
  ],

  // Tests to run (fallback if a capability doesn't define its own specs)
  specs: ['./test/specs/**/*.js'],
  // Let capability-level specs filter tests; no global excludes needed
  exclude: [],
  maxInstances: 2,
  // for browserstack
  commonCapabilities: {
    'bstack:options': {
      buildName: 'browserstack-build-1' // configure as required
    }
  },

  // Capabilities: all runs go through BrowserStack now (no CDP prod sidecar)
  capabilities: [
    // Desktop Chrome on Windows via BrowserStack
    {
      browserName: 'Chrome',
      browserVersion: '155.0.8059.80',
      'bstack:options': {
        os: 'Windows',
        osVersion: '11',
        local: true,
        // Max allowed. Lighthouse audits run outside this session, so it sits
        // idle for each page audit; the 90s default ends the session early
        idleTimeout: 300
      },
      specs: [
        './test/specs/regressionCreateACustomDataSet/*.js',
        './test/specs/regressionSearchByLocation/*.js',
        './test/specs/downloadTest/*.js',
        './test/specs/maps/mapsValidation.js',
        './test/specs/graphs/graphsValidation.js'
      ],
      exclude: [
        './test/specs/regressionCreateACustomDataSet/errorScenarios.js',
        './test/specs/apiTests/apiValidation.js',
        './test/specs/citizen/UKAirApiDataComparison.js',
        './test/specs/disableJavascriptTests/noJavascriptValidation.js',
        './test/specs/maps/mapsMobileValidation.js',
        './test/specs/accessibilityTests/accessibilityValidation.js'
      ]
    },
    // Tablet: iPad Air 5 (iOS Safari)
    {
      browserName: 'chromium',
      'bstack:options': {
        deviceName: 'iPad Air 5',
        osVersion: '26',
        realMobile: false,
        local: true
      },
      specs: ['./test/specs/tabletTests/tabletHappyPath.js']
    },
    // Mobile: iPhone 15 (iOS Safari)
    {
      browserName: 'safari',
      'bstack:options': {
        deviceName: 'iPhone 15',
        osVersion: '26',
        realMobile: false,
        local: true
      },
      specs: ['./test/specs/mobileTests/mobileHappyPath.js']
    }
  ],

  execArgv: [],

  logLevel: 'info',

  // Number of failures before the test suite bails.
  bail: 0,
  waitforTimeout: 30000,
  waitforInterval: 200,
  connectionRetryTimeout: 120000,
  connectionRetryCount: 3,
  framework: 'mocha',

  reporters: [
    [
      // Spec reporter provides rolling output to the logger so you can see it in-progress
      'spec',
      {
        addConsoleLogs: true,
        realtimeReporting: true,
        color: false
      }
    ],
    [
      // Allure is used to generate the final HTML report
      'allure',
      {
        outputDir: 'allure-results'
      }
    ]
  ],

  // Options to be passed to Mocha.
  // See the full list at http://mochajs.org/
  mochaOpts: {
    ui: 'bdd',
    timeout: debug ? oneHour : 300000
  },
  //
  // =====
  // Hooks
  // =====
  // WebdriverIO provides several hooks you can use to interfere with the test process in order to enhance
  // it and to build services around it. You can either apply a single function or an array of
  // methods to it. If one of them returns with a promise, WebdriverIO will wait until that promise got
  // resolved to continue.
  /**
   * Gets executed once before all workers get launched.
   * @param {object} config wdio configuration object
   * @param {Array.<Object>} capabilities list of capabilities details
   */
  // onPrepare: function (config, capabilities) {},
  /**
   * Gets executed before a worker process is spawned and can be used to initialise specific service
   * for that worker as well as modify runtime environments in an async fashion.
   * @param  {string} cid      capability id (e.g 0-0)
   * @param  {object} caps     object containing capabilities for session that will be spawn in the worker
   * @param  {object} specs    specs to be run in the worker process
   * @param  {object} args     object that will be merged with the main configuration once worker is initialized
   * @param  {object} execArgv list of string arguments passed to the worker process
   */
  // onWorkerStart: function (cid, caps, specs, args, execArgv) {},
  /**
   * Gets executed just after a worker process has exited.
   * @param  {string} cid      capability id (e.g 0-0)
   * @param  {number} exitCode 0 - success, 1 - fail
   * @param  {object} specs    specs to be run in the worker process
   * @param  {number} retries  number of retries used
   */
  // onWorkerEnd: function (cid, exitCode, specs, retries) {},
  /**
   * Gets executed just before initialising the webdriver session and test framework. It allows you
   * to manipulate configurations depending on the capability or spec.
   * @param {object} config wdio configuration object
   * @param {Array.<Object>} capabilities list of capabilities details
   * @param {Array.<String>} specs List of spec file paths that are to be run
   * @param {string} cid worker id (e.g. 0-0)
   */
  // beforeSession: function (config, capabilities, specs, cid) {},
  /**
   * Gets executed before test execution begins. At this point you can access to all global
   * variables like `browser`. It is the perfect place to define custom commands.
   * @param {Array.<Object>} capabilities list of capabilities details
   * @param {Array.<String>} specs        List of spec file paths that are to be run
   * @param {object}         browser      instance of created browser/device session
   */
  // before: function (capabilities, specs) {},
  /**
   * Runs before a WebdriverIO command gets executed.
   * @param {string} commandName hook command name
   * @param {Array} args arguments that command would receive
   */
  // beforeCommand: function (commandName, args) {},
  /**
   * Hook that gets executed before the suite starts
   * @param {object} suite suite details
   */
  // beforeSuite: function (suite) {},
  /**
   * Function to be executed before a test (in Mocha/Jasmine) starts.
   */
  // beforeTest: function (test, context) {},
  /**
   * Hook that gets executed _before_ a hook within the suite starts (e.g. runs before calling
   * beforeEach in Mocha)
   */
  // beforeHook: function (test, context) {},
  /**
   * Hook that gets executed _after_ a hook within the suite starts (e.g. runs after calling
   * afterEach in Mocha)
   */
  // afterHook: function (
  //   test,
  //   context,
  //   { error, result, duration, passed, retries }
  // ) {},
  /**
   * Function to be executed after a test (in Mocha/Jasmine only)
   * @param {object}  test             test object
   * @param {object}  context          scope object the test was executed with
   * @param {Error}   result.error     error object in case the test fails, otherwise `undefined`
   * @param {*}       result.result    return object of test function
   * @param {number}  result.duration  duration of test
   * @param {boolean} result.passed    true if test has passed, otherwise false
   * @param {object}  result.retries   information about spec related retries, e.g. `{ attempts: 0, limit: 0 }`
   */
  afterTest: async function (
    test,
    context,
    { error, result, duration, passed, retries }
  ) {
    if (error) {
      await browser.takeScreenshot()
    }
  },

  /**
   * Hook that gets executed after the suite has ended
   * @param {object} suite suite details
   */
  // afterSuite: function (suite) {},
  /**
   * Runs after a WebdriverIO command gets executed
   * @param {string} commandName hook command name
   * @param {Array} args arguments that command would receive
   * @param {number} result 0 - command success, 1 - command error
   * @param {object} error error object if any
   */
  // afterCommand: function (commandName, args, result, error) {},
  /**
   * Gets executed after all tests are done. You still have access to all global variables from
   * the test.
   * @param {number} result 0 - test pass, 1 - test fail
   * @param {Array.<Object>} capabilities list of capabilities details
   * @param {Array.<String>} specs List of spec file paths that ran
   */
  // after: function (result, capabilities, specs) {},
  /**
   * Gets executed right after terminating the webdriver session.
   * @param {object} config wdio configuration object
   * @param {Array.<Object>} capabilities list of capabilities details
   * @param {Array.<String>} specs List of spec file paths that ran
   */
  // afterSession: function (config, capabilities, specs) {},
  /**
   * Gets executed after all workers got shut down and the process is about to exit. An error
   * thrown in the onComplete hook will result in the test run failing.
   * @param {object} exitCode 0 - success, 1 - fail
   * @param {object} config wdio configuration object
   * @param {Array.<Object>} capabilities list of capabilities details
   * @param {<Object>} results object containing test results
   */
  onComplete: function (exitCode, config, capabilities, results) {
    // !Do Not Remove! Required for test status to show correctly in portal.
    if (results?.failed && results.failed > 0) {
      fs.writeFileSync('FAILED', JSON.stringify(results))
    }
  }
  /**
   * Gets executed when a refresh happens.
   * @param {string} oldSessionId session ID of the old session
   * @param {string} newSessionId session ID of the new session
   */
  // onReload: function (oldSessionId, newSessionId) {}
}
