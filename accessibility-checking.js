/* global WebSocket */
import {
  init,
  collectLightHouseMetrics,
  collectAxeAccessibilityIssues,
  wcagResult,
  getHtmlReportByCategory,
  getHtmlReportByGuideLine,
  getHtmlPerformanceMetrics
} from 'wcag-js-v2'
import { launch } from 'chrome-launcher'
import fs from 'fs'
import path from 'path'

const reportDirectory = path.join('./reports')

// Lighthouse connects to Chrome on 127.0.0.1:9222. Locally that is the WDIO
// Chrome (--remote-debugging-port=9222). In CDP the browser is on BrowserStack,
// so we launch a local headless Chromium on that port for Lighthouse instead.
const lighthousePort = 9222
let lighthouseChrome

async function isDebugPortOpen() {
  try {
    const res = await fetch(`http://127.0.0.1:${lighthousePort}/json/version`)
    return res.ok
  } catch {
    return false
  }
}

async function startLighthouseChrome() {
  if (await isDebugPortOpen()) return

  const chromeFlags = [
    '--headless=new',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--disable-gpu'
  ]
  if (process.env.HTTP_PROXY) {
    chromeFlags.push(
      `--proxy-server=${process.env.HTTP_PROXY}`,
      '--proxy-bypass-list=<-loopback>'
    )
  }

  lighthouseChrome = await launch({ port: lighthousePort, chromeFlags })
}

// The local Chromium has no session state, so copy the BrowserStack session
// cookies across before each Lighthouse run (journey pages depend on them).
async function syncCookiesToLighthouseChrome() {
  if (!lighthouseChrome) return

  const pageUrl = new URL(await browser.getUrl())
  const cookies = (await browser.getCookies()).map((c) => ({
    name: c.name,
    value: c.value,
    url: pageUrl.origin,
    path: c.path || '/',
    secure: c.secure,
    httpOnly: c.httpOnly,
    ...(c.sameSite && { sameSite: c.sameSite }),
    ...(c.expiry && { expires: c.expiry })
  }))
  if (cookies.length === 0) return

  const res = await fetch(`http://127.0.0.1:${lighthousePort}/json/version`)
  const { webSocketDebuggerUrl } = await res.json()

  await new Promise((resolve, reject) => {
    const ws = new WebSocket(webSocketDebuggerUrl)
    ws.onopen = () =>
      ws.send(
        JSON.stringify({
          id: 1,
          method: 'Storage.setCookies',
          params: { cookies }
        })
      )
    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data)
      if (msg.id !== 1) return
      ws.close()
      msg.error ? reject(new Error(msg.error.message)) : resolve()
    }
    ws.onerror = (err) => reject(err.error || err)
  })
}

// Set LIGHTHOUSE_ENABLED=false to run axe only
const lighthouseEnabled = process.env.LIGHTHOUSE_ENABLED !== 'false'

export async function initialiseAccessibilityChecking() {
  if (!fs.existsSync(reportDirectory)) {
    fs.mkdirSync(reportDirectory)
  }
  // Fail a stuck navigation after 60s rather than hanging until the
  // 300s default (which matches the mocha test timeout)
  await browser.setTimeout({ pageLoad: 60000 })
  if (lighthouseEnabled) {
    await startLighthouseChrome()
  }
  await init(browser)
}

// Runs one analysis step with a log line either side and its own timeout, so
// a hang fails with the step name instead of the generic mocha timeout
async function step(name, timeoutMs, fn) {
  const started = Date.now()
  // eslint-disable-next-line no-console
  console.log(`[accessibility] ${name}: start`)
  let timer
  try {
    await Promise.race([
      fn(),
      new Promise((_resolve, reject) => {
        timer = setTimeout(
          () => reject(new Error(`${name} timed out after ${timeoutMs}ms`)),
          timeoutMs
        )
      })
    ])
  } finally {
    clearTimeout(timer)
    // eslint-disable-next-line no-console
    console.log(`[accessibility] ${name}: end (${Date.now() - started}ms)`)
  }
}

// Same de-duplication and steps as analyse() in wcag-js-v2, split out so
// each step is logged and timed individually
export async function analyseAccessibility(suffix) {
  const visitedUrl = await browser.getUrl()
  const key = suffix?.trim() ? `${visitedUrl}[${suffix.trim()}]` : visitedUrl
  if (wcagResult.visitedPageUrls.has(key)) return
  wcagResult.visitedPageUrls.set(key, await browser.getTitle())
  await browser.setTimeout({ script: 120000 })

  if (lighthouseEnabled) {
    await step('cookie sync', 15000, syncCookiesToLighthouseChrome)
    await step('lighthouse', 180000, () =>
      collectLightHouseMetrics(visitedUrl, key)
    )
  }
  await step('axe', 90000, () => collectAxeAccessibilityIssues(browser, key))
}

