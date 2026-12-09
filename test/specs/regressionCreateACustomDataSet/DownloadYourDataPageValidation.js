import startNowPage from '../../page-objects/startnowpage.js'
// import cookieBanner from '~/test/page-objects/citizens/cookieBanner.js'
import { browser, expect } from '@wdio/globals'
import fs from 'node:fs'
import path from 'node:path'
// import createLogger from 'helpers/logger'
import { execSync } from 'node:child_process'
import common from '../../page-objects/common.js'
import hubPage from '../../page-objects/hubPage.js'
import customselectionPage from '../../page-objects/customSelectionsPage.js'
import addPollutantPage from '../../page-objects/addPollutantPage.js'
import addYearPage from '../../page-objects/addYearPage.js'
import addLocationPage from '../../page-objects/addLocationPage.js'
import DownloadYourDataPage from '../../page-objects/DownloadYourDataPage.js'
import {
  isBrowserStackSession,
  syncBrowserStackDownloads
} from '../../helpers/browserstackDownloads.js'

// Some download endpoints serve a zip archive without a .zip extension
// (e.g. a .tmp file or no extension at all). Detect zip archives by their
// 'PK' signature bytes so these are still extracted correctly, regardless
// of the extension Chrome happened to save the file with.
const isZipFileBySignature = (fullPath) => {
  try {
    const fd = fs.openSync(fullPath, 'r')
    const buffer = Buffer.alloc(4)
    fs.readSync(fd, buffer, 0, 4, 0)
    fs.closeSync(fd)
    return buffer[0] === 0x50 && buffer[1] === 0x4b
  } catch {
    return false
  }
}

describe('Download Your Data page validation AQD-889', () => {
  it('content, titles and styling', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()

    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()
    await addPollutantPage.addPollutant('Particulate matter (PM10)')
    await common.continueButton.click()

    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearOption.click()
    await addYearPage.getAnyYearInput.setValue('2025')
    await addYearPage.continueButton.click()

    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandOption.click()
    await addLocationPage.getLocationContinueButton.click()

    await customselectionPage.getContinueButton.click()
    await common.legalWait()

    const pageContent =
      await DownloadYourDataPage.getDownloadYourDataPageContent.getText()
    const expectedContent = `Download your data
File format and metadata
Near real-time data from Defra
Near real-time data from Defra
This data is automatically measured and published every hour.
Automatic Urban and Rural Network (AURN)
The most reliable air pollution data in the UK. Provides hourly measurements of fine particulate matter (PM2.5), particulate matter (PM10), nitrogen dioxide (NO2), nitric oxide (NO), nitrogen oxides as nitrogen dioxide (NOx), ozone (O3), sulphur dioxide (SO2) and carbon monoxide (CO).
127 stations available
Download hourly data
(Visual only)`
    await expect(pageContent).toMatch(expectedContent)
    await DownloadYourDataPage.getFileFormatDropDownLink.click()
    await common.legalWait()
    const fileFormatInfo =
      await DownloadYourDataPage.getFileFormatInformation.getText()
    const expectedFileFormatInfo = `File format
This data will download in a long format (CSV).
Data in a long format is stacked vertically.
Metadata
These files could contain the following metadata:
name of monitoring station
site type
site ID
map coordinates
local authority
region
instrument type
inlet height`
    await expect(fileFormatInfo).toMatch(expectedFileFormatInfo)

    const DownloadYourDataHeading = [
      await DownloadYourDataPage.getDownloadYourDataHeading
    ]

    const DownloadYourDataHeadingProperties = [
      'margin-bottom',
      'font-size',
      'line-height',
      'color',
      'font-family',
      'font-weight'
    ]

    for (const element of DownloadYourDataHeading) {
      const styles = await common.getStyles(
        element,
        DownloadYourDataHeadingProperties
      )
      expect(styles['margin-bottom']).toBe('30px')
      expect(styles['font-size']).toBe('36px')
      expect(styles['line-height']).toBe('40px')
      expect(styles.color).toBe('rgb(11, 12, 12)')
      expect(styles['font-family']).toBe('"GDS Transport", arial, sans-serif')
      expect(styles['font-weight']).toBe('700')
    }

    const getFileFormatDropDownLink = [
      await DownloadYourDataPage.getFileFormatDropDownLink
    ]

    const getFileFormatDropDownLinkProperties = [
      'color',
      'font-family',
      'font-size',
      'line-height',
      'font-weight'
    ]

    for (const element of getFileFormatDropDownLink) {
      const styles = await common.getStyles(
        element,
        getFileFormatDropDownLinkProperties
      )
      expect(['rgb(29, 112, 184)', 'rgb(11, 12, 12)']).toContain(
        styles.color.trim().toLowerCase()
      )
      expect(styles['font-family']).toBe('"GDS Transport", arial, sans-serif')
      expect(styles['font-size']).toBe('19px')
      expect(styles['line-height']).toBe('25px')
      expect(styles['font-weight']).toBe('400')
    }

    const DownloadYourDataH2Heading = [
      await DownloadYourDataPage.getSubTitlesStyles
    ]

    const DownloadYourDataH2HeadingProperties = [
      'margin-bottom',
      'font-size',
      'line-height',
      'color',
      'font-family',
      'font-weight'
    ]

    for (const element of DownloadYourDataH2Heading) {
      const styles = await common.getStyles(
        element,
        DownloadYourDataH2HeadingProperties
      )
      expect(styles['margin-bottom']).toBe('20px')
      expect(styles['font-size']).toBe('24px')
      expect(styles['line-height']).toBe('30px')
      expect(styles.color).toBe('rgb(11, 12, 12)')
      expect(styles['font-family']).toBe('"GDS Transport", arial, sans-serif')
      expect(styles['font-weight']).toBe('700')
    }

    const DownloadYourDataH3Heading = [
      await DownloadYourDataPage.getH3HeadingStyles
    ]

    const DownloadYourDataH3HeadingProperties = [
      'margin-bottom',
      'font-size',
      'line-height',
      'color',
      'font-family',
      'font-weight'
    ]

    for (const element of DownloadYourDataH3Heading) {
      const styles = await common.getStyles(
        element,
        DownloadYourDataH3HeadingProperties
      )
      expect(styles['margin-bottom']).toBe('20px')
      expect(styles['font-size']).toBe('19px')
      expect(styles['line-height']).toBe('25px')
      expect(styles.color).toBe('rgb(11, 12, 12)')
      expect(styles['font-family']).toBe('"GDS Transport", arial, sans-serif')
      expect(styles['font-weight']).toBe('700')
    }

    const DownloadYourDataParagraphStyles = [
      await DownloadYourDataPage.getParagraphStyles
    ]

    const DownloadYourDataParagraphProperties = [
      'margin-bottom',
      'font-size',
      'line-height',
      'color',
      'font-family',
      'font-weight'
    ]

    for (const element of DownloadYourDataParagraphStyles) {
      const styles = await common.getStyles(
        element,
        DownloadYourDataParagraphProperties
      )
      expect(styles['margin-bottom']).toBe('25px')
      expect(styles['font-size']).toBe('19px')
      expect(styles['line-height']).toBe('25px')
      expect(styles.color).toBe('rgb(11, 12, 12)')
      expect(styles['font-family']).toBe('"GDS Transport", arial, sans-serif')
      expect(styles['font-weight']).toBe('400')
    }

    const getNumberOfStationsAvailable = [
      await DownloadYourDataPage.getNumberOfStationsAvailable
    ]

    const getNumberOfStationsAvailableProperties = [
      'margin-bottom',
      'margin-top',
      'font-size',
      'line-height',
      'color',
      'font-family',
      'font-weight',
      'padding',
      'background-color',
      'border-left'
    ]

    for (const element of getNumberOfStationsAvailable) {
      const styles = await common.getStyles(
        element,
        getNumberOfStationsAvailableProperties
      )
      expect(styles['margin-bottom']).toBe('15px')
      expect(styles['margin-top']).toBe('5px')
      expect(styles['font-size']).toBe('19px')
      expect(styles['line-height']).toBe('25px')
      expect(styles.color).toBe('rgb(11, 12, 12)')
      expect(styles['font-family']).toBe('"GDS Transport", arial, sans-serif')
      expect(styles['font-weight']).toBe('400')
      expect(styles.padding).toBe('15px')
      expect(styles['background-color']).toBe('rgb(212, 250, 226)')
      expect(styles['border-left']).toBe('10px solid rgb(0, 112, 61)')
    }

    const DownloadHourlyDataButton = [
      await DownloadYourDataPage.getDownloadAURNDataButton
    ]

    const getDownloadHourlyDataButtonProperties = [
      'font-size',
      'line-height',
      'font-family',
      'background-color',
      'border',
      'color',
      'font-weight',
      'margin',
      'outline',
      'padding',
      'margin-bottom'
    ]

    for (const element of DownloadHourlyDataButton) {
      const styles = await common.getStyles(
        element,
        getDownloadHourlyDataButtonProperties
      )
      expect(styles['font-size']).toBe('16px')
      expect(styles['line-height']).toBe('20px')
      expect(styles['font-family']).toBe('"GDS Transport", arial, sans-serif')
      expect(styles['background-color']).toBe('rgb(255, 255, 255)')
      expect(styles.border).toBe('1px solid rgb(177, 180, 182)')
      expect(styles.color).toBe('rgb(11, 12, 12)')
      expect(styles['font-weight']).toBe('400')
      expect(styles.margin).toBe('0px 0px 15px')
      expect(styles.outline).toBe('rgba(0, 0, 0, 0) solid 3px')
      expect(styles.padding).toBe('9px 10px 10px')
      expect(styles['margin-bottom']).toBe('15px')
    }
  })

  it('links', async () => {
    await DownloadYourDataPage.getFileFormatDropDownLink.click()
    await common.legalWait()
    const hiddenContent = await DownloadYourDataPage.getFileFormatInformation
    await common.notDisplayed(hiddenContent)

    await common.getBackLink.click()
    await common.legalWait()
    const currentUrl = await browser.getUrl()
    await expect(currentUrl).toContain('customdataset')
  })

  it(`download data not working AQD-1070, 
    AQD-1063 defect - download pm2.5 after downloading pm10, 
    AQD-1047 defect - back button disappears after user downloads data
    AQD-1103 -  Display a download notification`, async () => {
    // download data not working AQD-1070
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()
    await addPollutantPage.addPollutant('PM10')
    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getScotlandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getYearToDateOption.click()
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()

    // Ensure downloads directory is clean before validating download
    const DOWNLOAD_DIR = path.resolve(process.cwd(), 'downloads')
    try {
      fs.rmSync(DOWNLOAD_DIR, { recursive: true, force: true })
    } catch {}
    fs.mkdirSync(DOWNLOAD_DIR, { recursive: true })
    const browserStackRun =
      isBrowserStackSession() ||
      Boolean(process.env.BROWSERSTACK_USER && process.env.BROWSERSTACK_KEY)

    await DownloadYourDataPage.getDownloadAURNDataButton.click()
    const downloadNotification = await DownloadYourDataPage.getDownloadProgress
    const downloadNotificationisDisplayed =
      await downloadNotification.isDisplayed()
    await expect(downloadNotificationisDisplayed).toBe(true)

    // Wait until a non-empty file (not .crdownload) appears in downloads.
    // On BrowserStack, syncBrowserStackDownloads first pulls any remotely
    // downloaded files into DOWNLOAD_DIR via the Automate REST API; it is
    // a no-op when running locally.
    if (browserStackRun) {
      await syncBrowserStackDownloads(DOWNLOAD_DIR)
    } else {
      await browser.waitUntil(
        async () => {
          try {
            await syncBrowserStackDownloads(DOWNLOAD_DIR)
            if (isBrowserStackSession()) return true
            const files = fs
              .readdirSync(DOWNLOAD_DIR)
              .filter((f) => !f.endsWith('.crdownload'))
            if (files.length === 0) return false
            const fullPath = path.join(DOWNLOAD_DIR, files[0])
            const size = fs.statSync(fullPath).size
            return size > 0
          } catch {
            return false
          }
        },
        {
          timeout: 240000,
          interval: 500,
          timeoutMsg: 'No downloaded file detected in downloads within 240s'
        }
      )
    }

    // Optional: basic assertion that at least one file exists
    const finalFiles = fs
      .readdirSync(DOWNLOAD_DIR)
      .filter((f) => !f.endsWith('.crdownload'))
    if (!browserStackRun) {
      expect(finalFiles.length).toBeGreaterThan(0)
    }

    // AQD-1047 defect - back button disappears after user downloads data
    await common.legalWait()
    const isBackLinkDisplayed = await common.getBackLink.isDisplayed()
    await expect(isBackLinkDisplayed).toBe(true)

    // AQD-1063 defect - automatic download for pm2.5 after downloading pm10
    await common.getBackLink.click()
    await customselectionPage.getChangePollutantLink.click()
    await addPollutantPage.getFirstAddedPollutantRemoveLink.click()
    await addPollutantPage.getAddPollutantOption.click()
    await addPollutantPage.addPollutant('Fine particulate matter (PM2.5)')
    await common.continueButton.click()
    await customselectionPage.getContinueButton.click()
    await common.legalWait()
    // AQD-1063: Verify download loading container is NOT displayed (no auto-download)
    const loadingContainer = await DownloadYourDataPage.getDownloadProgress
    const isDisplayed = await loadingContainer.isDisplayed()
    await expect(isDisplayed).toBe(false)
    await common.getBackLink.click()
  })

  it(`AQD-885 No Stations Available - Validation
      AQD-1292 change year error link not working`, async () => {
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getScotlandCheckbox.click()
    await addLocationPage.getNorthernIrelandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearOption.click()
    await addYearPage.getAnyYearInput.setValue('1975')
    await addYearPage.continueButton.click()

    const errorSummaryMessage =
      await customselectionPage.getNoDataAvailableErrorSummaryMessage.getText()
    const expectedErrorSummaryMessage = `There is a problem
No monitoring stations are available for your selection. Please try:
Change time period
Change location`
    await expect(errorSummaryMessage).toMatch(expectedErrorSummaryMessage)

    const changeYearErrorMessage = await common
      .errorSummaryItemByText('Change time period')
      .getText()
    const changeYearErrorLink =
      await common.errorSummaryItemByText('Change time period')
    const expectedChangeYearErrorMessage = 'Change time period'
    await expect(changeYearErrorMessage).toMatch(expectedChangeYearErrorMessage)
    await changeYearErrorLink.click()
    const changeYearUrl = await browser.getUrl()
    await expect(changeYearUrl).toContain('year-aurn/change')
    await common.getBackLink.click()

    const changeLocationErrorMessage = await common
      .errorSummaryItemByText('Change location')
      .getText()
    const changeLocationErrorLink =
      await common.errorSummaryItemByText('Change location')
    const expectedChangeLocationErrorMessage = 'Change location'
    await expect(changeLocationErrorMessage).toMatch(
      expectedChangeLocationErrorMessage
    )
    await changeLocationErrorLink.click()
    const changeLocationUrl = await browser.getUrl()
    await expect(changeLocationUrl).toContain('location-aurn/change')
    await common.getBackLink.click()

    await customselectionPage.getContinueButton.click()

    const errorSummaryMessage2 =
      await customselectionPage.getNoDataAvailableErrorSummaryMessage.getText()
    const expectedErrorSummaryMessage2 = `There is a problem
No monitoring stations are available for your selection. Please try:
Change time period
Change location`
    await expect(errorSummaryMessage2).toMatch(expectedErrorSummaryMessage2)

    const changeYearErrorMessage2 = await common
      .errorSummaryItemByText('Change time period')
      .getText()
    const changeYearErrorLink2 =
      await common.errorSummaryItemByText('Change time period')
    const expectedChangeYearErrorMessage2 = 'Change time period'
    await expect(changeYearErrorMessage2).toMatch(
      expectedChangeYearErrorMessage2
    )
    await changeYearErrorLink2.click()
    const changeYearUrl2 = await browser.getUrl()
    await expect(changeYearUrl2).toContain('year-aurn/change')
    await common.getBackLink.click()

    const changeLocationErrorMessage2 = await common
      .errorSummaryItemByText('Change location')
      .getText()
    const changeLocationErrorLink2 =
      await common.errorSummaryItemByText('Change location')
    const expectedChangeLocationErrorMessage2 = 'Change location'
    await expect(changeLocationErrorMessage2).toMatch(
      expectedChangeLocationErrorMessage2
    )
    await changeLocationErrorLink2.click()
    const changeLocationUrl2 = await browser.getUrl()
    await expect(changeLocationUrl2).toContain('location-aurn/change')
    await common.getBackLink.click()
  })

  it('AQD-1195 - Rural NO₂ Network Download your data', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()
    await addPollutantPage.addPollutant('nitrogen dioxide')
    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getNorthernIrelandCheckbox.click()
    await addLocationPage.getScotlandCheckbox.click()
    await addLocationPage.getWalesCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getYearToDateOption.click()
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()

    await DownloadYourDataPage.getOtherDataFromDefraTab.click()
    const pageContent =
      await DownloadYourDataPage.getDownloadYourDataPageContent.getText()
    const expectedContent = `Download your data
File format and metadata
Near real-time data from Defra
Other data from Defra
Other data from Defra
Data is measured hourly, weekly or monthly depending on the network.
UKEAP - Rural NO2 Network
Monitors NO2 in rural locations. Part of the UK Eutrophying and Acidifying Atmospheric Pollutants (UKEAP) Network that monitors long-term pollutant trends in rural and remote locations.
25 stations available
Download data
(Visual only)`
    await expect(pageContent).toMatch(expectedContent)

    const isDownloadDataButtonDisplayed =
      await DownloadYourDataPage.getDownloadDataButton.isDisplayed()
    await expect(isDownloadDataButtonDisplayed).toBe(true)

    const isAvailableStationsTagDisplayed =
      await DownloadYourDataPage.getNoNAURNAvailableStationsTag.isDisplayed()
    await expect(isAvailableStationsTagDisplayed).toBe(true)

    const DOWNLOAD_DIR = path.resolve(process.cwd(), 'downloads')
    try {
      fs.rmSync(DOWNLOAD_DIR, { recursive: true, force: true })
    } catch {}
    fs.mkdirSync(DOWNLOAD_DIR, { recursive: true })

    await DownloadYourDataPage.getDownloadDataButton.click()
    const downloadNotification = await DownloadYourDataPage.getDownloadProgress
    const downloadNotificationisDisplayed =
      await downloadNotification.isDisplayed()
    await expect(downloadNotificationisDisplayed).toBe(true)

    const browserStackRun =
      isBrowserStackSession() ||
      Boolean(process.env.BROWSERSTACK_USER && process.env.BROWSERSTACK_KEY)

    if (browserStackRun) {
      await syncBrowserStackDownloads(DOWNLOAD_DIR)
    } else {
      await browser.waitUntil(
        async () => {
          try {
            await syncBrowserStackDownloads(DOWNLOAD_DIR)
            if (isBrowserStackSession()) return true
            const files = fs
              .readdirSync(DOWNLOAD_DIR)
              .filter((f) => !f.endsWith('.crdownload'))
            if (files.length === 0) return false
            const fullPath = path.join(DOWNLOAD_DIR, files[0])
            const size = fs.statSync(fullPath).size
            return size > 0
          } catch {
            return false
          }
        },
        {
          timeout: 240000,
          interval: 500,
          timeoutMsg: 'No downloaded file detected in downloads within 240s'
        }
      )
    }

    // Optional: basic assertion that at least one file exists
    const finalFiles = fs
      .readdirSync(DOWNLOAD_DIR)
      .filter((f) => !f.endsWith('.crdownload'))
    if (!browserStackRun) {
      expect(finalFiles.length).toBeGreaterThan(0)
    }
  })

  it('Display 0 stations available for networks with 0 stations, when data is available for other networks', async () => {
    // has data for aurn but no data for non-aurn
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()
    await addPollutantPage.addPollutant('nitrogen dioxide')
    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('1986')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()

    const AurnAvailableStationsTag =
      await DownloadYourDataPage.getNumberOfStationsAvailable
    const AurnAvailableStationsTagText =
      await AurnAvailableStationsTag.getText()
    const expectedAurnAvailableStationsTagText = `2 stations available`
    await expect(AurnAvailableStationsTagText).toBe(
      expectedAurnAvailableStationsTagText
    )

    const AurnAvailableStationsTagcolour = [
      await DownloadYourDataPage.getNumberOfStationsAvailable
    ]

    const AurnAvailableStationsTagcolourProperties = [
      'background-color',
      'border-left',
      'color'
    ]

    for (const element of AurnAvailableStationsTagcolour) {
      const styles = await common.getStyles(
        element,
        AurnAvailableStationsTagcolourProperties
      )
      expect(styles['background-color']).toBe('rgb(212, 250, 226)')
      expect(styles['border-left']).toBe('10px solid rgb(0, 112, 61)')
      expect(styles.color).toBe('rgb(11, 12, 12)')
    }

    await DownloadYourDataPage.getOtherDataFromDefraTab.click()
    const UKEAPRuralNO2NetworkAvailableStationsTag =
      await DownloadYourDataPage.getNoStationsAvailable
    const UKEAPRuralNO2NetworkAvailableStationsTagText =
      await UKEAPRuralNO2NetworkAvailableStationsTag.getText()
    const expectedUKEAPRuralNO2NetworkAvailableStationsTagText = `0 stations available`
    await expect(UKEAPRuralNO2NetworkAvailableStationsTagText).toBe(
      expectedUKEAPRuralNO2NetworkAvailableStationsTagText
    )

    const UKEAPRuralNO2NetworkNoAvailableStationsTagcolour = [
      await DownloadYourDataPage.getNoStationsAvailable
    ]

    const UKEAPRuralNO2NetworkNoAvailableStationsTagcolourProperties = [
      'background-color',
      'border-left',
      'color'
    ]

    for (const element of UKEAPRuralNO2NetworkNoAvailableStationsTagcolour) {
      const styles = await common.getStyles(
        element,
        UKEAPRuralNO2NetworkNoAvailableStationsTagcolourProperties
      )
      expect(styles['background-color']).toBe('rgb(249, 226, 215)')
      expect(styles['border-left']).toBe('10px solid rgb(244, 119, 56)')
      expect(styles.color).toBe('rgb(11, 12, 12)')
    }
  })

  it('AQD-1328 - Region column is blank in downloaded Local Authority dataset', async () => {
    // has no aurn data but has data for other networks
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()
    await addPollutantPage.addPollutant('nitrogen dioxide')
    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getLocalAuthorityOption.click()
    await addLocationPage.getLocalAuthoritySearchBox.setValue('Shropshire')
    await addLocationPage.getLocalAuthorityListOption.click()
    await addLocationPage.getAddLocalAuthorityButton.click()
    await addLocationPage.getLocationContinueButton.click()

    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getRangeOfYearsRadio.click()
    await addYearPage.getRangeOfYearsStartYearInput.setValue('2003')
    await addYearPage.getRangeOfYearsEndYearInput.setValue('2005')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()
    await DownloadYourDataPage.getOtherDataFromDefraTab.click()

    // Ensure downloads directory is clean before downloading
    const DOWNLOAD_DIR = path.resolve(process.cwd(), 'downloads')
    try {
      fs.rmSync(DOWNLOAD_DIR, { recursive: true, force: true })
    } catch {}
    fs.mkdirSync(DOWNLOAD_DIR, { recursive: true })
    const browserStackRun =
      isBrowserStackSession() ||
      Boolean(process.env.BROWSERSTACK_USER && process.env.BROWSERSTACK_KEY)

    const download2003NONAURN = await $(
      "a[href*='/download_aurn_nojs/2003/NON-AURN']"
    )
    await download2003NONAURN.click()

    // Wait until a non-empty CSV file appears in downloads
    if (browserStackRun) {
      await syncBrowserStackDownloads(DOWNLOAD_DIR)
    } else {
      await browser.waitUntil(
        async () => {
          try {
            await syncBrowserStackDownloads(DOWNLOAD_DIR)
            if (isBrowserStackSession()) return true
            const files = fs
              .readdirSync(DOWNLOAD_DIR)
              .filter((f) => !f.endsWith('.crdownload'))
            if (files.length === 0) return false
            const fullPath = path.join(DOWNLOAD_DIR, files[0])
            const size = fs.statSync(fullPath).size
            return size > 0
          } catch {
            return false
          }
        },
        {
          timeout: 240000,
          interval: 500,
          timeoutMsg: 'No downloaded file detected in downloads within 240s'
        }
      )
    }

    if (browserStackRun) return

    // Extract zip files and read the downloaded CSV to verify Region column is not blank
    const allFiles = fs.readdirSync(DOWNLOAD_DIR)
    const zipFiles = allFiles.filter(
      (f) =>
        f.endsWith('.zip') || isZipFileBySignature(path.join(DOWNLOAD_DIR, f))
    )
    for (const zipFile of zipFiles) {
      const originalPath = path.join(DOWNLOAD_DIR, zipFile)
      const zipPath = zipFile.toLowerCase().endsWith('.zip')
        ? originalPath
        : `${originalPath}.zip`
      if (zipPath !== originalPath) fs.copyFileSync(originalPath, zipPath)
      execSync(
        `powershell -Command "Expand-Archive -Path '${zipPath}' -DestinationPath '${DOWNLOAD_DIR}' -Force"`
      )
    }

    const csvFiles = fs
      .readdirSync(DOWNLOAD_DIR)
      .filter((f) => f.endsWith('.csv'))
    expect(csvFiles.length).toBeGreaterThan(0)

    const csvContent = fs.readFileSync(
      path.join(DOWNLOAD_DIR, csvFiles[0]),
      'utf-8'
    )
    const rows = csvContent.split('\n').filter((row) => row.trim() !== '')
    const headers = rows[0].split(',').map((h) => h.trim().replace(/"/g, ''))
    const regionIndex = headers.findIndex((h) => h.toLowerCase() === 'region')
    expect(regionIndex).toBeGreaterThanOrEqual(0)

    // Check every data row has a non-blank Region value
    const dataRows = rows.slice(1)
    expect(dataRows.length).toBeGreaterThan(0)

    const blankRegionRows = dataRows.filter((row) => {
      const columns = row.split(',').map((c) => c.trim().replace(/"/g, ''))
      return !columns[regionIndex] || columns[regionIndex] === ''
    })

    expect(blankRegionRows.length).toBe(0)
  })

  // eslint-disable-next-line no-undef
  after(async () => {
    const DOWNLOAD_DIR = path.resolve(process.cwd(), 'downloads')
    try {
      fs.rmSync(DOWNLOAD_DIR, { recursive: true, force: true })
    } catch {}
  })

  it('AQD-1239 - tab content for AURN', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()
    await addPollutantPage.addPollutant('PM10')
    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2003')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()

    const pageContent =
      await DownloadYourDataPage.getDownloadYourDataPageContent.getText()
    const expectedContent = `Download your data
File format and metadata
Near real-time data from Defra
Near real-time data from Defra
This data is automatically measured and published every hour.
Automatic Urban and Rural Network (AURN)
The most reliable air pollution data in the UK. Provides hourly measurements of fine particulate matter (PM2.5), particulate matter (PM10), nitrogen dioxide (NO2), nitric oxide (NO), nitrogen oxides as nitrogen dioxide (NOx), ozone (O3), sulphur dioxide (SO2) and carbon monoxide (CO).
50 stations available
Download hourly data
(Visual only)`
    await expect(pageContent).toMatch(expectedContent)
  })

  it('AQD-1239 - tab content for AURN and UKEAP - Rural NO2 Network', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()
    await addPollutantPage.addPollutant('nitrogen dioxide')
    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2003')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()

    const pageContent =
      await DownloadYourDataPage.getDownloadYourDataPageContent.getText()
    const expectedContent = `Download your data
File format and metadata
Near real-time data from Defra
Other data from Defra
Near real-time data from Defra
This data is automatically measured and published every hour.
Automatic Urban and Rural Network (AURN)
The most reliable air pollution data in the UK. Provides hourly measurements of fine particulate matter (PM2.5), particulate matter (PM10), nitrogen dioxide (NO2), nitric oxide (NO), nitrogen oxides as nitrogen dioxide (NOx), ozone (O3), sulphur dioxide (SO2) and carbon monoxide (CO).
87 stations available
Download hourly data
(Visual only)`
    await expect(pageContent).toMatch(expectedContent)
    await DownloadYourDataPage.getOtherDataFromDefraTab.click()
    const otherTabContent =
      await DownloadYourDataPage.getDownloadYourDataPageContent.getText()
    const expectedOtherTabContent = `Download your data
File format and metadata
Near real-time data from Defra
Other data from Defra
Other data from Defra
Data is measured hourly, weekly or monthly depending on the network.
UKEAP - Rural NO2 Network
Monitors NO2 in rural locations. Part of the UK Eutrophying and Acidifying Atmospheric Pollutants (UKEAP) Network that monitors long-term pollutant trends in rural and remote locations.
16 stations available
Download data
(Visual only)`
    await expect(otherTabContent).toMatch(expectedOtherTabContent)
  })

  it('AQD-1239 - tab content for just UKEAP - Acid Gas & Aerosol Network', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()
    await addPollutantPage.addPollutant('Particulate nitrite (NO2-)')
    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2003')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()

    const pageContent =
      await DownloadYourDataPage.getDownloadYourDataPageContent.getText()
    const expectedContent = `Download your data
File format and metadata
Other data from Defra
Other data from Defra
Data is measured hourly, weekly or monthly depending on the network.
UKEAP - Acid Gas & Aerosol Network
Monitors atmospheric pollutants. Part of the UK Eutrophying and Acidifying Atmospheric Pollutants (UKEAP) Network that monitors long-term pollutant trends in rural and remote locations.
6 stations available
Download data
(Visual only)`
    await expect(pageContent).toMatch(expectedContent)
    const otherTabContent =
      await DownloadYourDataPage.getDownloadYourDataPageContent.getText()
    const expectedOtherTabContent = `Download your data
File format and metadata
Other data from Defra
Other data from Defra
Data is measured hourly, weekly or monthly depending on the network.
UKEAP - Acid Gas & Aerosol Network
Monitors atmospheric pollutants. Part of the UK Eutrophying and Acidifying Atmospheric Pollutants (UKEAP) Network that monitors long-term pollutant trends in rural and remote locations.
6 stations available
Download data
(Visual only)`
    await expect(otherTabContent).toMatch(expectedOtherTabContent)
  })

  it('AQD-1239 - tab content for AURN ,UKEAP - Rural NO2 Network and UKEAP - Acid Gas & Aerosol Network', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddGroupOfPollutantsOption.click()
    await addPollutantPage.getDAQIOptionRadio.click()
    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2003')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()

    const firstTabContent =
      await DownloadYourDataPage.getDownloadYourDataPageContent.getText()
    const firstTabExpectedContent = `Download your data
File format and metadata
Near real-time data from Defra
Other data from Defra
Near real-time data from Defra
This data is automatically measured and published every hour.
Automatic Urban and Rural Network (AURN)
The most reliable air pollution data in the UK. Provides hourly measurements of fine particulate matter (PM2.5), particulate matter (PM10), nitrogen dioxide (NO2), nitric oxide (NO), nitrogen oxides as nitrogen dioxide (NOx), ozone (O3), sulphur dioxide (SO2) and carbon monoxide (CO).
96 stations available
Download hourly data
(Visual only)`
    await expect(firstTabContent).toMatch(firstTabExpectedContent)
    await DownloadYourDataPage.getOtherDataFromDefraTab.click()
    const otherTabContent =
      await DownloadYourDataPage.getDownloadYourDataPageContent.getText()
    const otherTabExpectedContent = `Download your data
File format and metadata
Near real-time data from Defra
Other data from Defra
Other data from Defra
Data is measured hourly, weekly or monthly depending on the network.
UKEAP - Rural NO2 Network
Monitors NO2 in rural locations. Part of the UK Eutrophying and Acidifying Atmospheric Pollutants (UKEAP) Network that monitors long-term pollutant trends in rural and remote locations.
16 stations available
Download data
(Visual only)
UKEAP - Acid Gas & Aerosol Network
Monitors atmospheric pollutants. Part of the UK Eutrophying and Acidifying Atmospheric Pollutants (UKEAP) Network that monitors long-term pollutant trends in rural and remote locations.
6 stations available
Download data
(Visual only)`
    await expect(otherTabContent).toMatch(otherTabExpectedContent)
  })

  it('AQD-1239 - download checks for AURN ,UKEAP - Rural NO2 Network and UKEAP - Acid Gas & Aerosol Network', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddGroupOfPollutantsOption.click()
    await addPollutantPage.getDAQIOptionRadio.click()
    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getWalesCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2003')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()

    // Ensure downloads directory is clean before downloading
    const DOWNLOAD_DIR = path.resolve(process.cwd(), 'downloads')
    try {
      fs.rmSync(DOWNLOAD_DIR, { recursive: true, force: true })
    } catch {}
    fs.mkdirSync(DOWNLOAD_DIR, { recursive: true })
    const browserStackRun =
      isBrowserStackSession() ||
      Boolean(process.env.BROWSERSTACK_USER && process.env.BROWSERSTACK_KEY)

    // Download 1: AURN hourly data
    await DownloadYourDataPage.getDownloadAURNDataButton.click()

    if (browserStackRun) {
      await syncBrowserStackDownloads(DOWNLOAD_DIR)
    } else {
      await browser.waitUntil(
        async () => {
          try {
            await syncBrowserStackDownloads(DOWNLOAD_DIR)
            if (isBrowserStackSession()) return true
            const files = fs
              .readdirSync(DOWNLOAD_DIR)
              .filter((f) => !f.endsWith('.crdownload'))
            if (files.length === 0) return false
            const fullPath = path.join(DOWNLOAD_DIR, files[0])
            return fs.statSync(fullPath).size > 0
          } catch {
            return false
          }
        },
        {
          timeout: 240000,
          interval: 500,
          timeoutMsg: 'AURN download not detected within 240s'
        }
      )
    }

    const aurnFiles = fs
      .readdirSync(DOWNLOAD_DIR)
      .filter((f) => !f.endsWith('.crdownload'))
    if (!browserStackRun) {
      expect(aurnFiles.length).toBe(1)
    }

    // Download 2: UKEAP - Rural NO2 Network data
    await DownloadYourDataPage.getOtherDataFromDefraTab.click()
    await common.legalWait()
    await DownloadYourDataPage.getDownloadUKEAPRuralNO2NetworkButton.click()

    if (browserStackRun) {
      await syncBrowserStackDownloads(DOWNLOAD_DIR)
    } else {
      await browser.waitUntil(
        async () => {
          try {
            await syncBrowserStackDownloads(DOWNLOAD_DIR)
            if (isBrowserStackSession()) return true
            const files = fs
              .readdirSync(DOWNLOAD_DIR)
              .filter((f) => !f.endsWith('.crdownload'))
            return files.length >= 2
          } catch {
            return false
          }
        },
        {
          timeout: 240000,
          interval: 500,
          timeoutMsg:
            'UKEAP Rural NO2 Network download not detected within 240s'
        }
      )
    }

    const afterNO2Files = fs
      .readdirSync(DOWNLOAD_DIR)
      .filter((f) => !f.endsWith('.crdownload'))
    if (!browserStackRun) {
      expect(afterNO2Files.length).toBe(2)
    }

    // Download 3: UKEAP - Acid Gas & Aerosol Network data
    await DownloadYourDataPage.getDownloadUKEAPAcidGasAerosolNetworkButton.click()

    if (browserStackRun) {
      await syncBrowserStackDownloads(DOWNLOAD_DIR)
    } else {
      await browser.waitUntil(
        async () => {
          try {
            await syncBrowserStackDownloads(DOWNLOAD_DIR)
            if (isBrowserStackSession()) return true
            const files = fs
              .readdirSync(DOWNLOAD_DIR)
              .filter((f) => !f.endsWith('.crdownload'))
            return files.length >= 3
          } catch {
            return false
          }
        },
        {
          timeout: 240000,
          interval: 500,
          timeoutMsg:
            'UKEAP Acid Gas & Aerosol Network download not detected within 240s'
        }
      )
    }

    const finalFiles = fs
      .readdirSync(DOWNLOAD_DIR)
      .filter((f) => !f.endsWith('.crdownload'))
    if (!browserStackRun) {
      expect(finalFiles.length).toBe(3)
    }

    // Verify all 3 downloaded files are non-empty
    if (!browserStackRun) {
      for (const file of finalFiles) {
        const size = fs.statSync(path.join(DOWNLOAD_DIR, file)).size
        expect(size).toBeGreaterThan(0)
      }
    }
  })

  it('AQD-1239 - tab content for UKEAP: Precip-Net Network', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()
    await addPollutantPage.addPollutant('Calcium in precipitation')
    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2026')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()
    await common.legalWait()

    const otherTabContent =
      await DownloadYourDataPage.getDownloadYourDataPageContent.getText()
    const expectedOtherTabContent = `Download your data
File format and metadata
Other data from Defra
Other data from Defra
Data is measured hourly, weekly or monthly depending on the network.
UKEAP - Precip-Net
Monitors the chemical composition of pollution in rainwater. Part of the UK Eutrophying and Acidifying Atmospheric Pollutants (UKEAP) Network that monitors long-term pollutant trends in rural and remote locations.
28 stations available
Download data
(Visual only)`
    await expect(otherTabContent).toMatch(expectedOtherTabContent)
  })

  it('AQD-1239 - download checks for UKEAP: Precip-Net Network', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()
    await addPollutantPage.addPollutant('Calcium in precipitation')
    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2026')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()

    // Ensure downloads directory is clean before downloading
    const DOWNLOAD_DIR = path.resolve(process.cwd(), 'downloads')
    try {
      fs.rmSync(DOWNLOAD_DIR, { recursive: true, force: true })
    } catch {}
    fs.mkdirSync(DOWNLOAD_DIR, { recursive: true })
    const browserStackRun =
      isBrowserStackSession() ||
      Boolean(process.env.BROWSERSTACK_USER && process.env.BROWSERSTACK_KEY)

    // Download : UKEAP - Precip-Net
    await DownloadYourDataPage.getDownloadUKEAPPrecipNetworkButton.click()

    if (browserStackRun) {
      await syncBrowserStackDownloads(DOWNLOAD_DIR)
    } else {
      await browser.waitUntil(
        async () => {
          try {
            await syncBrowserStackDownloads(DOWNLOAD_DIR)
            if (isBrowserStackSession()) return true
            const files = fs
              .readdirSync(DOWNLOAD_DIR)
              .filter((f) => !f.endsWith('.crdownload'))
            return files.length >= 1
          } catch {
            return false
          }
        },
        {
          timeout: 240000,
          interval: 500,
          timeoutMsg: 'UKEAP Precip-Net download not detected within 240s'
        }
      )
    }

    const finalFiles = fs
      .readdirSync(DOWNLOAD_DIR)
      .filter((f) => !f.endsWith('.crdownload'))
    if (!browserStackRun) {
      expect(finalFiles.length).toBe(1)
    }

    // Verify downloaded file is non-empty
    if (!browserStackRun) {
      for (const file of finalFiles) {
        const size = fs.statSync(path.join(DOWNLOAD_DIR, file)).size
        expect(size).toBeGreaterThan(0)
      }
    }
  })
  it('AQD-1392 - multiple network selection downloads', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getAddPollutantLink.click()

    const pollutants = [
      'Calcium in precipitation',
      'Particulate calcium',
      'Nitrogen dioxide'
    ]

    for (const pollutant of pollutants) {
      await addPollutantPage.getAddPollutantOption.click()
      await addPollutantPage.addPollutant(pollutant)
    }

    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getYearToDateRadio.click()
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()
    await DownloadYourDataPage.getOtherDataFromDefraTab.click()

    const DOWNLOAD_DIR = path.resolve(process.cwd(), 'downloads')
    try {
      fs.rmSync(DOWNLOAD_DIR, { recursive: true, force: true })
    } catch {}
    fs.mkdirSync(DOWNLOAD_DIR, { recursive: true })

    const parseCsvLine = (line) => {
      const cells = []
      let current = ''
      let inQuotes = false

      for (let i = 0; i < line.length; i += 1) {
        const character = line[i]
        if (character === '"') {
          const nextCharacter = line[i + 1]
          if (inQuotes && nextCharacter === '"') {
            current += '"'
            i += 1
          } else {
            inQuotes = !inQuotes
          }
        } else if (character === ',' && !inQuotes) {
          cells.push(current)
          current = ''
        } else {
          current += character
        }
      }

      cells.push(current)
      return cells.map((cell) => cell.trim())
    }

    const validateDownloadByPollutant = async (
      downloadAction,
      expectedPollutant
    ) => {
      const browserStackRun =
        isBrowserStackSession() ||
        Boolean(process.env.BROWSERSTACK_USER && process.env.BROWSERSTACK_KEY)

      const filesBefore = new Set(
        fs
          .readdirSync(DOWNLOAD_DIR)
          .filter((file) => !file.endsWith('.crdownload'))
      )

      await downloadAction()

      await browser.waitUntil(
        async () => {
          try {
            await syncBrowserStackDownloads(DOWNLOAD_DIR)
            if (isBrowserStackSession()) return true
            const filesAfter = fs
              .readdirSync(DOWNLOAD_DIR)
              .filter((file) => !file.endsWith('.crdownload'))

            const newFiles = filesAfter.filter((file) => !filesBefore.has(file))
            if (newFiles.length === 0) return false

            return newFiles.every((file) => {
              const fullPath = path.join(DOWNLOAD_DIR, file)
              return fs.statSync(fullPath).size > 0
            })
          } catch {
            return false
          }
        },
        {
          timeout: 240000,
          interval: 500,
          timeoutMsg: `Download not detected for ${expectedPollutant} within 240s`
        }
      )

      const filesAfter = fs
        .readdirSync(DOWNLOAD_DIR)
        .filter((file) => !file.endsWith('.crdownload'))
      const newFiles = filesAfter.filter((file) => !filesBefore.has(file))

      if (browserStackRun && newFiles.length === 0) return
      expect(newFiles.length).toBeGreaterThan(0)

      const csvPaths = []
      for (const fileName of newFiles) {
        const fullPath = path.join(DOWNLOAD_DIR, fileName)
        if (
          fileName.toLowerCase().endsWith('.zip') ||
          isZipFileBySignature(fullPath)
        ) {
          const zipPath = fullPath.toLowerCase().endsWith('.zip')
            ? fullPath
            : `${fullPath}.zip`
          if (zipPath !== fullPath) fs.copyFileSync(fullPath, zipPath)
          const extractDir = path.join(
            DOWNLOAD_DIR,
            `${path.parse(zipPath).name}-extracted`
          )
          fs.mkdirSync(extractDir, { recursive: true })
          execSync(
            `powershell -Command "Expand-Archive -Path '${zipPath}' -DestinationPath '${extractDir}' -Force"`
          )

          const extractedCsvFiles = fs
            .readdirSync(extractDir)
            .filter((name) => name.toLowerCase().endsWith('.csv'))
          for (const csvFile of extractedCsvFiles) {
            csvPaths.push(path.join(extractDir, csvFile))
          }
        } else if (fileName.toLowerCase().endsWith('.csv')) {
          csvPaths.push(fullPath)
        }
      }

      expect(csvPaths.length).toBeGreaterThan(0)

      for (const csvPath of csvPaths) {
        const csvContent = fs.readFileSync(csvPath, 'utf-8')
        const rows = csvContent
          .split(/\r?\n/)
          .map((row) => row.trim())
          .filter((row) => row !== '')

        expect(rows.length).toBeGreaterThan(1)

        const normalizeHeader = (header) =>
          header
            .replace(/^"|"$/g, '')
            .replace(/^\ufeff/, '')
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]/g, '')

        const headerRowIndex = rows.findIndex((row) => {
          const normalizedColumns = parseCsvLine(row).map(normalizeHeader)
          return normalizedColumns.some((column) =>
            column.includes('pollutant')
          )
        })

        expect(headerRowIndex).toBeGreaterThanOrEqual(0)

        const headerColumns = parseCsvLine(rows[headerRowIndex]).map(
          normalizeHeader
        )
        const pollutantColumnIndex = headerColumns.findIndex((header) =>
          header.includes('pollutant')
        )

        expect(pollutantColumnIndex).toBeGreaterThanOrEqual(0)

        const dataRows = rows.slice(headerRowIndex + 1)
        expect(dataRows.length).toBeGreaterThan(0)

        const pollutantValues = dataRows
          .map((row) => {
            const rowColumns = parseCsvLine(row).map((value) =>
              value.replace(/^"|"$/g, '').trim()
            )
            return rowColumns[pollutantColumnIndex] || ''
          })
          .filter((value) => value !== '')

        expect(pollutantValues.length).toBeGreaterThan(0)
        for (const pollutantValue of pollutantValues) {
          expect(pollutantValue.toLowerCase()).toBe(
            expectedPollutant.toLowerCase()
          )
        }
      }
    }

    await validateDownloadByPollutant(
      async () =>
        DownloadYourDataPage.getDownloadUKEAPAcidGasAerosolNetworkButton.click(),
      'Particulate calcium'
    )
    await validateDownloadByPollutant(
      async () =>
        DownloadYourDataPage.getDownloadUKEAPRuralNO2NetworkButton.click(),
      'nitrogen dioxide'
    )
    await validateDownloadByPollutant(
      async () =>
        DownloadYourDataPage.getDownloadUKEAPPrecipNetworkButton.click(),
      'Calcium in precipitation'
    )
  })

  it('AQD-1383 - tab content for UKEAP: National Ammonia Monitoring Network', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()
    await addPollutantPage.addPollutant('particulate ammonium')
    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2026')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()

    const otherTabContent =
      await DownloadYourDataPage.getDownloadYourDataPageContent.getText()
    const expectedOtherTabContent = `Download your data
File format and metadata
Other data from Defra
Other data from Defra
Data is measured hourly, weekly or monthly depending on the network.
UKEAP - National Ammonia Monitoring Network
Monitors air pollution from gaseous ammonia and ammonium. Part of the UK Eutrophying and Acidifying Atmospheric Pollutants (UKEAP) Network that monitors long-term pollutant trends in rural and remote locations.
13 stations available
Download data
(Visual only)`
    await expect(otherTabContent).toMatch(expectedOtherTabContent)
  })

  it('AQD-1383 - download checks for UKEAP: National Ammonia Monitoring Network', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()
    await addPollutantPage.addPollutant('particulate ammonium')
    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2026')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()

    // Ensure downloads directory is clean before downloading
    const DOWNLOAD_DIR = path.resolve(process.cwd(), 'downloads')
    try {
      fs.rmSync(DOWNLOAD_DIR, { recursive: true, force: true })
    } catch {}
    fs.mkdirSync(DOWNLOAD_DIR, { recursive: true })
    const browserStackRun =
      isBrowserStackSession() ||
      Boolean(process.env.BROWSERSTACK_USER && process.env.BROWSERSTACK_KEY)

    // Download : particulate ammonium
    await DownloadYourDataPage.getDownloadUKEAPNationalAmmoniaMonitoringNetworkButton.click()

    await browser.waitUntil(
      async () => {
        try {
          await syncBrowserStackDownloads(DOWNLOAD_DIR)
          if (isBrowserStackSession()) return true
          const files = fs
            .readdirSync(DOWNLOAD_DIR)
            .filter((f) => !f.endsWith('.crdownload'))
          return files.length >= 1
        } catch {
          return false
        }
      },
      {
        timeout: 240000,
        interval: 500,
        timeoutMsg:
          'UKEAP: National Ammonia Monitoring Network download not detected within 240s'
      }
    )

    const finalFiles = fs
      .readdirSync(DOWNLOAD_DIR)
      .filter((f) => !f.endsWith('.crdownload'))
    if (!browserStackRun) {
      expect(finalFiles.length).toBe(1)
    }

    // Verify downloaded file is non-empty
    if (!browserStackRun) {
      for (const file of finalFiles) {
        const size = fs.statSync(path.join(DOWNLOAD_DIR, file)).size
        expect(size).toBeGreaterThan(0)
      }
    }
  })

  it('AQD-1405 When multiple network data sources are mapped, the station count displayed on the Download page is incorrect when using the Pollutant Filter search.', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()
    const PollutantsToAdd = [
      'Nitrogen dioxide (NO2)',
      'Calcium in precipitation (Ca)',
      'Sulphur dioxide (SO2)'
    ]
    for (const pollutant of PollutantsToAdd) {
      await addPollutantPage.addPollutant(pollutant)
    }
    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getWalesCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getYearToDateRadio.click()
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()
    await DownloadYourDataPage.getOtherDataFromDefraTab.click()

    const DOWNLOAD_DIR = path.resolve(process.cwd(), 'downloads')
    try {
      fs.rmSync(DOWNLOAD_DIR, { recursive: true, force: true })
    } catch {}
    fs.mkdirSync(DOWNLOAD_DIR, { recursive: true })

    const parseCsvLine = (line) => {
      const cells = []
      let current = ''
      let inQuotes = false

      for (let i = 0; i < line.length; i += 1) {
        const character = line[i]
        if (character === '"') {
          const nextCharacter = line[i + 1]
          if (inQuotes && nextCharacter === '"') {
            current += '"'
            i += 1
          } else {
            inQuotes = !inQuotes
          }
        } else if (character === ',' && !inQuotes) {
          cells.push(current)
          current = ''
        } else {
          current += character
        }
      }

      cells.push(current)
      return cells.map((cell) => cell.trim())
    }

    const normalizeHeader = (header) =>
      header
        .replace(/^"|"$/g, '')
        .replace(/^\ufeff/, '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, '')

    const findCsvFilesRecursively = (directory) => {
      const csvFiles = []
      const entries = fs.readdirSync(directory, { withFileTypes: true })
      for (const entry of entries) {
        const fullPath = path.join(directory, entry.name)
        if (entry.isDirectory()) {
          csvFiles.push(...findCsvFilesRecursively(fullPath))
        } else if (entry.name.toLowerCase().endsWith('.csv')) {
          csvFiles.push(fullPath)
        }
      }
      return csvFiles
    }

    const getStationValuesFromCsv = (csvPath) => {
      const csvContent = fs.readFileSync(csvPath, 'utf-8')
      const rows = csvContent
        .split(/\r?\n/)
        .map((row) => row.trim())
        .filter((row) => row !== '')

      if (rows.length < 2) return new Set()

      const stationColumnCandidates = [
        'siteid',
        'site_id',
        'sitecode',
        'sitename',
        'stationid',
        'station_id',
        'stationcode',
        'stationname',
        'station',
        'nameofmonitoringstation',
        'monitoringstation',
        'ukairid',
        'ukairsiteid'
      ]

      const firstRowsToScan = rows.slice(0, Math.min(20, rows.length))
      let headerRowIndex = -1
      let headerColumns = []

      for (let index = 0; index < firstRowsToScan.length; index += 1) {
        const normalizedColumns = parseCsvLine(firstRowsToScan[index]).map(
          normalizeHeader
        )

        const hasStationLikeHeader = normalizedColumns.some((column) =>
          stationColumnCandidates.some((candidate) =>
            column.includes(candidate)
          )
        )
        const hasPollutantHeader = normalizedColumns.some((column) =>
          column.includes('pollutant')
        )

        if (hasStationLikeHeader || hasPollutantHeader) {
          headerRowIndex = index
          headerColumns = normalizedColumns
          break
        }
      }

      if (headerRowIndex < 0) {
        throw new Error(
          `No CSV header row detected in ${path.basename(csvPath)}`
        )
      }

      const stationColumnIndex = headerColumns.findIndex(
        (header) =>
          stationColumnCandidates.some((candidate) =>
            header.includes(candidate)
          ) ||
          (header.includes('site') && !header.includes('type')) ||
          (header.includes('station') && !header.includes('type'))
      )

      if (stationColumnIndex < 0) {
        throw new Error(
          `No station identifier column found in ${path.basename(csvPath)}. Headers: ${headerColumns.join(', ')}`
        )
      }

      const stationValues = new Set()
      for (const row of rows.slice(headerRowIndex + 1)) {
        const columns = parseCsvLine(row).map((value) =>
          value.replace(/^"|"$/g, '').trim()
        )
        const stationValue = columns[stationColumnIndex]
        if (stationValue) {
          stationValues.add(stationValue)
        }
      }

      return stationValues
    }

    const getDisplayedStationCountForButton = async (downloadButton) => {
      await downloadButton.scrollIntoView()
      const buttonLocation = await downloadButton.getLocation()

      const stationTagCandidates = await browser.$$(
        `div[class*='govuk-inset-text']`
      )
      let nearestStationCount = null
      let nearestDistance = Number.POSITIVE_INFINITY

      for (const stationTag of stationTagCandidates) {
        const isDisplayed = await stationTag.isDisplayed().catch(() => false)
        if (!isDisplayed) continue

        const stationTagText = await stationTag.getText()
        const countMatch = stationTagText.match(/(\d+)\s+stations\s+available/i)
        if (!countMatch) continue

        const stationTagLocation = await stationTag.getLocation()
        const distanceAboveButton = buttonLocation.y - stationTagLocation.y

        if (distanceAboveButton >= 0 && distanceAboveButton < nearestDistance) {
          nearestDistance = distanceAboveButton
          nearestStationCount = Number(countMatch[1])
        }
      }

      if (nearestStationCount === null) {
        throw new Error(
          'Could not find a visible stations-available tag for this download button'
        )
      }

      return nearestStationCount
    }

    const downloadAndAssertUniqueStationCount = async (downloadButton) => {
      const browserStackRun =
        isBrowserStackSession() ||
        Boolean(process.env.BROWSERSTACK_USER && process.env.BROWSERSTACK_KEY)

      const displayedCount =
        await getDisplayedStationCountForButton(downloadButton)

      const filesBefore = fs
        .readdirSync(DOWNLOAD_DIR)
        .filter((file) => !file.endsWith('.crdownload'))

      await downloadButton.click()

      await browser.waitUntil(
        async () => {
          try {
            await syncBrowserStackDownloads(DOWNLOAD_DIR)
            if (isBrowserStackSession()) return true
            const filesAfter = fs
              .readdirSync(DOWNLOAD_DIR)
              .filter((file) => !file.endsWith('.crdownload'))

            const newFiles = filesAfter.filter(
              (file) => !filesBefore.includes(file)
            )
            if (newFiles.length === 0) return false

            return newFiles.every((file) => {
              const fullPath = path.join(DOWNLOAD_DIR, file)
              return fs.statSync(fullPath).size > 0
            })
          } catch {
            return false
          }
        },
        {
          timeout: 240000,
          interval: 500,
          timeoutMsg: 'Downloaded file not detected within 240s'
        }
      )

      const filesAfter = fs
        .readdirSync(DOWNLOAD_DIR)
        .filter((file) => !file.endsWith('.crdownload'))
      const newFiles = filesAfter.filter((file) => !filesBefore.includes(file))

      if (browserStackRun && newFiles.length === 0) return
      expect(newFiles.length).toBeGreaterThan(0)

      const allStationValues = new Set()

      for (const fileName of newFiles) {
        const fullPath = path.join(DOWNLOAD_DIR, fileName)
        let csvPaths = []

        if (fileName.toLowerCase().endsWith('.csv')) {
          csvPaths = [fullPath]
        } else if (
          fileName.toLowerCase().endsWith('.zip') ||
          isZipFileBySignature(fullPath)
        ) {
          const zipPath = fullPath.toLowerCase().endsWith('.zip')
            ? fullPath
            : `${fullPath}.zip`
          if (zipPath !== fullPath) fs.copyFileSync(fullPath, zipPath)
          const extractDir = path.join(
            DOWNLOAD_DIR,
            `${path.parse(zipPath).name}-extracted`
          )
          fs.mkdirSync(extractDir, { recursive: true })
          execSync(
            `powershell -Command "Expand-Archive -Path '${zipPath}' -DestinationPath '${extractDir}' -Force"`
          )
          csvPaths = findCsvFilesRecursively(extractDir)
        }

        for (const csvPath of csvPaths) {
          const stationValues = getStationValuesFromCsv(csvPath)
          for (const station of stationValues) {
            allStationValues.add(station)
          }
        }
      }

      expect(allStationValues.size).toBe(displayedCount)
    }

    await downloadAndAssertUniqueStationCount(
      await DownloadYourDataPage.getDownloadUKEAPRuralNO2NetworkButton
    )
    await downloadAndAssertUniqueStationCount(
      await DownloadYourDataPage.getDownloadUKEAPAcidGasAerosolNetworkButton
    )
    await downloadAndAssertUniqueStationCount(
      await DownloadYourDataPage.getDownloadUKEAPPrecipNetworkButton
    )
  })

  it('AQD-1386 - tab content for Non-Automatic Hydrocarbon Network', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()
    await addPollutantPage.addPollutant('benzene')
    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2026')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()
    await DownloadYourDataPage.getOtherDataFromDefraTab.click()
    await common.legalWait()

    const otherTabContent =
      await DownloadYourDataPage.getDownloadYourDataPageContent.getText()
    const expectedOtherTabContent = `Download your data
File format and metadata
Near real-time data from Defra
Other data from Defra
Other data from Defra
Data is measured hourly, weekly or monthly depending on the network.
Non-Automatic Hydrocarbon Network
Monitors air pollution from benzene.
29 stations available
Download data
(Visual only)`
    await expect(otherTabContent).toMatch(expectedOtherTabContent)
  })

  it('AQD-1386 - download checks for Non-Automatic Hydrocarbon Network', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()
    await addPollutantPage.addPollutant('benzene')
    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2026')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()
    await DownloadYourDataPage.getOtherDataFromDefraTab.click()

    // Ensure downloads directory is clean before downloading
    const DOWNLOAD_DIR = path.resolve(process.cwd(), 'downloads')
    try {
      fs.rmSync(DOWNLOAD_DIR, { recursive: true, force: true })
    } catch {}
    fs.mkdirSync(DOWNLOAD_DIR, { recursive: true })
    const browserStackRun =
      isBrowserStackSession() ||
      Boolean(process.env.BROWSERSTACK_USER && process.env.BROWSERSTACK_KEY)

    // Download : benzene
    await DownloadYourDataPage.getDownloadUKEAPNonAutomaticHydrocarbonNetworkMonitoringNetworkButton.click()

    await browser.waitUntil(
      async () => {
        try {
          await syncBrowserStackDownloads(DOWNLOAD_DIR)
          if (isBrowserStackSession()) return true
          const files = fs
            .readdirSync(DOWNLOAD_DIR)
            .filter((f) => !f.endsWith('.crdownload'))
          return files.length >= 1
        } catch {
          return false
        }
      },
      {
        timeout: 240000,
        interval: 500,
        timeoutMsg:
          'UKEAP: Non-Automatic Hydrocarbon Network download not detected within 240s'
      }
    )

    const finalFiles = fs
      .readdirSync(DOWNLOAD_DIR)
      .filter((f) => !f.endsWith('.crdownload'))
    if (!browserStackRun) {
      expect(finalFiles.length).toBe(1)
    }

    // Verify downloaded file is non-empty
    if (!browserStackRun) {
      for (const file of finalFiles) {
        const size = fs.statSync(path.join(DOWNLOAD_DIR, file)).size
        expect(size).toBeGreaterThan(0)
      }
    }
  })

  it('AQD-1427 - tab content for PAH Andersen Network', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()

    const Pollutants = [
      'Dibenzo(ah)anthracene (DBAhA)',
      'PM10',
      'Nitrogen dioxide',
      'Calcium in precipitation',
      'Particulate calcium (Ca)'
    ]

    for (const pollutant of Pollutants) {
      await addPollutantPage.addPollutant(pollutant)
    }

    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2013')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()
    await DownloadYourDataPage.getOtherDataFromDefraTab.click()

    const otherTabContent =
      await DownloadYourDataPage.getDownloadYourDataPageContent.getText()
    const expectedOtherTabContent = `Download your data
File format and metadata
Near real-time data from Defra
Other data from Defra
Other data from Defra
Data is measured hourly, weekly or monthly depending on the network.
UKEAP - Rural NO2 Network
Monitors NO2 in rural locations. Part of the UK Eutrophying and Acidifying Atmospheric Pollutants (UKEAP) Network that monitors long-term pollutant trends in rural and remote locations.
10 stations available
Download data
(Visual only)
UKEAP - Acid Gas & Aerosol Network
Monitors atmospheric pollutants. Part of the UK Eutrophying and Acidifying Atmospheric Pollutants (UKEAP) Network that monitors long-term pollutant trends in rural and remote locations.
14 stations available
Download data
(Visual only)
UKEAP - Precip-Net
Monitors the chemical composition of pollution in rainwater. Part of the UK Eutrophying and Acidifying Atmospheric Pollutants (UKEAP) Network that monitors long-term pollutant trends in rural and remote locations.
17 stations available
Download data
(Visual only)
PAH Andersen
Data from PAH Andersen analysers.
5 stations available
Download data
(Visual only)
PAH Deposition
Data from PAH deposition analysers at Auchencorth Moss and Chilbolton Observatory (since 2016) and previously at Harwell.
0 stations available
No data available for the selected range.`
    await expect(otherTabContent).toMatch(expectedOtherTabContent)
  })

  it('AQD-1427 - download checks for PAH Andersen Network', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()

    const Pollutants = [
      'Dibenzo(ah)anthracene (DBAhA)',
      'PM10',
      'Nitrogen dioxide',
      'Calcium in precipitation',
      'Particulate calcium (Ca)'
    ]

    for (const pollutant of Pollutants) {
      await addPollutantPage.addPollutant(pollutant)
    }

    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2013')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()

    await DownloadYourDataPage.getOtherDataFromDefraTab.click()

    // Ensure downloads directory is clean before downloading
    const DOWNLOAD_DIR = path.resolve(process.cwd(), 'downloads')
    try {
      fs.rmSync(DOWNLOAD_DIR, { recursive: true, force: true })
    } catch {}
    fs.mkdirSync(DOWNLOAD_DIR, { recursive: true })
    const browserStackRun =
      isBrowserStackSession() ||
      Boolean(process.env.BROWSERSTACK_USER && process.env.BROWSERSTACK_KEY)

    // Download : Dibenzo(ah)anthracene (DBAhA)
    await DownloadYourDataPage.getDownloadPAHAndersenNetworkMonitoringNetworkButton.click()
    await browser.waitUntil(
      async () => {
        try {
          await syncBrowserStackDownloads(DOWNLOAD_DIR)
          if (isBrowserStackSession()) return true
          const files = fs
            .readdirSync(DOWNLOAD_DIR)
            .filter((f) => !f.endsWith('.crdownload'))
          return files.length >= 1
        } catch {
          return false
        }
      },
      {
        timeout: 240000,
        interval: 500,
        timeoutMsg: 'PAH Andersen Network download not detected within 240s'
      }
    )

    const finalFiles = fs
      .readdirSync(DOWNLOAD_DIR)
      .filter((f) => !f.endsWith('.crdownload'))
    if (browserStackRun) return
    expect(finalFiles.length).toBe(1)

    // Verify downloaded file is non-empty
    for (const file of finalFiles) {
      const size = fs.statSync(path.join(DOWNLOAD_DIR, file)).size
      expect(size).toBeGreaterThan(0)
    }

    // Verify downloaded file contains pollutant values (and includes DBAhA)
    const parseCsvLine = (line) => {
      const cells = []
      let current = ''
      let inQuotes = false

      for (let i = 0; i < line.length; i += 1) {
        const char = line[i]
        if (char === '"') {
          const next = line[i + 1]
          if (inQuotes && next === '"') {
            current += '"'
            i += 1
          } else {
            inQuotes = !inQuotes
          }
        } else if (char === ',' && !inQuotes) {
          cells.push(current)
          current = ''
        } else {
          current += char
        }
      }

      cells.push(current)
      return cells.map((c) => c.trim())
    }

    const csvPaths = []
    for (const fileName of finalFiles) {
      const fullPath = path.join(DOWNLOAD_DIR, fileName)
      if (
        fileName.toLowerCase().endsWith('.zip') ||
        isZipFileBySignature(fullPath)
      ) {
        const zipPath = fullPath.toLowerCase().endsWith('.zip')
          ? fullPath
          : `${fullPath}.zip`
        if (zipPath !== fullPath) fs.copyFileSync(fullPath, zipPath)
        const extractDir = path.join(
          DOWNLOAD_DIR,
          `${path.parse(zipPath).name}-extracted`
        )
        fs.mkdirSync(extractDir, { recursive: true })
        execSync(
          `powershell -Command "Expand-Archive -Path '${zipPath}' -DestinationPath '${extractDir}' -Force"`
        )
        const extractedCsvFiles = fs
          .readdirSync(extractDir)
          .filter((name) => name.toLowerCase().endsWith('.csv'))
          .map((name) => path.join(extractDir, name))
        csvPaths.push(...extractedCsvFiles)
      } else if (fileName.toLowerCase().endsWith('.csv')) {
        csvPaths.push(fullPath)
      }
    }

    expect(csvPaths.length).toBeGreaterThan(0)

    let hasExpectedPollutant = false

    for (const csvPath of csvPaths) {
      const csvContent = fs.readFileSync(csvPath, 'utf-8')
      const rows = csvContent
        .split(/\r?\n/)
        .map((row) => row.trim())
        .filter((row) => row !== '')

      expect(rows.length).toBeGreaterThan(1)

      const headerRowIndex = rows.findIndex((row) =>
        parseCsvLine(row)
          .map((h) => h.replace(/^"|"$/g, '').toLowerCase())
          .some((h) => h.includes('pollutant'))
      )
      expect(headerRowIndex).toBeGreaterThanOrEqual(0)

      const headerColumns = parseCsvLine(rows[headerRowIndex]).map((h) =>
        h.replace(/^"|"$/g, '').toLowerCase()
      )
      const pollutantColumnIndex = headerColumns.findIndex((h) =>
        h.includes('pollutant')
      )
      expect(pollutantColumnIndex).toBeGreaterThanOrEqual(0)

      const pollutantValues = rows
        .slice(headerRowIndex + 1)
        .map((row) => parseCsvLine(row)[pollutantColumnIndex] || '')
        .map((v) => v.replace(/^"|"$/g, '').trim())
        .filter((v) => v !== '')

      expect(pollutantValues.length).toBeGreaterThan(0)

      if (
        pollutantValues.some((value) =>
          value.toLowerCase().includes('dibenzo(ah)anthracene')
        )
      ) {
        hasExpectedPollutant = true
      }
    }

    expect(hasExpectedPollutant).toBe(true)
  })

  it('AQD-1393 - Rename PM10 and PM2.5 in Excel Data Downloads', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()

    const Pollutants = [
      'Particulate matter (PM10)',
      'Fine particulate matter (PM2.5)'
    ]

    for (const pollutant of Pollutants) {
      await addPollutantPage.addPollutant(pollutant)
    }

    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getWalesCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2013')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()

    // Ensure downloads directory is clean before downloading
    const DOWNLOAD_DIR = path.resolve(process.cwd(), 'downloads')
    try {
      fs.rmSync(DOWNLOAD_DIR, { recursive: true, force: true })
    } catch {}
    fs.mkdirSync(DOWNLOAD_DIR, { recursive: true })
    const browserStackRun =
      isBrowserStackSession() ||
      Boolean(process.env.BROWSERSTACK_USER && process.env.BROWSERSTACK_KEY)

    await DownloadYourDataPage.getDownloadAURNDataButton.click()

    await browser.waitUntil(
      async () => {
        try {
          await syncBrowserStackDownloads(DOWNLOAD_DIR)
          if (isBrowserStackSession()) return true
          const files = fs
            .readdirSync(DOWNLOAD_DIR)
            .filter((f) => !f.endsWith('.crdownload'))
          if (files.length === 0) return false
          const fullPath = path.join(DOWNLOAD_DIR, files[0])
          return fs.statSync(fullPath).size > 0
        } catch {
          return false
        }
      },
      {
        timeout: 240000,
        interval: 500,
        timeoutMsg: 'No downloaded file detected in downloads within 240s'
      }
    )

    const finalFiles = fs
      .readdirSync(DOWNLOAD_DIR)
      .filter((f) => !f.endsWith('.crdownload'))
    if (browserStackRun) return
    expect(finalFiles.length).toBeGreaterThan(0)

    const parseCsvLine = (line) => {
      const cells = []
      let current = ''
      let inQuotes = false

      for (let i = 0; i < line.length; i += 1) {
        const char = line[i]
        if (char === '"') {
          const next = line[i + 1]
          if (inQuotes && next === '"') {
            current += '"'
            i += 1
          } else {
            inQuotes = !inQuotes
          }
        } else if (char === ',' && !inQuotes) {
          cells.push(current)
          current = ''
        } else {
          current += char
        }
      }

      cells.push(current)
      return cells.map((c) => c.trim())
    }

    const csvPaths = []
    for (const fileName of finalFiles) {
      const fullPath = path.join(DOWNLOAD_DIR, fileName)
      if (
        fileName.toLowerCase().endsWith('.zip') ||
        isZipFileBySignature(fullPath)
      ) {
        const zipPath = fullPath.toLowerCase().endsWith('.zip')
          ? fullPath
          : `${fullPath}.zip`
        if (zipPath !== fullPath) fs.copyFileSync(fullPath, zipPath)
        const extractDir = path.join(
          DOWNLOAD_DIR,
          `${path.parse(zipPath).name}-extracted`
        )
        fs.mkdirSync(extractDir, { recursive: true })
        execSync(
          `powershell -Command "Expand-Archive -Path '${zipPath}' -DestinationPath '${extractDir}' -Force"`
        )
        const extractedCsvFiles = fs
          .readdirSync(extractDir)
          .filter((name) => name.toLowerCase().endsWith('.csv'))
          .map((name) => path.join(extractDir, name))
        csvPaths.push(...extractedCsvFiles)
      } else if (fileName.toLowerCase().endsWith('.csv')) {
        csvPaths.push(fullPath)
      }
    }

    expect(csvPaths.length).toBeGreaterThan(0)

    const expectedPollutants = new Set([
      'Particulate matter (PM10)',
      'Fine particulate matter (PM2.5)'
    ])

    for (const csvPath of csvPaths) {
      const csvContent = fs.readFileSync(csvPath, 'utf-8')
      const rows = csvContent
        .split(/\r?\n/)
        .map((row) => row.trim())
        .filter((row) => row !== '')

      expect(rows.length).toBeGreaterThan(1)

      const headerRowIndex = rows.findIndex((row) =>
        parseCsvLine(row)
          .map((h) => h.replace(/^"|"$/g, '').toLowerCase())
          .some((h) => h.includes('pollutant'))
      )
      expect(headerRowIndex).toBeGreaterThanOrEqual(0)

      const headerColumns = parseCsvLine(rows[headerRowIndex]).map((h) =>
        h.replace(/^"|"$/g, '').toLowerCase()
      )
      const pollutantColumnIndex = headerColumns.findIndex((h) =>
        h.includes('pollutant')
      )
      expect(pollutantColumnIndex).toBeGreaterThanOrEqual(0)

      const actualPollutants = new Set(
        rows
          .slice(headerRowIndex + 1)
          .map((row) => parseCsvLine(row)[pollutantColumnIndex] || '')
          .map((v) => v.replace(/^"|"$/g, '').trim())
          .filter((v) => v !== '')
      )

      // Verify only the expected pollutants are present - exact match
      for (const pollutant of actualPollutants) {
        expect(expectedPollutants.has(pollutant)).toBe(true)
      }

      // Verify both expected pollutants are present in the data
      for (const expected of expectedPollutants) {
        expect(actualPollutants.has(expected)).toBe(true)
      }
    }
  })

  it('AQD-1427 - tab content for PAH Deposition Network', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()

    const Pollutants = [
      'Dibenzo(ah)anthracene (DBAhA)',
      'PM10',
      'Nitrogen dioxide',
      'Calcium in precipitation',
      'Particulate calcium (Ca)',
      'Benzo(a)pyrene (BaP)'
    ]

    for (const pollutant of Pollutants) {
      await addPollutantPage.addPollutant(pollutant)
    }

    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2013')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()
    await DownloadYourDataPage.getOtherDataFromDefraTab.click()

    const otherTabContent =
      await DownloadYourDataPage.getDownloadYourDataPageContent.getText()
    const expectedOtherTabContent = `Download your data
File format and metadata
Near real-time data from Defra
Other data from Defra
Other data from Defra
Data is measured hourly, weekly or monthly depending on the network.
UKEAP - Rural NO2 Network
Monitors NO2 in rural locations. Part of the UK Eutrophying and Acidifying Atmospheric Pollutants (UKEAP) Network that monitors long-term pollutant trends in rural and remote locations.
10 stations available
Download data
(Visual only)
UKEAP - Acid Gas & Aerosol Network
Monitors atmospheric pollutants. Part of the UK Eutrophying and Acidifying Atmospheric Pollutants (UKEAP) Network that monitors long-term pollutant trends in rural and remote locations.
14 stations available
Download data
(Visual only)
UKEAP - Precip-Net
Monitors the chemical composition of pollution in rainwater. Part of the UK Eutrophying and Acidifying Atmospheric Pollutants (UKEAP) Network that monitors long-term pollutant trends in rural and remote locations.
17 stations available
Download data
(Visual only)
PAH Andersen
Data from PAH Andersen analysers.
5 stations available
Download data
(Visual only)
PAH Deposition
Data from PAH deposition analysers at Auchencorth Moss and Chilbolton Observatory (since 2016) and previously at Harwell.
1 stations available
Download data
(Visual only)`
    await expect(otherTabContent).toMatch(expectedOtherTabContent)
  })

  it('AQD-1427 - download checks for PAH Deposition Network', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()

    const Pollutants = [
      'Dibenzo(ah)anthracene (DBAhA)',
      'PM10',
      'Nitrogen dioxide',
      'Calcium in precipitation',
      'Particulate calcium (Ca)',
      'Benzo(a)pyrene (BaP)'
    ]

    for (const pollutant of Pollutants) {
      await addPollutantPage.addPollutant(pollutant)
    }

    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2013')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()

    await DownloadYourDataPage.getOtherDataFromDefraTab.click()

    // Ensure downloads directory is clean before downloading
    const DOWNLOAD_DIR = path.resolve(process.cwd(), 'downloads')
    try {
      fs.rmSync(DOWNLOAD_DIR, { recursive: true, force: true })
    } catch {}
    fs.mkdirSync(DOWNLOAD_DIR, { recursive: true })
    const browserStackRun =
      isBrowserStackSession() ||
      Boolean(process.env.BROWSERSTACK_USER && process.env.BROWSERSTACK_KEY)

    // Download : Benzo(a)pyrene (BaP) PAH Deposition Network
    await DownloadYourDataPage.getDownloadPAHDepositionNetworkMonitoringNetworkButton.click()
    await browser.waitUntil(
      async () => {
        try {
          await syncBrowserStackDownloads(DOWNLOAD_DIR)
          if (isBrowserStackSession()) return true
          const files = fs
            .readdirSync(DOWNLOAD_DIR)
            .filter((f) => !f.endsWith('.crdownload'))
          return files.length >= 1
        } catch {
          return false
        }
      },
      {
        timeout: 240000,
        interval: 500,
        timeoutMsg: 'PAH Deposition Network download not detected within 240s'
      }
    )

    const finalFiles = fs
      .readdirSync(DOWNLOAD_DIR)
      .filter((f) => !f.endsWith('.crdownload'))
    if (browserStackRun) return
    expect(finalFiles.length).toBe(1)

    // Verify downloaded file is non-empty
    for (const file of finalFiles) {
      const size = fs.statSync(path.join(DOWNLOAD_DIR, file)).size
      expect(size).toBeGreaterThan(0)
    }

    // Verify downloaded file contains pollutant values
    const parseCsvLine = (line) => {
      const cells = []
      let current = ''
      let inQuotes = false

      for (let i = 0; i < line.length; i += 1) {
        const char = line[i]
        if (char === '"') {
          const next = line[i + 1]
          if (inQuotes && next === '"') {
            current += '"'
            i += 1
          } else {
            inQuotes = !inQuotes
          }
        } else if (char === ',' && !inQuotes) {
          cells.push(current)
          current = ''
        } else {
          current += char
        }
      }

      cells.push(current)
      return cells.map((c) => c.trim())
    }

    const csvPaths = []
    for (const fileName of finalFiles) {
      const fullPath = path.join(DOWNLOAD_DIR, fileName)
      if (
        fileName.toLowerCase().endsWith('.zip') ||
        isZipFileBySignature(fullPath)
      ) {
        const zipPath = fullPath.toLowerCase().endsWith('.zip')
          ? fullPath
          : `${fullPath}.zip`
        if (zipPath !== fullPath) fs.copyFileSync(fullPath, zipPath)
        const extractDir = path.join(
          DOWNLOAD_DIR,
          `${path.parse(zipPath).name}-extracted`
        )
        fs.mkdirSync(extractDir, { recursive: true })
        execSync(
          `powershell -Command "Expand-Archive -Path '${zipPath}' -DestinationPath '${extractDir}' -Force"`
        )
        const extractedCsvFiles = fs
          .readdirSync(extractDir)
          .filter((name) => name.toLowerCase().endsWith('.csv'))
          .map((name) => path.join(extractDir, name))
        csvPaths.push(...extractedCsvFiles)
      } else if (fileName.toLowerCase().endsWith('.csv')) {
        csvPaths.push(fullPath)
      }
    }

    expect(csvPaths.length).toBeGreaterThan(0)

    let hasExpectedPollutant = false

    for (const csvPath of csvPaths) {
      const csvContent = fs.readFileSync(csvPath, 'utf-8')
      const rows = csvContent
        .split(/\r?\n/)
        .map((row) => row.trim())
        .filter((row) => row !== '')

      expect(rows.length).toBeGreaterThan(1)

      const headerRowIndex = rows.findIndex((row) =>
        parseCsvLine(row)
          .map((h) => h.replace(/^"|"$/g, '').toLowerCase())
          .some((h) => h.includes('pollutant'))
      )
      expect(headerRowIndex).toBeGreaterThanOrEqual(0)

      const headerColumns = parseCsvLine(rows[headerRowIndex]).map((h) =>
        h.replace(/^"|"$/g, '').toLowerCase()
      )
      const pollutantColumnIndex = headerColumns.findIndex((h) =>
        h.includes('pollutant')
      )
      expect(pollutantColumnIndex).toBeGreaterThanOrEqual(0)

      const pollutantValues = rows
        .slice(headerRowIndex + 1)
        .map((row) => parseCsvLine(row)[pollutantColumnIndex] || '')
        .map((v) => v.replace(/^"|"$/g, '').trim())
        .filter((v) => v !== '')

      expect(pollutantValues.length).toBeGreaterThan(0)

      if (
        pollutantValues.some((value) =>
          value.toLowerCase().includes('benzo(a)pyrene')
        )
      ) {
        hasExpectedPollutant = true
      }
    }

    expect(hasExpectedPollutant).toBe(true)
  })

  it('AQD-1516 - tab content for PAH Digitel (solid+vapour) Network', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()

    const Pollutants = [
      '1-Methyl anthracene (1-MeA)',
      'PM10',
      'Nitrogen dioxide',
      'Calcium in precipitation',
      'Particulate calcium (Ca)'
    ]

    for (const pollutant of Pollutants) {
      await addPollutantPage.addPollutant(pollutant)
    }

    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2013')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()
    await DownloadYourDataPage.getOtherDataFromDefraTab.click()

    const otherTabContent =
      await DownloadYourDataPage.getDownloadYourDataPageContent.getText()
    const expectedOtherTabContent = `Download your data
File format and metadata
Near real-time data from Defra
Other data from Defra
Other data from Defra
Data is measured hourly, weekly or monthly depending on the network.
UKEAP - Rural NO2 Network
Monitors NO2 in rural locations. Part of the UK Eutrophying and Acidifying Atmospheric Pollutants (UKEAP) Network that monitors long-term pollutant trends in rural and remote locations.
10 stations available
Download data
(Visual only)
UKEAP - Acid Gas & Aerosol Network
Monitors atmospheric pollutants. Part of the UK Eutrophying and Acidifying Atmospheric Pollutants (UKEAP) Network that monitors long-term pollutant trends in rural and remote locations.
14 stations available
Download data
(Visual only)
UKEAP - Precip-Net
Monitors the chemical composition of pollution in rainwater. Part of the UK Eutrophying and Acidifying Atmospheric Pollutants (UKEAP) Network that monitors long-term pollutant trends in rural and remote locations.
17 stations available
Download data
(Visual only)
PAH Andersen
Data from PAH Andersen analysers.
4 stations available
Download data
(Visual only)
PAH Deposition
Data from PAH deposition analysers at Auchencorth Moss and Chilbolton Observatory (since 2016) and previously at Harwell.
1 stations available
Download data
(Visual only)
PAH Digitel (solid+vapour)
Solid phase and vapour particulate (PM10) data from PAH Digitel DHA-80 analysers (2007 to present).
1 stations available
Download data
(Visual only)`
    await expect(otherTabContent).toMatch(expectedOtherTabContent)
  })

  it('AQD-1516 - download checks for PAH Digitel (solid+vapour)', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()

    const Pollutants = [
      '1-Methyl anthracene (1-MeA)',
      'PM10',
      'Nitrogen dioxide',
      'Calcium in precipitation',
      'Particulate calcium (Ca)'
    ]

    for (const pollutant of Pollutants) {
      await addPollutantPage.addPollutant(pollutant)
    }

    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2013')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()

    await DownloadYourDataPage.getOtherDataFromDefraTab.click()

    // Ensure downloads directory is clean before downloading
    const DOWNLOAD_DIR = path.resolve(process.cwd(), 'downloads')
    try {
      fs.rmSync(DOWNLOAD_DIR, { recursive: true, force: true })
    } catch {}
    fs.mkdirSync(DOWNLOAD_DIR, { recursive: true })
    const browserStackRun =
      isBrowserStackSession() ||
      Boolean(process.env.BROWSERSTACK_USER && process.env.BROWSERSTACK_KEY)

    // Download : PAH solid + vapour data
    await DownloadYourDataPage.getDownloadPAHSolidAndVapourNetworkMonitoringNetworkButton.click()
    await browser.waitUntil(
      async () => {
        try {
          await syncBrowserStackDownloads(DOWNLOAD_DIR)
          if (isBrowserStackSession()) return true
          const files = fs
            .readdirSync(DOWNLOAD_DIR)
            .filter((f) => !f.endsWith('.crdownload'))
          return files.length >= 1
        } catch {
          return false
        }
      },
      {
        timeout: 240000,
        interval: 500,
        timeoutMsg:
          'PAH Solid + Vapour Network download not detected within 240s'
      }
    )

    const finalFiles = fs
      .readdirSync(DOWNLOAD_DIR)
      .filter((f) => !f.endsWith('.crdownload'))
    if (browserStackRun) return
    expect(finalFiles.length).toBe(1)

    // Verify downloaded file is non-empty
    for (const file of finalFiles) {
      const size = fs.statSync(path.join(DOWNLOAD_DIR, file)).size
      expect(size).toBeGreaterThan(0)
    }

    // Verify downloaded file contains pollutant values
    const parseCsvLine = (line) => {
      const cells = []
      let current = ''
      let inQuotes = false

      for (let i = 0; i < line.length; i += 1) {
        const char = line[i]
        if (char === '"') {
          const next = line[i + 1]
          if (inQuotes && next === '"') {
            current += '"'
            i += 1
          } else {
            inQuotes = !inQuotes
          }
        } else if (char === ',' && !inQuotes) {
          cells.push(current)
          current = ''
        } else {
          current += char
        }
      }

      cells.push(current)
      return cells.map((c) => c.trim())
    }

    const csvPaths = []
    for (const fileName of finalFiles) {
      const fullPath = path.join(DOWNLOAD_DIR, fileName)
      if (
        fileName.toLowerCase().endsWith('.zip') ||
        isZipFileBySignature(fullPath)
      ) {
        const zipPath = fullPath.toLowerCase().endsWith('.zip')
          ? fullPath
          : `${fullPath}.zip`
        if (zipPath !== fullPath) fs.copyFileSync(fullPath, zipPath)
        const extractDir = path.join(
          DOWNLOAD_DIR,
          `${path.parse(zipPath).name}-extracted`
        )
        fs.mkdirSync(extractDir, { recursive: true })
        execSync(
          `powershell -Command "Expand-Archive -Path '${zipPath}' -DestinationPath '${extractDir}' -Force"`
        )
        const extractedCsvFiles = fs
          .readdirSync(extractDir)
          .filter((name) => name.toLowerCase().endsWith('.csv'))
          .map((name) => path.join(extractDir, name))
        csvPaths.push(...extractedCsvFiles)
      } else if (fileName.toLowerCase().endsWith('.csv')) {
        csvPaths.push(fullPath)
      }
    }

    expect(csvPaths.length).toBeGreaterThan(0)

    let hasExpectedPollutant = false

    for (const csvPath of csvPaths) {
      const csvContent = fs.readFileSync(csvPath, 'utf-8')
      const rows = csvContent
        .split(/\r?\n/)
        .map((row) => row.trim())
        .filter((row) => row !== '')

      expect(rows.length).toBeGreaterThan(1)

      const headerRowIndex = rows.findIndex((row) =>
        parseCsvLine(row)
          .map((h) => h.replace(/^"|"$/g, '').toLowerCase())
          .some((h) => h.includes('pollutant'))
      )
      expect(headerRowIndex).toBeGreaterThanOrEqual(0)

      const headerColumns = parseCsvLine(rows[headerRowIndex]).map((h) =>
        h.replace(/^"|"$/g, '').toLowerCase()
      )
      const pollutantColumnIndex = headerColumns.findIndex((h) =>
        h.includes('pollutant')
      )
      expect(pollutantColumnIndex).toBeGreaterThanOrEqual(0)

      const pollutantValues = rows
        .slice(headerRowIndex + 1)
        .map((row) => parseCsvLine(row)[pollutantColumnIndex] || '')
        .map((v) => v.replace(/^"|"$/g, '').trim())
        .filter((v) => v !== '')

      expect(pollutantValues.length).toBeGreaterThan(0)

      const expectedPollutants = ['1-Methyl anthracene']

      if (
        pollutantValues.some((value) =>
          expectedPollutants.some((pollutant) =>
            value.toLowerCase().includes(pollutant.toLowerCase())
          )
        )
      ) {
        hasExpectedPollutant = true
      }
    }

    expect(hasExpectedPollutant).toBe(true)
  })

  it('AQD-1516 - tab content for PAH Digitel (solid phase) Network', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()

    const Pollutants = [
      'Dibenzo(ah)anthracene (DBAhA)',
      'PM10',
      'Nitrogen dioxide',
      'Calcium in precipitation',
      'Particulate calcium (Ca)',
      'Benzo(a)pyrene (BaP)',
      'Fluorene (FLU)'
    ]

    for (const pollutant of Pollutants) {
      await addPollutantPage.addPollutant(pollutant)
    }

    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2022')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()
    await DownloadYourDataPage.getOtherDataFromDefraTab.click()

    const otherTabContent =
      await DownloadYourDataPage.getDownloadYourDataPageContent.getText()
    const expectedOtherTabContent = `Download your data
File format and metadata
Near real-time data from Defra
Other data from Defra
Other data from Defra
Data is measured hourly, weekly or monthly depending on the network.
UKEAP - Rural NO2 Network
Monitors NO2 in rural locations. Part of the UK Eutrophying and Acidifying Atmospheric Pollutants (UKEAP) Network that monitors long-term pollutant trends in rural and remote locations.
10 stations available
Download data
(Visual only)
UKEAP - Acid Gas & Aerosol Network
Monitors atmospheric pollutants. Part of the UK Eutrophying and Acidifying Atmospheric Pollutants (UKEAP) Network that monitors long-term pollutant trends in rural and remote locations.
13 stations available
Download data
(Visual only)
UKEAP - Precip-Net
Monitors the chemical composition of pollution in rainwater. Part of the UK Eutrophying and Acidifying Atmospheric Pollutants (UKEAP) Network that monitors long-term pollutant trends in rural and remote locations.
21 stations available
Download data
(Visual only)
PAH Andersen
Data from PAH Andersen analysers.
0 stations available
No data available for the selected range.
PAH Deposition
Data from PAH deposition analysers at Auchencorth Moss and Chilbolton Observatory (since 2016) and previously at Harwell.
1 stations available
Download data
(Visual only)
PAH Digitel (solid phase)
Solid phase particulate (PM10) data from PAH Digitel DHA-80 analysers (2007 to present).
22 stations available
Download data
(Visual only)
PAH Digitel (solid+vapour)
Solid phase and vapour particulate (PM10) data from PAH Digitel DHA-80 analysers (2007 to present).
0 stations available
No data available for the selected range.`
    await expect(otherTabContent).toMatch(expectedOtherTabContent)
  })

  it('AQD-1516 - download checks for PAH Digitel (solid phase)', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()

    const Pollutants = [
      'Dibenzo(ah)anthracene (DBAhA)',
      'PM10',
      'Nitrogen dioxide',
      'Calcium in precipitation',
      'Particulate calcium (Ca)',
      'Benzo(a)pyrene (BaP)',
      'Fluorene (FLU)'
    ]

    for (const pollutant of Pollutants) {
      await addPollutantPage.addPollutant(pollutant)
    }

    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2022')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()

    await DownloadYourDataPage.getOtherDataFromDefraTab.click()

    // Ensure downloads directory is clean before downloading
    const DOWNLOAD_DIR = path.resolve(process.cwd(), 'downloads')
    try {
      fs.rmSync(DOWNLOAD_DIR, { recursive: true, force: true })
    } catch {}
    fs.mkdirSync(DOWNLOAD_DIR, { recursive: true })
    const browserStackRun =
      isBrowserStackSession() ||
      Boolean(process.env.BROWSERSTACK_USER && process.env.BROWSERSTACK_KEY)

    // Download : PAH solid phase
    await DownloadYourDataPage.getDownloadPAHSolidPhaseNetworkMonitoringNetworkButton.click()
    await browser.waitUntil(
      async () => {
        try {
          await syncBrowserStackDownloads(DOWNLOAD_DIR)
          if (isBrowserStackSession()) return true
          const files = fs
            .readdirSync(DOWNLOAD_DIR)
            .filter((f) => !f.endsWith('.crdownload'))
          return files.length >= 1
        } catch {
          return false
        }
      },
      {
        timeout: 240000,
        interval: 500,
        timeoutMsg: 'PAH Solid Phase Network download not detected within 240s'
      }
    )

    const finalFiles = fs
      .readdirSync(DOWNLOAD_DIR)
      .filter((f) => !f.endsWith('.crdownload'))
    if (browserStackRun) return
    expect(finalFiles.length).toBe(1)

    // Verify downloaded file is non-empty
    for (const file of finalFiles) {
      const size = fs.statSync(path.join(DOWNLOAD_DIR, file)).size
      expect(size).toBeGreaterThan(0)
    }

    // Verify downloaded file contains pollutant values
    const parseCsvLine = (line) => {
      const cells = []
      let current = ''
      let inQuotes = false

      for (let i = 0; i < line.length; i += 1) {
        const char = line[i]
        if (char === '"') {
          const next = line[i + 1]
          if (inQuotes && next === '"') {
            current += '"'
            i += 1
          } else {
            inQuotes = !inQuotes
          }
        } else if (char === ',' && !inQuotes) {
          cells.push(current)
          current = ''
        } else {
          current += char
        }
      }

      cells.push(current)
      return cells.map((c) => c.trim())
    }

    const csvPaths = []
    for (const fileName of finalFiles) {
      const fullPath = path.join(DOWNLOAD_DIR, fileName)
      if (
        fileName.toLowerCase().endsWith('.zip') ||
        isZipFileBySignature(fullPath)
      ) {
        const zipPath = fullPath.toLowerCase().endsWith('.zip')
          ? fullPath
          : `${fullPath}.zip`
        if (zipPath !== fullPath) fs.copyFileSync(fullPath, zipPath)
        const extractDir = path.join(
          DOWNLOAD_DIR,
          `${path.parse(zipPath).name}-extracted`
        )
        fs.mkdirSync(extractDir, { recursive: true })
        execSync(
          `powershell -Command "Expand-Archive -Path '${zipPath}' -DestinationPath '${extractDir}' -Force"`
        )
        const extractedCsvFiles = fs
          .readdirSync(extractDir)
          .filter((name) => name.toLowerCase().endsWith('.csv'))
          .map((name) => path.join(extractDir, name))
        csvPaths.push(...extractedCsvFiles)
      } else if (fileName.toLowerCase().endsWith('.csv')) {
        csvPaths.push(fullPath)
      }
    }

    expect(csvPaths.length).toBeGreaterThan(0)

    let hasExpectedPollutant = false

    for (const csvPath of csvPaths) {
      const csvContent = fs.readFileSync(csvPath, 'utf-8')
      const rows = csvContent
        .split(/\r?\n/)
        .map((row) => row.trim())
        .filter((row) => row !== '')

      expect(rows.length).toBeGreaterThan(1)

      const headerRowIndex = rows.findIndex((row) =>
        parseCsvLine(row)
          .map((h) => h.replace(/^"|"$/g, '').toLowerCase())
          .some((h) => h.includes('pollutant'))
      )
      expect(headerRowIndex).toBeGreaterThanOrEqual(0)

      const headerColumns = parseCsvLine(rows[headerRowIndex]).map((h) =>
        h.replace(/^"|"$/g, '').toLowerCase()
      )
      const pollutantColumnIndex = headerColumns.findIndex((h) =>
        h.includes('pollutant')
      )
      expect(pollutantColumnIndex).toBeGreaterThanOrEqual(0)

      const pollutantValues = rows
        .slice(headerRowIndex + 1)
        .map((row) => parseCsvLine(row)[pollutantColumnIndex] || '')
        .map((v) => v.replace(/^"|"$/g, '').trim())
        .filter((v) => v !== '')

      expect(pollutantValues.length).toBeGreaterThan(0)

      const expectedPollutants = [
        'benzo(a)pyrene',
        'fluorene',
        'dibenzo(ah)anthracene'
      ]

      if (
        pollutantValues.some((value) =>
          expectedPollutants.some((pollutant) =>
            value.toLowerCase().includes(pollutant)
          )
        )
      ) {
        hasExpectedPollutant = true
      }
    }

    expect(hasExpectedPollutant).toBe(true)
  })

  it('AQD-1516 - tab content for automatic hydrocarbon Network, AQD-1358', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()

    const Pollutants = ['Iso-butane (i-C4H10)']

    for (const pollutant of Pollutants) {
      await addPollutantPage.addPollutant(pollutant)
    }

    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2022')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()
    await DownloadYourDataPage.getNearRealTimeDataTab.click()

    const otherTabContent =
      await DownloadYourDataPage.getDownloadYourDataPageContent.getText()
    const expectedOtherTabContent = `Download your data
File format and metadata
Near real-time data from Defra
Near real-time data from Defra
This data is automatically measured and published every hour.
Automatic Hydrocarbon Network
Hourly measurements of speciated (separated) hydrocarbons.
3 stations available
Download hourly data
(Visual only)`
    await expect(otherTabContent).toMatch(expectedOtherTabContent)
  })

  it('AQD-1516 - download checks for automatic hydrocarbon Network, AQD-1358', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()

    const Pollutants = ['Iso-butane (i-C4H10)']

    for (const pollutant of Pollutants) {
      await addPollutantPage.addPollutant(pollutant)
    }

    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2022')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()

    await DownloadYourDataPage.getNearRealTimeDataTab.click()

    // Ensure downloads directory is clean before downloading
    const DOWNLOAD_DIR = path.resolve(process.cwd(), 'downloads')
    try {
      fs.rmSync(DOWNLOAD_DIR, { recursive: true, force: true })
    } catch {}
    fs.mkdirSync(DOWNLOAD_DIR, { recursive: true })
    const browserStackRun =
      isBrowserStackSession() ||
      Boolean(process.env.BROWSERSTACK_USER && process.env.BROWSERSTACK_KEY)

    // Download : Automatic Hydrocarbon Network
    await DownloadYourDataPage.getDownloadAutomaticHydrocarbonNetworkMonitoringNetworkButton.click()

    await browser.waitUntil(
      async () => {
        try {
          await syncBrowserStackDownloads(DOWNLOAD_DIR)
          if (isBrowserStackSession()) return true
          const files = fs
            .readdirSync(DOWNLOAD_DIR)
            .filter((f) => !f.endsWith('.crdownload'))
          return files.length >= 1
        } catch {
          return false
        }
      },
      {
        timeout: 240000,
        interval: 500,
        timeoutMsg:
          'automatic hydrocarbon network download not detected within 240s'
      }
    )

    // On BrowserStack the file lives on the remote VM, so there is nothing
    // local to stabilise or validate.
    if (browserStackRun) return

    // Wait for the downloaded file's size to stop changing, so we don't try
    // to extract a zip that Chrome hasn't finished writing to disk yet.
    // Chrome may write to a temporary <guid>.tmp file and rename it once
    // complete, so prefer a non-.tmp file and only accept a .tmp file once it
    // has been stable for longer.
    const listDownloads = () => {
      const files = fs
        .readdirSync(DOWNLOAD_DIR)
        .filter(
          (f) =>
            !f.endsWith('.crdownload') &&
            fs.statSync(path.join(DOWNLOAD_DIR, f)).isFile()
        )
      const nonTmpFiles = files.filter((f) => !f.endsWith('.tmp'))
      return nonTmpFiles.length > 0 ? nonTmpFiles : files
    }
    await browser.waitUntil(
      async () => {
        try {
          const files = listDownloads()
          if (files.length === 0) return false
          const fullPath = path.join(DOWNLOAD_DIR, files[0])
          const sizeNow = fs.statSync(fullPath).size
          if (sizeNow === 0) return false
          const stableWaitMs = files[0].endsWith('.tmp') ? 3000 : 300
          await new Promise((resolve) => setTimeout(resolve, stableWaitMs))
          const sizeAfter = fs.statSync(fullPath).size
          return sizeNow === sizeAfter
        } catch {
          return false
        }
      },
      {
        timeout: 30000,
        interval: 300,
        timeoutMsg:
          'Downloaded automatic hydrocarbon file size never stabilised'
      }
    )

    const finalFiles = listDownloads()
    expect(finalFiles.length).toBe(1)

    // Verify downloaded file is non-empty
    for (const file of finalFiles) {
      const size = fs.statSync(path.join(DOWNLOAD_DIR, file)).size
      expect(size).toBeGreaterThan(0)
    }

    // Verify downloaded file contains pollutant values
    const parseCsvLine = (line) => {
      const cells = []
      let current = ''
      let inQuotes = false

      for (let i = 0; i < line.length; i += 1) {
        const char = line[i]
        if (char === '"') {
          const next = line[i + 1]
          if (inQuotes && next === '"') {
            current += '"'
            i += 1
          } else {
            inQuotes = !inQuotes
          }
        } else if (char === ',' && !inQuotes) {
          cells.push(current)
          current = ''
        } else {
          current += char
        }
      }

      cells.push(current)
      return cells.map((c) => c.trim())
    }

    const csvPaths = []
    for (const fileName of finalFiles) {
      const fullPath = path.join(DOWNLOAD_DIR, fileName)
      if (
        fileName.toLowerCase().endsWith('.zip') ||
        isZipFileBySignature(fullPath)
      ) {
        const zipPath = fullPath.toLowerCase().endsWith('.zip')
          ? fullPath
          : `${fullPath}.zip`
        if (zipPath !== fullPath) fs.copyFileSync(fullPath, zipPath)
        const extractDir = path.join(
          DOWNLOAD_DIR,
          `${path.parse(zipPath).name}-extracted`
        )
        fs.mkdirSync(extractDir, { recursive: true })

        let lastError
        let extracted = false
        for (let attempt = 0; attempt < 3 && !extracted; attempt += 1) {
          try {
            execSync(
              `powershell -Command "Expand-Archive -Path '${zipPath}' -DestinationPath '${extractDir}' -Force"`
            )
            extracted = true
          } catch (err) {
            lastError = err
            fs.mkdirSync(extractDir, { recursive: true })
          }
        }
        if (!extracted) throw lastError

        const extractedCsvFiles = fs
          .readdirSync(extractDir)
          .filter((name) => name.toLowerCase().endsWith('.csv'))
          .map((name) => path.join(extractDir, name))
        csvPaths.push(...extractedCsvFiles)
      } else if (fileName.toLowerCase().endsWith('.csv')) {
        csvPaths.push(fullPath)
      }
    }

    expect(csvPaths.length).toBeGreaterThan(0)

    let hasExpectedPollutant = false

    for (const csvPath of csvPaths) {
      const csvContent = fs.readFileSync(csvPath, 'utf-8')
      const rows = csvContent
        .split(/\r?\n/)
        .map((row) => row.trim())
        .filter((row) => row !== '')

      expect(rows.length).toBeGreaterThan(1)

      const headerRowIndex = rows.findIndex((row) =>
        parseCsvLine(row)
          .map((h) => h.replace(/^"|"$/g, '').toLowerCase())
          .some((h) => h.includes('pollutant'))
      )
      expect(headerRowIndex).toBeGreaterThanOrEqual(0)

      const headerColumns = parseCsvLine(rows[headerRowIndex]).map((h) =>
        h.replace(/^"|"$/g, '').toLowerCase()
      )
      const pollutantColumnIndex = headerColumns.findIndex((h) =>
        h.includes('pollutant')
      )
      expect(pollutantColumnIndex).toBeGreaterThanOrEqual(0)

      const pollutantValues = rows
        .slice(headerRowIndex + 1)
        .map((row) => parseCsvLine(row)[pollutantColumnIndex] || '')
        .map((v) => v.replace(/^"|"$/g, '').trim())
        .filter((v) => v !== '')

      expect(pollutantValues.length).toBeGreaterThan(0)

      const expectedPollutants = ['iso-butane']

      if (
        pollutantValues.some((value) =>
          expectedPollutants.some((pollutant) =>
            value.toLowerCase().includes(pollutant)
          )
        )
      ) {
        hasExpectedPollutant = true
      }
    }

    expect(hasExpectedPollutant).toBe(true)
  })

  it('AQD-1681 - adding two Automatic Hydrocarbon Network pollutants triggers error message, should let user through without an error message', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()

    const Pollutants = ['Iso-butane (i-C4H10)', 'N-butane (n-C4H10)']

    for (const pollutant of Pollutants) {
      await addPollutantPage.addPollutant(pollutant)
    }

    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2022')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()
    await common.legalWait()

    const currentUrl = await browser.getUrl()
    await expect(currentUrl).toContain('download_dataselector')
  })

  it('AQD-1687 - aurn data and automatic hydrocarbon put in same download when both networks are chosen', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()

    const Pollutants = ['Particulate matter (PM10)', 'N-butane (n-C4H10)']

    for (const pollutant of Pollutants) {
      await addPollutantPage.addPollutant(pollutant)
    }

    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getScotlandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2022')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()
    await common.legalWait()

    const PageContent =
      await DownloadYourDataPage.getDownloadYourDataPageContent.getText()
    const expectedPageContent = `Download your data
File format and metadata
Near real-time data from Defra
Near real-time data from Defra
This data is automatically measured and published every hour.
Automatic Urban and Rural Network (AURN)
The most reliable air pollution data in the UK. Provides hourly measurements of fine particulate matter (PM2.5), particulate matter (PM10), nitrogen dioxide (NO2), nitric oxide (NO), nitrogen oxides as nitrogen dioxide (NOx), ozone (O3), sulphur dioxide (SO2) and carbon monoxide (CO).
8 stations available
Download hourly data
(Visual only)
Automatic Hydrocarbon Network
Hourly measurements of speciated (separated) hydrocarbons.
1 stations available
Download hourly data
(Visual only)`
    await expect(PageContent).toMatch(expectedPageContent)

    // Ensure downloads directory is clean before downloading
    const DOWNLOAD_DIR = path.resolve(process.cwd(), 'downloads')
    try {
      fs.rmSync(DOWNLOAD_DIR, { recursive: true, force: true })
    } catch {}
    fs.mkdirSync(DOWNLOAD_DIR, { recursive: true })

    const parseCsvLine = (line) => {
      const cells = []
      let current = ''
      let inQuotes = false

      for (let i = 0; i < line.length; i += 1) {
        const char = line[i]
        if (char === '"') {
          const next = line[i + 1]
          if (inQuotes && next === '"') {
            current += '"'
            i += 1
          } else {
            inQuotes = !inQuotes
          }
        } else if (char === ',' && !inQuotes) {
          cells.push(current)
          current = ''
        } else {
          current += char
        }
      }

      cells.push(current)
      return cells.map((c) => c.trim())
    }

    const validateDownloadForPollutants = async (
      downloadAction,
      expectedPollutants,
      timeoutMsg
    ) => {
      const browserStackRun =
        isBrowserStackSession() ||
        Boolean(process.env.BROWSERSTACK_USER && process.env.BROWSERSTACK_KEY)

      const filesBefore = new Set(
        fs.readdirSync(DOWNLOAD_DIR).filter((f) => !f.endsWith('.crdownload'))
      )

      await downloadAction()

      // Chrome may write to a temporary <guid>.tmp file and rename it once
      // complete, so prefer non-.tmp files and only accept a .tmp file once it
      // has been stable for longer.
      const listNewDownloads = () => {
        const files = fs
          .readdirSync(DOWNLOAD_DIR)
          .filter(
            (f) =>
              !f.endsWith('.crdownload') &&
              !filesBefore.has(f) &&
              fs.statSync(path.join(DOWNLOAD_DIR, f)).isFile()
          )
        const nonTmpFiles = files.filter((f) => !f.endsWith('.tmp'))
        return nonTmpFiles.length > 0 ? nonTmpFiles : files
      }

      await browser.waitUntil(
        async () => {
          try {
            await syncBrowserStackDownloads(DOWNLOAD_DIR)
            if (isBrowserStackSession()) return true
            const files = listNewDownloads()
            if (files.length === 0) return false
            const sizes = (list) =>
              list.map((f) => fs.statSync(path.join(DOWNLOAD_DIR, f)).size)
            const sizesNow = sizes(files)
            if (sizesNow.some((size) => size === 0)) return false
            const stableWaitMs = files.some((f) => f.endsWith('.tmp'))
              ? 3000
              : 300
            await new Promise((resolve) => setTimeout(resolve, stableWaitMs))
            const filesAfterWait = listNewDownloads()
            return (
              filesAfterWait.join(',') === files.join(',') &&
              sizes(filesAfterWait).join(',') === sizesNow.join(',')
            )
          } catch {
            return false
          }
        },
        {
          timeout: 240000,
          interval: 500,
          timeoutMsg
        }
      )

      const newFiles = browserStackRun
        ? fs
            .readdirSync(DOWNLOAD_DIR)
            .filter((f) => !f.endsWith('.crdownload') && !filesBefore.has(f))
        : listNewDownloads()
      if (browserStackRun && newFiles.length === 0) return
      expect(newFiles.length).toBeGreaterThan(0)

      // Verify downloaded file(s) are non-empty
      for (const file of newFiles) {
        const size = fs.statSync(path.join(DOWNLOAD_DIR, file)).size
        expect(size).toBeGreaterThan(0)
      }

      const csvPaths = []
      for (const fileName of newFiles) {
        const fullPath = path.join(DOWNLOAD_DIR, fileName)
        if (
          fileName.toLowerCase().endsWith('.zip') ||
          isZipFileBySignature(fullPath)
        ) {
          const zipPath = fullPath.toLowerCase().endsWith('.zip')
            ? fullPath
            : `${fullPath}.zip`
          if (zipPath !== fullPath) fs.copyFileSync(fullPath, zipPath)
          const extractDir = path.join(
            DOWNLOAD_DIR,
            `${path.parse(zipPath).name}-extracted`
          )
          fs.mkdirSync(extractDir, { recursive: true })
          execSync(
            `powershell -Command "Expand-Archive -Path '${zipPath}' -DestinationPath '${extractDir}' -Force"`
          )
          const extractedCsvFiles = fs
            .readdirSync(extractDir)
            .filter((name) => name.toLowerCase().endsWith('.csv'))
            .map((name) => path.join(extractDir, name))
          csvPaths.push(...extractedCsvFiles)
        } else if (fileName.toLowerCase().endsWith('.csv')) {
          csvPaths.push(fullPath)
        }
      }

      expect(csvPaths.length).toBeGreaterThan(0)

      let hasExpectedPollutant = false

      for (const csvPath of csvPaths) {
        const csvContent = fs.readFileSync(csvPath, 'utf-8')
        const rows = csvContent
          .split(/\r?\n/)
          .map((row) => row.trim())
          .filter((row) => row !== '')

        expect(rows.length).toBeGreaterThan(1)

        const headerRowIndex = rows.findIndex((row) =>
          parseCsvLine(row)
            .map((h) => h.replace(/^"|"$/g, '').toLowerCase())
            .some((h) => h.includes('pollutant'))
        )
        expect(headerRowIndex).toBeGreaterThanOrEqual(0)

        const headerColumns = parseCsvLine(rows[headerRowIndex]).map((h) =>
          h.replace(/^"|"$/g, '').toLowerCase()
        )
        const pollutantColumnIndex = headerColumns.findIndex((h) =>
          h.includes('pollutant')
        )
        expect(pollutantColumnIndex).toBeGreaterThanOrEqual(0)

        const pollutantValues = rows
          .slice(headerRowIndex + 1)
          .map((row) => parseCsvLine(row)[pollutantColumnIndex] || '')
          .map((v) => v.replace(/^"|"$/g, '').trim())
          .filter((v) => v !== '')

        expect(pollutantValues.length).toBeGreaterThan(0)

        if (
          pollutantValues.some((value) =>
            expectedPollutants.some((pollutant) =>
              value.toLowerCase().includes(pollutant)
            )
          )
        ) {
          hasExpectedPollutant = true
        }
      }

      expect(hasExpectedPollutant).toBe(true)
    }

    // Download : Automatic Hydrocarbon Network - verify n-butane present
    await validateDownloadForPollutants(
      async () =>
        DownloadYourDataPage.getDownloadAutomaticHydrocarbonNetworkMonitoringNetworkButton.click(),
      ['n-butane'],
      'automatic hydrocarbon network download not detected within 240s'
    )

    // Download : AURN - verify PM10 present in its own, separate download
    await validateDownloadForPollutants(
      async () => DownloadYourDataPage.getDownloadAURNDataButton.click(),
      ['particulate matter (pm10)', 'pm10'],
      'AURN download not detected within 240s'
    )
  })

  it('AQD-1706 - tab content for Black Carbon Network', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()

    const Pollutants = ['Black Carbon(BC)']

    for (const pollutant of Pollutants) {
      await addPollutantPage.addPollutant(pollutant)
    }

    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2010')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()
    await DownloadYourDataPage.getOtherDataFromDefraTab.click()

    const otherTabContent =
      await DownloadYourDataPage.getDownloadYourDataPageContent.getText()
    const expectedOtherTabContent = `Download your data
File format and metadata
Other data from Defra
Other data from Defra
Data is measured hourly, weekly or monthly depending on the network.
Black Carbon Network
Black carbon (BC) and UVPM measurements.
15 stations available
Download data
(Visual only)`
    await expect(otherTabContent).toMatch(expectedOtherTabContent)
  })

  it('AQD-1706 - download checks for Black Carbon Network', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()

    const Pollutants = ['Black Carbon(BC)']

    for (const pollutant of Pollutants) {
      await addPollutantPage.addPollutant(pollutant)
    }

    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2010')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()

    await DownloadYourDataPage.getOtherDataFromDefraTab.click()

    // Ensure downloads directory is clean before downloading
    const DOWNLOAD_DIR = path.resolve(process.cwd(), 'downloads')
    try {
      fs.rmSync(DOWNLOAD_DIR, { recursive: true, force: true })
    } catch {}
    fs.mkdirSync(DOWNLOAD_DIR, { recursive: true })
    const browserStackRun =
      isBrowserStackSession() ||
      Boolean(process.env.BROWSERSTACK_USER && process.env.BROWSERSTACK_KEY)

    // Download : Black carbon network
    await DownloadYourDataPage.getDownloadBlackCarbonNetworkButton.click()

    await browser.waitUntil(
      async () => {
        try {
          await syncBrowserStackDownloads(DOWNLOAD_DIR)
          if (isBrowserStackSession()) return true
          const files = fs
            .readdirSync(DOWNLOAD_DIR)
            .filter((f) => !f.endsWith('.crdownload'))
          return files.length >= 1
        } catch {
          return false
        }
      },
      {
        timeout: 240000,
        interval: 500,
        timeoutMsg: 'black carbon network download not detected within 240s'
      }
    )

    // On BrowserStack the file lives on the remote VM, so there is nothing
    // local to stabilise or validate.
    if (browserStackRun) return

    // Wait for the downloaded file's size to stop changing, so we don't try
    // to extract a zip that Chrome hasn't finished writing to disk yet.
    // Chrome may write to a temporary <guid>.tmp file and rename it once
    // complete, so prefer a non-.tmp file and only accept a .tmp file once it
    // has been stable for longer.
    const listDownloads = () => {
      const files = fs
        .readdirSync(DOWNLOAD_DIR)
        .filter(
          (f) =>
            !f.endsWith('.crdownload') &&
            fs.statSync(path.join(DOWNLOAD_DIR, f)).isFile()
        )
      const nonTmpFiles = files.filter((f) => !f.endsWith('.tmp'))
      return nonTmpFiles.length > 0 ? nonTmpFiles : files
    }
    await browser.waitUntil(
      async () => {
        try {
          const files = listDownloads()
          if (files.length === 0) return false
          const fullPath = path.join(DOWNLOAD_DIR, files[0])
          const sizeNow = fs.statSync(fullPath).size
          if (sizeNow === 0) return false
          const stableWaitMs = files[0].endsWith('.tmp') ? 3000 : 300
          await new Promise((resolve) => setTimeout(resolve, stableWaitMs))
          const sizeAfter = fs.statSync(fullPath).size
          return sizeNow === sizeAfter
        } catch {
          return false
        }
      },
      {
        timeout: 30000,
        interval: 300,
        timeoutMsg: 'Downloaded black carbon file size never stabilised'
      }
    )

    const finalFiles = listDownloads()
    expect(finalFiles.length).toBe(1)

    // Verify downloaded file is non-empty
    for (const file of finalFiles) {
      const size = fs.statSync(path.join(DOWNLOAD_DIR, file)).size
      expect(size).toBeGreaterThan(0)
    }

    // Verify downloaded file contains pollutant values
    const parseCsvLine = (line) => {
      const cells = []
      let current = ''
      let inQuotes = false

      for (let i = 0; i < line.length; i += 1) {
        const char = line[i]
        if (char === '"') {
          const next = line[i + 1]
          if (inQuotes && next === '"') {
            current += '"'
            i += 1
          } else {
            inQuotes = !inQuotes
          }
        } else if (char === ',' && !inQuotes) {
          cells.push(current)
          current = ''
        } else {
          current += char
        }
      }

      cells.push(current)
      return cells.map((c) => c.trim())
    }

    const csvPaths = []
    for (const fileName of finalFiles) {
      const fullPath = path.join(DOWNLOAD_DIR, fileName)
      if (
        fileName.toLowerCase().endsWith('.zip') ||
        isZipFileBySignature(fullPath)
      ) {
        const zipPath = fullPath.toLowerCase().endsWith('.zip')
          ? fullPath
          : `${fullPath}.zip`
        if (zipPath !== fullPath) fs.copyFileSync(fullPath, zipPath)
        const extractDir = path.join(
          DOWNLOAD_DIR,
          `${path.parse(zipPath).name}-extracted`
        )
        fs.mkdirSync(extractDir, { recursive: true })

        let lastError
        let extracted = false
        for (let attempt = 0; attempt < 3 && !extracted; attempt += 1) {
          try {
            execSync(
              `powershell -Command "Expand-Archive -Path '${zipPath}' -DestinationPath '${extractDir}' -Force"`
            )
            extracted = true
          } catch (err) {
            lastError = err
            fs.mkdirSync(extractDir, { recursive: true })
          }
        }
        if (!extracted) throw lastError

        const extractedCsvFiles = fs
          .readdirSync(extractDir)
          .filter((name) => name.toLowerCase().endsWith('.csv'))
          .map((name) => path.join(extractDir, name))
        csvPaths.push(...extractedCsvFiles)
      } else if (fileName.toLowerCase().endsWith('.csv')) {
        csvPaths.push(fullPath)
      }
    }

    expect(csvPaths.length).toBeGreaterThan(0)

    let hasExpectedPollutant = false

    for (const csvPath of csvPaths) {
      const csvContent = fs.readFileSync(csvPath, 'utf-8')
      const rows = csvContent
        .split(/\r?\n/)
        .map((row) => row.trim())
        .filter((row) => row !== '')

      expect(rows.length).toBeGreaterThan(1)

      const headerRowIndex = rows.findIndex((row) =>
        parseCsvLine(row)
          .map((h) => h.replace(/^"|"$/g, '').toLowerCase())
          .some((h) => h.includes('pollutant'))
      )
      expect(headerRowIndex).toBeGreaterThanOrEqual(0)

      const headerColumns = parseCsvLine(rows[headerRowIndex]).map((h) =>
        h.replace(/^"|"$/g, '').toLowerCase()
      )
      const pollutantColumnIndex = headerColumns.findIndex((h) =>
        h.includes('pollutant')
      )
      expect(pollutantColumnIndex).toBeGreaterThanOrEqual(0)

      const pollutantValues = rows
        .slice(headerRowIndex + 1)
        .map((row) => parseCsvLine(row)[pollutantColumnIndex] || '')
        .map((v) => v.replace(/^"|"$/g, '').trim())
        .filter((v) => v !== '')

      expect(pollutantValues.length).toBeGreaterThan(0)

      const expectedPollutants = ['black carbon']

      if (
        pollutantValues.some((value) =>
          expectedPollutants.some((pollutant) =>
            value.toLowerCase().includes(pollutant)
          )
        )
      ) {
        hasExpectedPollutant = true
      }
    }

    expect(hasExpectedPollutant).toBe(true)
  })

  it('AQD-1720 - tab content for Black Smoke and SO2 Network', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()

    const Pollutants = ['Black Carbon(BC)', 'Sulphur dioxide (SO2)']

    for (const pollutant of Pollutants) {
      await addPollutantPage.addPollutant(pollutant)
    }

    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2005')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()
    await DownloadYourDataPage.getOtherDataFromDefraTab.click()

    const otherTabContent =
      await DownloadYourDataPage.getDownloadYourDataPageContent.getText()
    const expectedOtherTabContent = `Download your data
File format and metadata
Near real-time data from Defra
Other data from Defra
Other data from Defra
Data is measured hourly, weekly or monthly depending on the network.
UKEAP - Acid Gas & Aerosol Network
Monitors atmospheric pollutants. Part of the UK Eutrophying and Acidifying Atmospheric Pollutants (UKEAP) Network that monitors long-term pollutant trends in rural and remote locations.
6 stations available
Download data
(Visual only)
Black Carbon Network
Black carbon (BC) and UVPM measurements.
0 stations available
No data available for the selected range.
Black Smoke & SO2
Closed network. Historic daily measurements of black smoke and sulphur dioxide, growing out of UK National Survey that began in 1961.
11 stations available
Download data
(Visual only)`
    await expect(otherTabContent).toMatch(expectedOtherTabContent)
  })

  it('AQD-1720 - download checks for Black Smoke and SO2 Network', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()

    const Pollutants = ['Black Carbon(BC)', 'Sulphur dioxide (SO2)']

    for (const pollutant of Pollutants) {
      await addPollutantPage.addPollutant(pollutant)
    }

    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2005')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()

    await DownloadYourDataPage.getOtherDataFromDefraTab.click()

    // Ensure downloads directory is clean before downloading
    const DOWNLOAD_DIR = path.resolve(process.cwd(), 'downloads')
    try {
      fs.rmSync(DOWNLOAD_DIR, { recursive: true, force: true })
    } catch {}
    fs.mkdirSync(DOWNLOAD_DIR, { recursive: true })
    const browserStackRun =
      isBrowserStackSession() ||
      Boolean(process.env.BROWSERSTACK_USER && process.env.BROWSERSTACK_KEY)

    // Download : Black smoke and SO2 network
    await DownloadYourDataPage.getDownloadBlackSmokeAndSO2NetworkButton.click()

    await browser.waitUntil(
      async () => {
        try {
          await syncBrowserStackDownloads(DOWNLOAD_DIR)
          if (isBrowserStackSession()) return true
          const files = fs
            .readdirSync(DOWNLOAD_DIR)
            .filter((f) => !f.endsWith('.crdownload'))
          return files.length >= 1
        } catch {
          return false
        }
      },
      {
        timeout: 240000,
        interval: 500,
        timeoutMsg:
          'black smoke and SO2 network download not detected within 240s'
      }
    )

    // On BrowserStack the file lives on the remote VM, so there is nothing
    // local to stabilise or validate.
    if (browserStackRun) return

    // Wait for the downloaded file's size to stop changing, so we don't try
    // to extract a zip that Chrome hasn't finished writing to disk yet.
    await browser.waitUntil(
      async () => {
        try {
          const files = fs
            .readdirSync(DOWNLOAD_DIR)
            .filter((f) => !f.endsWith('.crdownload'))
          if (files.length === 0) return false
          const fullPath = path.join(DOWNLOAD_DIR, files[0])
          const sizeNow = fs.statSync(fullPath).size
          if (sizeNow === 0) return false
          await new Promise((resolve) => setTimeout(resolve, 300))
          const sizeAfter = fs.statSync(fullPath).size
          return sizeNow === sizeAfter
        } catch {
          return false
        }
      },
      {
        timeout: 30000,
        interval: 300,
        timeoutMsg:
          'Downloaded black smoke and SO2 network file size never stabilised'
      }
    )

    const finalFiles = fs
      .readdirSync(DOWNLOAD_DIR)
      .filter((f) => !f.endsWith('.crdownload'))
    expect(finalFiles.length).toBe(1)

    // Verify downloaded file is non-empty
    for (const file of finalFiles) {
      const size = fs.statSync(path.join(DOWNLOAD_DIR, file)).size
      expect(size).toBeGreaterThan(0)
    }

    // Verify downloaded file contains pollutant values
    const parseCsvLine = (line) => {
      const cells = []
      let current = ''
      let inQuotes = false

      for (let i = 0; i < line.length; i += 1) {
        const char = line[i]
        if (char === '"') {
          const next = line[i + 1]
          if (inQuotes && next === '"') {
            current += '"'
            i += 1
          } else {
            inQuotes = !inQuotes
          }
        } else if (char === ',' && !inQuotes) {
          cells.push(current)
          current = ''
        } else {
          current += char
        }
      }

      cells.push(current)
      return cells.map((c) => c.trim())
    }

    const csvPaths = []
    for (const fileName of finalFiles) {
      const fullPath = path.join(DOWNLOAD_DIR, fileName)
      if (
        fileName.toLowerCase().endsWith('.zip') ||
        isZipFileBySignature(fullPath)
      ) {
        const zipPath = fullPath.toLowerCase().endsWith('.zip')
          ? fullPath
          : `${fullPath}.zip`
        if (zipPath !== fullPath) fs.copyFileSync(fullPath, zipPath)
        const extractDir = path.join(
          DOWNLOAD_DIR,
          `${path.parse(zipPath).name}-extracted`
        )
        fs.mkdirSync(extractDir, { recursive: true })

        let lastError
        let extracted = false
        for (let attempt = 0; attempt < 3 && !extracted; attempt += 1) {
          try {
            execSync(
              `powershell -Command "Expand-Archive -Path '${zipPath}' -DestinationPath '${extractDir}' -Force"`
            )
            extracted = true
          } catch (err) {
            lastError = err
            fs.mkdirSync(extractDir, { recursive: true })
          }
        }
        if (!extracted) throw lastError

        const extractedCsvFiles = fs
          .readdirSync(extractDir)
          .filter((name) => name.toLowerCase().endsWith('.csv'))
          .map((name) => path.join(extractDir, name))
        csvPaths.push(...extractedCsvFiles)
      } else if (fileName.toLowerCase().endsWith('.csv')) {
        csvPaths.push(fullPath)
      }
    }

    expect(csvPaths.length).toBeGreaterThan(0)

    let hasExpectedPollutant = false

    for (const csvPath of csvPaths) {
      const csvContent = fs.readFileSync(csvPath, 'utf-8')
      const rows = csvContent
        .split(/\r?\n/)
        .map((row) => row.trim())
        .filter((row) => row !== '')

      expect(rows.length).toBeGreaterThan(1)

      const headerRowIndex = rows.findIndex((row) =>
        parseCsvLine(row)
          .map((h) => h.replace(/^"|"$/g, '').toLowerCase())
          .some((h) => h.includes('pollutant'))
      )
      expect(headerRowIndex).toBeGreaterThanOrEqual(0)

      const headerColumns = parseCsvLine(rows[headerRowIndex]).map((h) =>
        h.replace(/^"|"$/g, '').toLowerCase()
      )
      const pollutantColumnIndex = headerColumns.findIndex((h) =>
        h.includes('pollutant')
      )
      expect(pollutantColumnIndex).toBeGreaterThanOrEqual(0)

      const pollutantValues = rows
        .slice(headerRowIndex + 1)
        .map((row) => parseCsvLine(row)[pollutantColumnIndex] || '')
        .map((v) => v.replace(/^"|"$/g, '').trim())
        .filter((v) => v !== '')

      expect(pollutantValues.length).toBeGreaterThan(0)

      const expectedPollutants = ['black carbon', 'sulphur dioxide']

      if (
        pollutantValues.some((value) =>
          expectedPollutants.some((pollutant) =>
            value.toLowerCase().includes(pollutant)
          )
        )
      ) {
        hasExpectedPollutant = true
      }
    }

    expect(hasExpectedPollutant).toBe(true)
  })

  it('AQD-1335 - tab content for UKEAP — MARGA Network', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()

    const Pollutants = ['Sulphate in PM10 (SO4)']

    for (const pollutant of Pollutants) {
      await addPollutantPage.addPollutant(pollutant)
    }

    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2012')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()
    await DownloadYourDataPage.getOtherDataFromDefraTab.click()

    const otherTabContent =
      await DownloadYourDataPage.getDownloadYourDataPageContent.getText()
    const expectedOtherTabContent = `Download your data
File format and metadata
Other data from Defra
Other data from Defra
Data is measured hourly, weekly or monthly depending on the network.
UKEAP: MARGA network
Measures aerosols and gases in ambient air.
1 stations available
Download data
(Visual only)`
    await expect(otherTabContent).toMatch(expectedOtherTabContent)
  })

  it('AQD-1335 - download checks for UKEAP — MARGA Network', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()

    const Pollutants = ['Sulphate in PM10 (SO4)']

    for (const pollutant of Pollutants) {
      await addPollutantPage.addPollutant(pollutant)
    }

    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2012')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()

    await DownloadYourDataPage.getOtherDataFromDefraTab.click()

    // Ensure downloads directory is clean before downloading
    const DOWNLOAD_DIR = path.resolve(process.cwd(), 'downloads')
    try {
      fs.rmSync(DOWNLOAD_DIR, { recursive: true, force: true })
    } catch {}
    fs.mkdirSync(DOWNLOAD_DIR, { recursive: true })
    const browserStackRun =
      isBrowserStackSession() ||
      Boolean(process.env.BROWSERSTACK_USER && process.env.BROWSERSTACK_KEY)

    // Download : MARGA network
    await DownloadYourDataPage.getDownloadMARGANetworkButton.click()

    await browser.waitUntil(
      async () => {
        try {
          await syncBrowserStackDownloads(DOWNLOAD_DIR)
          if (isBrowserStackSession()) return true
          const files = fs
            .readdirSync(DOWNLOAD_DIR)
            .filter((f) => !f.endsWith('.crdownload'))
          return files.length >= 1
        } catch {
          return false
        }
      },
      {
        timeout: 240000,
        interval: 500,
        timeoutMsg: 'MARGA network download not detected within 240s'
      }
    )

    // On BrowserStack the file lives on the remote VM, so there is nothing
    // local to stabilise or validate.
    if (browserStackRun) return

    // Wait for the downloaded file's size to stop changing, so we don't try
    // to extract a zip that Chrome hasn't finished writing to disk yet.
    await browser.waitUntil(
      async () => {
        try {
          const files = fs
            .readdirSync(DOWNLOAD_DIR)
            .filter((f) => !f.endsWith('.crdownload'))
          if (files.length === 0) return false
          const fullPath = path.join(DOWNLOAD_DIR, files[0])
          const sizeNow = fs.statSync(fullPath).size
          if (sizeNow === 0) return false
          await new Promise((resolve) => setTimeout(resolve, 300))
          const sizeAfter = fs.statSync(fullPath).size
          return sizeNow === sizeAfter
        } catch {
          return false
        }
      },
      {
        timeout: 30000,
        interval: 300,
        timeoutMsg: 'Downloaded MARGA network file size never stabilised'
      }
    )

    const finalFiles = fs
      .readdirSync(DOWNLOAD_DIR)
      .filter((f) => !f.endsWith('.crdownload'))
    expect(finalFiles.length).toBe(1)

    // Verify downloaded file is non-empty
    for (const file of finalFiles) {
      const size = fs.statSync(path.join(DOWNLOAD_DIR, file)).size
      expect(size).toBeGreaterThan(0)
    }

    // Verify downloaded file contains pollutant values
    const parseCsvLine = (line) => {
      const cells = []
      let current = ''
      let inQuotes = false

      for (let i = 0; i < line.length; i += 1) {
        const char = line[i]
        if (char === '"') {
          const next = line[i + 1]
          if (inQuotes && next === '"') {
            current += '"'
            i += 1
          } else {
            inQuotes = !inQuotes
          }
        } else if (char === ',' && !inQuotes) {
          cells.push(current)
          current = ''
        } else {
          current += char
        }
      }

      cells.push(current)
      return cells.map((c) => c.trim())
    }

    const csvPaths = []
    for (const fileName of finalFiles) {
      const fullPath = path.join(DOWNLOAD_DIR, fileName)
      if (
        fileName.toLowerCase().endsWith('.zip') ||
        isZipFileBySignature(fullPath)
      ) {
        const zipPath = fullPath.toLowerCase().endsWith('.zip')
          ? fullPath
          : `${fullPath}.zip`
        if (zipPath !== fullPath) fs.copyFileSync(fullPath, zipPath)
        const extractDir = path.join(
          DOWNLOAD_DIR,
          `${path.parse(zipPath).name}-extracted`
        )
        fs.mkdirSync(extractDir, { recursive: true })

        let lastError
        let extracted = false
        for (let attempt = 0; attempt < 3 && !extracted; attempt += 1) {
          try {
            execSync(
              `powershell -Command "Expand-Archive -Path '${zipPath}' -DestinationPath '${extractDir}' -Force"`
            )
            extracted = true
          } catch (err) {
            lastError = err
            fs.mkdirSync(extractDir, { recursive: true })
          }
        }
        if (!extracted) throw lastError

        const extractedCsvFiles = fs
          .readdirSync(extractDir)
          .filter((name) => name.toLowerCase().endsWith('.csv'))
          .map((name) => path.join(extractDir, name))
        csvPaths.push(...extractedCsvFiles)
      } else if (fileName.toLowerCase().endsWith('.csv')) {
        csvPaths.push(fullPath)
      }
    }

    expect(csvPaths.length).toBeGreaterThan(0)

    let hasExpectedPollutant = false

    for (const csvPath of csvPaths) {
      const csvContent = fs.readFileSync(csvPath, 'utf-8')
      const rows = csvContent
        .split(/\r?\n/)
        .map((row) => row.trim())
        .filter((row) => row !== '')

      expect(rows.length).toBeGreaterThan(1)

      const headerRowIndex = rows.findIndex((row) =>
        parseCsvLine(row)
          .map((h) => h.replace(/^"|"$/g, '').toLowerCase())
          .some((h) => h.includes('pollutant'))
      )
      expect(headerRowIndex).toBeGreaterThanOrEqual(0)

      const headerColumns = parseCsvLine(rows[headerRowIndex]).map((h) =>
        h.replace(/^"|"$/g, '').toLowerCase()
      )
      const pollutantColumnIndex = headerColumns.findIndex((h) =>
        h.includes('pollutant')
      )
      expect(pollutantColumnIndex).toBeGreaterThanOrEqual(0)

      const pollutantValues = rows
        .slice(headerRowIndex + 1)
        .map((row) => parseCsvLine(row)[pollutantColumnIndex] || '')
        .map((v) => v.replace(/^"|"$/g, '').trim())
        .filter((v) => v !== '')

      expect(pollutantValues.length).toBeGreaterThan(0)

      const expectedPollutants = ['sulphate in pm10']

      if (
        pollutantValues.some((value) =>
          expectedPollutants.some((pollutant) =>
            value.toLowerCase().includes(pollutant)
          )
        )
      ) {
        hasExpectedPollutant = true
      }
    }

    expect(hasExpectedPollutant).toBe(true)
  })

  it('AQD-1811 - tab content for UKEAP Network: Rural Mercury Network', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()

    const Pollutants = [
      'Elemental mercury',
      'Mercury in PM2.5',
      'Reactive mercury',
      'Total gaseous mercury'
    ]

    for (const pollutant of Pollutants) {
      await addPollutantPage.addPollutant(pollutant)
    }

    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getWalesCheckbox.click()
    await addLocationPage.getScotlandCheckbox.click()
    await addLocationPage.getNorthernIrelandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2017')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()
    await DownloadYourDataPage.getOtherDataFromDefraTab.click()

    const otherTabContent =
      await DownloadYourDataPage.getDownloadYourDataPageContent.getText()
    const expectedOtherTabContent = `Download your data
File format and metadata
Other data from Defra
Other data from Defra
Data is measured hourly, weekly or monthly depending on the network.
UKEAP: Rural Mercury network
Measures different forms of mercury in ambient (outdoor) air.
2 stations available
Download data
(Visual only)`
    await expect(otherTabContent).toMatch(expectedOtherTabContent)
  })

  it('AQD-1811 - download checks for UKEAP Network: Rural Mercury Network', async () => {
    await browser.url('')
    await browser.maximizeWindow()
    await startNowPage.startNowBtnClick()
    await hubPage.getCreateCustomDataSet.click()
    await customselectionPage.getClearSelectionsLink.click()
    await customselectionPage.getAddPollutantLink.click()
    await addPollutantPage.getAddPollutantOption.click()

    const Pollutants = [
      'Elemental mercury',
      'Mercury in PM2.5',
      'Reactive mercury',
      'Total gaseous mercury'
    ]

    for (const pollutant of Pollutants) {
      await addPollutantPage.addPollutant(pollutant)
    }

    await common.continueButton.click()
    await customselectionPage.getAddChangeLocationLink.click()
    await addLocationPage.getCountriesOption.click()
    await addLocationPage.getEnglandCheckbox.click()
    await addLocationPage.getWalesCheckbox.click()
    await addLocationPage.getScotlandCheckbox.click()
    await addLocationPage.getNorthernIrelandCheckbox.click()
    await addLocationPage.getLocationContinueButton.click()
    await customselectionPage.getAddChangeYearLink.click()
    await addYearPage.getAnyYearRadio.click()
    await addYearPage.getAnyYearInput.setValue('2017')
    await addYearPage.continueButton.click()
    await customselectionPage.getContinueButton.click()

    await DownloadYourDataPage.getOtherDataFromDefraTab.click()

    // Ensure downloads directory is clean before downloading
    const DOWNLOAD_DIR = path.resolve(process.cwd(), 'downloads')
    try {
      fs.rmSync(DOWNLOAD_DIR, { recursive: true, force: true })
    } catch {}
    fs.mkdirSync(DOWNLOAD_DIR, { recursive: true })
    const browserStackRun =
      isBrowserStackSession() ||
      Boolean(process.env.BROWSERSTACK_USER && process.env.BROWSERSTACK_KEY)

    // Download : rural mercury network
    await DownloadYourDataPage.getDownloadRuralMercuryNetworkButton.click()

    await browser.waitUntil(
      async () => {
        try {
          await syncBrowserStackDownloads(DOWNLOAD_DIR)
          if (isBrowserStackSession()) return true
          const files = fs
            .readdirSync(DOWNLOAD_DIR)
            .filter((f) => !f.endsWith('.crdownload'))
          return files.length >= 1
        } catch {
          return false
        }
      },
      {
        timeout: 240000,
        interval: 500,
        timeoutMsg: 'Rural Mercury network download not detected within 240s'
      }
    )

    // On BrowserStack the file lives on the remote VM, so there is nothing
    // local to stabilise or validate.
    if (browserStackRun) return

    // Wait for the downloaded file's size to stop changing, so we don't try
    // to extract a zip that Chrome hasn't finished writing to disk yet.
    await browser.waitUntil(
      async () => {
        try {
          const files = fs
            .readdirSync(DOWNLOAD_DIR)
            .filter((f) => !f.endsWith('.crdownload'))
          if (files.length === 0) return false
          const fullPath = path.join(DOWNLOAD_DIR, files[0])
          const sizeNow = fs.statSync(fullPath).size
          if (sizeNow === 0) return false
          await new Promise((resolve) => setTimeout(resolve, 300))
          const sizeAfter = fs.statSync(fullPath).size
          return sizeNow === sizeAfter
        } catch {
          return false
        }
      },
      {
        timeout: 30000,
        interval: 300,
        timeoutMsg:
          'Downloaded rural mercury network file size never stabilised'
      }
    )

    const finalFiles = fs
      .readdirSync(DOWNLOAD_DIR)
      .filter((f) => !f.endsWith('.crdownload'))
    expect(finalFiles.length).toBe(1)

    // Verify downloaded file is non-empty
    for (const file of finalFiles) {
      const size = fs.statSync(path.join(DOWNLOAD_DIR, file)).size
      expect(size).toBeGreaterThan(0)
    }

    // Verify downloaded file contains pollutant values
    const parseCsvLine = (line) => {
      const cells = []
      let current = ''
      let inQuotes = false

      for (let i = 0; i < line.length; i += 1) {
        const char = line[i]
        if (char === '"') {
          const next = line[i + 1]
          if (inQuotes && next === '"') {
            current += '"'
            i += 1
          } else {
            inQuotes = !inQuotes
          }
        } else if (char === ',' && !inQuotes) {
          cells.push(current)
          current = ''
        } else {
          current += char
        }
      }

      cells.push(current)
      return cells.map((c) => c.trim())
    }

    const csvPaths = []
    for (const fileName of finalFiles) {
      const fullPath = path.join(DOWNLOAD_DIR, fileName)
      if (
        fileName.toLowerCase().endsWith('.zip') ||
        isZipFileBySignature(fullPath)
      ) {
        const zipPath = fullPath.toLowerCase().endsWith('.zip')
          ? fullPath
          : `${fullPath}.zip`
        if (zipPath !== fullPath) fs.copyFileSync(fullPath, zipPath)
        const extractDir = path.join(
          DOWNLOAD_DIR,
          `${path.parse(zipPath).name}-extracted`
        )
        fs.mkdirSync(extractDir, { recursive: true })

        let lastError
        let extracted = false
        for (let attempt = 0; attempt < 3 && !extracted; attempt += 1) {
          try {
            execSync(
              `powershell -Command "Expand-Archive -Path '${zipPath}' -DestinationPath '${extractDir}' -Force"`
            )
            extracted = true
          } catch (err) {
            lastError = err
            fs.mkdirSync(extractDir, { recursive: true })
          }
        }
        if (!extracted) throw lastError

        const extractedCsvFiles = fs
          .readdirSync(extractDir)
          .filter((name) => name.toLowerCase().endsWith('.csv'))
          .map((name) => path.join(extractDir, name))
        csvPaths.push(...extractedCsvFiles)
      } else if (fileName.toLowerCase().endsWith('.csv')) {
        csvPaths.push(fullPath)
      }
    }

    expect(csvPaths.length).toBeGreaterThan(0)

    let hasExpectedPollutant = false

    for (const csvPath of csvPaths) {
      const csvContent = fs.readFileSync(csvPath, 'utf-8')
      const rows = csvContent
        .split(/\r?\n/)
        .map((row) => row.trim())
        .filter((row) => row !== '')

      expect(rows.length).toBeGreaterThan(1)

      const headerRowIndex = rows.findIndex((row) =>
        parseCsvLine(row)
          .map((h) => h.replace(/^"|"$/g, '').toLowerCase())
          .some((h) => h.includes('pollutant'))
      )
      expect(headerRowIndex).toBeGreaterThanOrEqual(0)

      const headerColumns = parseCsvLine(rows[headerRowIndex]).map((h) =>
        h.replace(/^"|"$/g, '').toLowerCase()
      )
      const pollutantColumnIndex = headerColumns.findIndex((h) =>
        h.includes('pollutant')
      )
      expect(pollutantColumnIndex).toBeGreaterThanOrEqual(0)

      const pollutantValues = rows
        .slice(headerRowIndex + 1)
        .map((row) => parseCsvLine(row)[pollutantColumnIndex] || '')
        .map((v) => v.replace(/^"|"$/g, '').trim())
        .filter((v) => v !== '')

      expect(pollutantValues.length).toBeGreaterThan(0)

      const expectedPollutants = [
        'total gaseous mercury',
        'reactive mercury',
        'mercury in PM2.5',
        'elemental mercury'
      ]

      if (
        pollutantValues.some((value) =>
          expectedPollutants.some((pollutant) =>
            value.toLowerCase().includes(pollutant)
          )
        )
      ) {
        hasExpectedPollutant = true
      }
    }

    expect(hasExpectedPollutant).toBe(true)
  })
})