export async function stopAccessibilityChecking() {
  if (lighthouseChrome) {
    await lighthouseChrome.kill()
    lighthouseChrome = undefined
  }
}

export async function generateAccessibilityReports(filePrefix) {
  const categoryReport = await getHtmlReportByCategory()
  const guidelineReport = await getHtmlReportByGuideLine()
  const performanceMetrics = await getHtmlPerformanceMetrics()

  if (categoryReport && categoryReport.length > 0) {
    fs.writeFileSync(
      path.join(reportDirectory, `${filePrefix}-accessibility-category.html`),
      categoryReport,
      (err) => {
        if (err) throw err
      }
    )
  }

  if (guidelineReport && guidelineReport.length > 0) {
    fs.writeFileSync(
      path.join(reportDirectory, `${filePrefix}-accessibility-guideline.html`),
      guidelineReport,
      (err) => {
        if (err) throw err
      }
    )
  }
  if (performanceMetrics && performanceMetrics.length > 0) {
    fs.writeFileSync(
      path.join(reportDirectory, `${filePrefix}-performance-metrics.html`),
      performanceMetrics,
      (err) => {
        if (err) throw err
      }
    )
  }
}

export function generateAccessibilityReportIndex() {
  if (!fs.existsSync(reportDirectory)) {
    fs.mkdirSync(reportDirectory, { recursive: true })
    return
  }

  const filenames = fs
    .readdirSync(reportDirectory)
    .filter((f) => f.endsWith('.html') && f !== 'index.html')

  const html = `
        <!DOCTYPE html>
        <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Accessibility Testing Reports</title>
                <style>
                    body {
                        font-family: 'GDS Transport', arial, sans-serif;
                        max-width: 1200px;
                        margin: 0 auto;
                        padding: 20px;
                        background-color: #f8f8f8;
                    }
                    .header {
                        background: #1d70b8;
                        color: white;
                        padding: 20px;
                        border-radius: 8px;
                        margin-bottom: 30px;
                    }
                    .header h1 {
                        margin: 0;
                        font-size: 2rem;
                    }
                    .header p {
                        margin: 10px 0 0 0;
                        opacity: 0.9;
                    }
                    .reports-grid {
                        display: grid;
                        grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
                        gap: 20px;
                        margin-bottom: 30px;
                    }
                    .report-card {
                        background: white;
                        border: 1px solid #dee2e6;
                        border-radius: 8px;
                        padding: 20px;
                        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                        transition: transform 0.2s;
                    }
                    .report-card:hover {
                        transform: translateY(-2px);
                        box-shadow: 0 4px 8px rgba(0,0,0,0.15);
                    }
                    .report-title {
                        font-size: 1.2rem;
                        font-weight: bold;
                        color: #1d70b8;
                        margin-bottom: 10px;
                        text-decoration: none;
                    }
                    .report-title:hover {
                        text-decoration: underline;
                    }
                    .report-type {
                        background: #f0f9ff;
                        color: #1d70b8;
                        padding: 4px 8px;
                        border-radius: 4px;
                        font-size: 0.8rem;
                        font-weight: bold;
                        display: inline-block;
                        margin-bottom: 10px;
                    }
                    .footer {
                        text-align: center;
                        margin-top: 40px;
                        padding: 20px;
                        color: #666;
                        border-top: 1px solid #dee2e6;
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>♿ Accessibility Testing Reports</h1>
                    <p>Generated on ${new Date().toLocaleString()}</p>
                    <p>Total Reports: ${filenames.length}</p>
                </div>
                
                ${
                  filenames.length === 0
                    ? '<div class="report-card"><p>No accessibility reports found. Run tests with the accessibility config to generate reports.</p></div>'
                    : `<div class="reports-grid">
                        ${filenames
                          .map((filename) => {
                            const isCategory = filename.includes('-category')
                            const isGuideline = filename.includes('-guideline')
                            const reportType = isCategory
                              ? 'By Category'
                              : isGuideline
                                ? 'By Guideline'
                                : 'General'
                            const displayName = filename
                              .replace('-accessibility-category.html', '')
                              .replace('-accessibility-guideline.html', '')
                              .replace('.html', '')
                              .replace(/-/g, ' ')
                              .replace(/\b\w/g, (l) => l.toUpperCase())

                            return `
                                <div class="report-card">
                                    <div class="report-type">${reportType}</div>
                                    <a href="${filename}" class="report-title">${displayName}</a>
                                    <p>Click to view detailed accessibility analysis</p>
                                </div>
                            `
                          })
                          .join('')}
                    </div>`
                }
                
                <div class="footer">
                    <p>Generated by WebDriverIO Accessibility Testing Suite</p>
                    <p>Reports are organized by test suite and analysis type</p>
                </div>
            </body>
        </html>
        `
  fs.writeFileSync(path.join(reportDirectory, 'index.html'), html, (err) => {
    if (err) throw err
  })

  // Reports will be copied to Allure directory after Allure report generation
}
